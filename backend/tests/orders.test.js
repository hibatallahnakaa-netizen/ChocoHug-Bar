const request = require('supertest');
const { app, orderPayload, line } = require('./helpers/setup');

const postOrder = (payload) =>
  request(app)
    .post('/api/orders')
    .send(payload);

describe('Order API', () => {
  test('creates a valid order with Pending status and an order number', async () => {
    const response = await postOrder(orderPayload());

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe('Order created successfully');
    expect(response.body.data.orderNumber).toMatch(/^CH-\d{4}$/);
    expect(response.body.data.status).toBe('Pending');
    expect(response.body.data.customer.fullName).toBe('Ada Lovelace');
    expect(response.body.data.total).toBe(11);
    expect(response.body.data.items[0].unitPrice).toBe(11);
  });

  test('rejects an empty order', async () => {
    const response = await postOrder(orderPayload({ items: [] }));

    expect(response.status).toBe(400);
    expect(response.body.code).toBe('EMPTY_CART');
  });

  test('rejects invalid products and unavailable product data', async () => {
    const invalidId = await postOrder(orderPayload({ items: [line({ productId: 'unknown-hug' })] }));
    expect(invalidId.status).toBe(400);
    expect(invalidId.body.code).toBe('INVALID_PRODUCT');

    const emptyId = await postOrder(orderPayload({ items: [line({ productId: '' })] }));
    expect(emptyId.status).toBe(400);
  });

  test('rejects invalid toppings and duplicate selections', async () => {
    const invalidTopping = await postOrder(orderPayload({ items: [line({ toppings: ['unicorn'] })] }));
    expect(invalidTopping.status).toBe(400);
    expect(invalidTopping.body.code).toBe('INVALID_TOPPINGS');

    const duplicate = await postOrder(orderPayload({ items: [line({ toppings: ['oreo', 'oreo'] })] }));
    expect(duplicate.status).toBe(400);
    expect(duplicate.body.code).toBe('DUPLICATE_TOPPING');
  });

  test('rejects invalid quantities', async () => {
    for (const quantity of [0, -1, 21, 1.5, '2', null]) {
      const response = await postOrder(orderPayload({ items: [line({ quantity })] }));
      expect(response.status).toBe(400);
      expect(response.body.code).toBe('INVALID_QUANTITY');
    }
  });

  test('rejects invalid sizes', async () => {
    const response = await postOrder(orderPayload({ items: [line({ size: 'Gigantic' })] }));

    expect(response.status).toBe(400);
    expect(response.body.code).toBe('INVALID_SIZE');
  });

  test('validates customer details, identifiers and notes', async () => {
    const missingName = await postOrder(orderPayload({ customer: { fullName: '', phone: '' } }));
    expect(missingName.status).toBe(400);
    expect(missingName.body.code).toBe('INVALID_NAME');

    const badCustomerId = await postOrder(orderPayload({ customerId: 'x' }));
    expect(badCustomerId.status).toBe(400);
    expect(badCustomerId.body.code).toBe('INVALID_CUSTOMER_ID');

    const longNote = await postOrder(orderPayload({ notes: 'a'.repeat(251) }));
    expect(longNote.status).toBe(400);
    expect(longNote.body.code).toBe('INVALID_NOTES');
  });

  test('calculates totals from trusted catalog data', async () => {
    const response = await postOrder(orderPayload({ items: [line()] }));

    expect(response.status).toBe(201);
    // Classic 8 + Large 4 + Oreo 2 + Marshmallows 1 + Extra chocolate 2 = 17 per cup.
    expect(response.body.data.items[0].unitPrice).toBe(17);
    expect(response.body.data.items[0].lineTotal).toBe(34);
    expect(response.body.data.items[0].toppings).toEqual([
      { id: 'oreo', name: 'Oreo Crumbs', price: 2 },
      { id: 'marshmallows', name: 'Marshmallows', price: 1 }
    ]);
    expect(response.body.data.total).toBe(34);
  });

  test('ignores manipulated client prices and totals', async () => {
    const response = await postOrder(
      orderPayload({
        items: [line({ unitPrice: 0.01, lineTotal: 0.01, sizePrice: -100, extraChocolatePrice: -50 })],
        total: 0.01
      })
    );

    expect(response.status).toBe(201);
    expect(response.body.data.total).toBe(34);
    expect(response.body.data.items[0].unitPrice).toBe(17);
  });

  test('returns only orders belonging to the requested customer', async () => {
    await postOrder(orderPayload({ customerId: 'customer-alpha', items: [line({ quantity: 1 })] }));
    await postOrder(orderPayload({ customerId: 'customer-beta', items: [line({ quantity: 3 })] }));

    const alpha = await request(app).get('/api/orders?customerId=customer-alpha');
    const beta = await request(app).get('/api/orders?customerId=customer-beta');

    expect(alpha.status).toBe(200);
    expect(alpha.body.data.length).toBeGreaterThan(0);
    expect(alpha.body.data.every((order) => order.customerId === 'customer-alpha')).toBe(true);
    expect(beta.body.data.every((order) => order.customerId === 'customer-beta')).toBe(true);
  });

  test('retrieves a single order by id but hides other customers orders', async () => {
    const created = await postOrder(orderPayload({ customerId: 'customer-single', items: [line({ quantity: 1 })] }));
    const owner = await request(app).get(
      `/api/orders/${created.body.data.id}?customerId=customer-single`
    );
    const stranger = await request(app).get(
      `/api/orders/${created.body.data.id}?customerId=customer-stranger`
    );

    expect(owner.status).toBe(200);
    expect(owner.body.data.orderNumber).toBe(created.body.data.orderNumber);
    expect(stranger.status).toBe(404);
    expect(stranger.body.success).toBe(false);
  });

  test('rejects requests without a valid customer identifier', async () => {
    const noQuery = await request(app).get('/api/orders');
    const badQuery = await request(app).get('/api/orders?customerId=!!');

    expect(noQuery.status).toBe(400);
    expect(badQuery.status).toBe(400);
  });
});
