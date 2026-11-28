const fs = require('fs/promises');
const path = require('path');
const crypto = require('crypto');
const env = require('../config/env');
const AppError = require('../utils/AppError');

let writeQueue = Promise.resolve();

function emptyStore() {
  return { orders: [], nextOrderNumber: 1 };
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

async function writeStore(store) {
  const tempFile = `${env.ordersFile}.${process.pid}.${crypto.randomUUID()}.tmp`;
  try {
    await fs.writeFile(tempFile, JSON.stringify(store, null, 2), 'utf8');
    await fs.rename(tempFile, env.ordersFile);
  } catch (error) {
    await fs.unlink(tempFile).catch(() => {});
    throw new AppError(500, 'Order storage could not be written.', 'STORAGE_ERROR');
  }
}

async function readStore() {
  await fs.mkdir(path.dirname(env.ordersFile), { recursive: true });

  try {
    await fs.access(env.ordersFile);
  } catch {
    await writeStore(emptyStore());
    return emptyStore();
  }

  let contents;
  try {
    contents = await fs.readFile(env.ordersFile, 'utf8');
  } catch {
    throw new AppError(500, 'Order storage could not be read.', 'STORAGE_ERROR');
  }

  if (!contents.trim()) {
    return emptyStore();
  }

  try {
    const parsed = JSON.parse(contents);
    if (!parsed || !Array.isArray(parsed.orders)) {
      throw new Error('Unexpected storage shape');
    }
    return {
      orders: parsed.orders,
      nextOrderNumber: Number.isInteger(parsed.nextOrderNumber) ? parsed.nextOrderNumber : 1
    };
  } catch {
    throw new AppError(500, 'Order storage contains invalid data.', 'STORAGE_ERROR');
  }
}

function withLock(task) {
  const result = writeQueue.then(task, task);
  writeQueue = result.then(
    () => undefined,
    () => undefined
  );
  return result;
}

function formatOrderNumber(value) {
  return `CH-${String(value).padStart(4, '0')}`;
}

function allocateOrderNumber(store) {
  const used = new Set(store.orders.map((order) => order.orderNumber));
  let candidate = Math.max(1, store.nextOrderNumber || 1);
  while (used.has(formatOrderNumber(candidate))) {
    candidate += 1;
  }
  return { value: formatOrderNumber(candidate), next: candidate + 1 };
}

async function initialize() {
  return withLock(async () => {
    await readStore();
  });
}

async function create(orderData) {
  return withLock(async () => {
    const store = await readStore();
    const number = allocateOrderNumber(store);
    const now = new Date().toISOString();
    const order = {
      id: crypto.randomUUID(),
      orderNumber: number.value,
      customerId: orderData.customerId,
      customer: orderData.customer,
      items: orderData.items,
      notes: orderData.notes,
      itemCount: orderData.itemCount,
      total: orderData.total,
      status: 'Pending',
      createdAt: now,
      updatedAt: now
    };
    store.orders.push(order);
    store.nextOrderNumber = number.next;
    await writeStore(store);
    return clone(order);
  });
}

async function findAllByCustomer(customerId) {
  const store = await readStore();
  return store.orders
    .filter((order) => order.customerId === customerId)
    .map(clone)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

async function findById(id) {
  const store = await readStore();
  const order = store.orders.find((entry) => entry.id === id);
  return order ? clone(order) : null;
}

async function update(id, updater) {
  return withLock(async () => {
    const store = await readStore();
    const index = store.orders.findIndex((order) => order.id === id);
    if (index === -1) return null;

    const updated = updater(clone(store.orders[index]));
    store.orders[index] = updated;
    await writeStore(store);
    return clone(updated);
  });
}

async function remove(id) {
  return withLock(async () => {
    const store = await readStore();
    const index = store.orders.findIndex((order) => order.id === id);
    if (index === -1) return false;
    store.orders.splice(index, 1);
    await writeStore(store);
    return true;
  });
}

module.exports = {
  initialize,
  create,
  findAllByCustomer,
  findById,
  update,
  remove
};
