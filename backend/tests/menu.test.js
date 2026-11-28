const request = require('supertest');
const { app } = require('./helpers/setup');

describe('Menu API', () => {
  test('returns all available products', async () => {
    const response = await request(app).get('/api/menu');

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data).toHaveLength(4);
    expect(response.body.data.map((product) => product.id)).toEqual([
      'classic-hug',
      'dark-hug',
      'white-hug',
      'strawberry-hug'
    ]);
  });

  test('returns one product by id', async () => {
    const response = await request(app).get('/api/menu/dark-hug');

    expect(response.status).toBe(200);
    expect(response.body.data.name).toBe('Dark Hug');
    expect(response.body.data.basePrice).toBe(9);
  });

  test('returns 404 for an unknown product id', async () => {
    const response = await request(app).get('/api/menu/no-such-hug');

    expect(response.status).toBe(404);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe('Product not found.');
  });

  test('returns all available toppings', async () => {
    const response = await request(app).get('/api/toppings');

    expect(response.status).toBe(200);
    expect(response.body.data).toHaveLength(5);
    expect(response.body.data.find((topping) => topping.id === 'oreo').price).toBe(2);
  });

  test('health check is available', async () => {
    const response = await request(app).get('/api/health');

    expect(response.status).toBe(200);
    expect(response.body.data.status).toBe('ok');
  });
});
