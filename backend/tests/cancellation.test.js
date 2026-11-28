const request = require('supertest');
const { app, adminToken, orderPayload, line } = require('./helpers/setup');

const UNKNOWN_ID = '00000000-0000-4000-8000-000000000000';

async function createOrder(customerId = 'cancel-customer') {
  const response = await request(app)
    .post('/api/orders')
    .send(orderPayload({ customerId, items: [line({ quantity: 1 })] }));
  return response.body.data;
}

async function setStatus(id, status) {
  return request(app)
    .patch(`/api/orders/${id}/status`)
    .set('x-admin-token', adminToken)
    .send({ status });
}

function attemptCancel(id, customerId = 'cancel-customer') {
  return request(app)
    .patch(`/api/orders/${id}/cancel`)
    .send({ customerId });
}

describe('Order cancellation API', () => {
  test('cancels a Pending order and persists the change', async () => {
    const order = await createOrder();
    const response = await attemptCancel(order.id);

    expect(response.status).toBe(200);
    expect(response.body.data.status).toBe('Cancelled');

    const stored = await request(app).get(`/api/orders/${order.id}?customerId=cancel-customer`);
    expect(stored.body.data.status).toBe('Cancelled');
  });

  test('rejects cancellation of a Preparing order', async () => {
    const order = await createOrder();
    expect((await setStatus(order.id, 'Preparing')).status).toBe(200);

    const response = await attemptCancel(order.id);

    expect(response.status).toBe(409);
    expect(response.body.message).toBe('This order is already being prepared and cannot be cancelled.');
  });

  test('rejects cancellation of a Completed order', async () => {
    const order = await createOrder();
    expect((await setStatus(order.id, 'Completed')).status).toBe(200);

    const response = await attemptCancel(order.id);

    expect(response.status).toBe(409);
    expect(response.body.message).toBe('This order has already been completed.');
  });

  test('rejects repeated cancellation', async () => {
    const order = await createOrder();
    await attemptCancel(order.id);

    const response = await attemptCancel(order.id);

    expect(response.status).toBe(409);
    expect(response.body.message).toBe('This order has already been cancelled.');
  });

  test('returns 404 for an unknown order', async () => {
    const response = await attemptCancel(UNKNOWN_ID);

    expect(response.status).toBe(404);
    expect(response.body.message).toBe('Order not found.');
  });

  test('hides orders from another customer and prevents their cancellation', async () => {
    const order = await createOrder('cancel-owner');
    const response = await attemptCancel(order.id, 'cancel-other');

    expect(response.status).toBe(404);
    expect(response.body.message).toBe('Order not found.');

    const stillPending = await request(app).get(
      `/api/orders/${order.id}?customerId=cancel-owner`
    );
    expect(stillPending.body.data.status).toBe('Pending');
  });

  test('requires a customer identifier and protects admin utilities', async () => {
    const order = await createOrder();

    const noCustomer = await request(app).patch(`/api/orders/${order.id}/cancel`).send({});
    expect(noCustomer.status).toBe(400);

    const noToken = await request(app)
      .patch(`/api/orders/${order.id}/status`)
      .send({ status: 'Preparing' });
    expect(noToken.status).toBe(403);

    const badStatus = await setStatus(order.id, 'Teleporting');
    expect(badStatus.status).toBe(400);
  });

  test('allows only pending orders to be modified', async () => {
    const order = await createOrder();
    await setStatus(order.id, 'Preparing');

    const response = await request(app)
      .put(`/api/orders/${order.id}`)
      .send(orderPayload({ customerId: 'cancel-customer', items: [line({ quantity: 1 })] }));

    expect(response.status).toBe(409);
    expect(response.body.message).toBe('Only pending orders can be modified.');
  });
});
