const fs = require('fs');
const os = require('os');
const path = require('path');

const testDirectory = path.join(os.tmpdir(), `chocohug-api-tests-${process.pid}`);
fs.mkdirSync(testDirectory, { recursive: true });

process.env.NODE_ENV = 'test';
process.env.ORDERS_FILE = path.join(testDirectory, 'orders.json');
process.env.ADMIN_TOKEN = 'chocohug-test-admin-token';

const app = require('../../src/app');

afterAll(() => {
  fs.rmSync(testDirectory, { recursive: true, force: true });
});

function orderPayload(overrides = {}) {
  return {
    customerId: 'test-customer-01',
    customer: { fullName: 'Ada Lovelace', phone: '' },
    notes: '',
    items: [
      {
        productId: 'classic-hug',
        size: 'Medium',
        toppings: ['marshmallows'],
        extraChocolate: false,
        quantity: 1,
        notes: ''
      }
    ],
    ...overrides
  };
}

function line(overrides = {}) {
  return {
    productId: 'classic-hug',
    size: 'Large',
    toppings: ['oreo', 'marshmallows'],
    extraChocolate: true,
    quantity: 2,
    notes: 'Less sugar please',
    ...overrides
  };
}

module.exports = { app, testDirectory, orderPayload, line, adminToken: 'chocohug-test-admin-token' };
