const h = require('./helpers');
const Product = require('../src/models/Product');

beforeAll(h.setupDatabase);
afterEach(h.clearDatabase);
afterAll(h.teardownDatabase);

const shippingAddress = {
  fullName: 'Jane Customer',
  phone: '+91 98765 43210',
  address: '221B Baker Street',
  city: 'Hyderabad',
  postalCode: '500001',
  country: 'India',
};

async function placeOrder(token, items) {
  return h.api().post('/api/orders').set(h.auth(token)).send({ items, shippingAddress });
}

describe('Orders: placing an order', () => {
  it('calculates the total on the server and decrements stock', async () => {
    const { token } = await h.registerCustomer();
    const a = await h.createProduct({ price: 100, stock: 5 });
    const b = await h.createProduct({ name: 'Other', price: 49.99, stock: 5 });

    const res = await h
      .api()
      .post('/api/orders')
      .set(h.auth(token))
      .send({
        // client-side price/total must be ignored
        items: [
          { product: a.id, quantity: 2, price: 1 },
          { product: b.id, quantity: 1 },
        ],
        totalAmount: 1,
        shippingAddress,
      });

    expect(res.status).toBe(201);
    expect(res.body.data.order.totalAmount).toBe(249.99);
    expect(res.body.data.order.status).toBe('pending');
    expect((await Product.findById(a.id)).stock).toBe(3);
    expect((await Product.findById(b.id)).stock).toBe(4);
  });

  it('merges duplicate lines for the same product', async () => {
    const { token } = await h.registerCustomer();
    const p = await h.createProduct({ stock: 3 });
    const res = await placeOrder(token, [
      { product: p.id, quantity: 2 },
      { product: p.id, quantity: 2 },
    ]);
    expect(res.status).toBe(409);
    expect((await Product.findById(p.id)).stock).toBe(3);
  });

  it('rejects insufficient stock with 409 and details', async () => {
    const { token } = await h.registerCustomer();
    const p = await h.createProduct({ stock: 1 });
    const res = await placeOrder(token, [{ product: p.id, quantity: 2 }]);

    expect(res.status).toBe(409);
    expect(res.body.errors[0]).toMatchObject({ requested: 2, available: 1 });
  });

  it('rejects missing products with 404', async () => {
    const { token } = await h.registerCustomer();
    const res = await placeOrder(token, [{ product: '507f1f77bcf86cd799439011', quantity: 1 }]);
    expect(res.status).toBe(404);
  });

  it('validates shipping info and quantities', async () => {
    const { token } = await h.registerCustomer();
    const p = await h.createProduct();
    const res = await h
      .api()
      .post('/api/orders')
      .set(h.auth(token))
      .send({
        items: [{ product: p.id, quantity: 0 }],
        shippingAddress: { ...shippingAddress, phone: 'abc', city: '' },
      });
    expect(res.status).toBe(400);
    expect(res.body.errors.map((e) => e.field)).toEqual(
      expect.arrayContaining(['items.0.quantity', 'shippingAddress.phone', 'shippingAddress.city']),
    );
  });

  it('requires authentication', async () => {
    const res = await h.api().post('/api/orders').send({ items: [], shippingAddress });
    expect(res.status).toBe(401);
  });
});

describe('Orders: history and details', () => {
  it('shows only the current user orders and hides other users orders', async () => {
    const alice = await h.registerCustomer();
    const bob = await h.registerCustomer();
    const p = await h.createProduct();

    const order = await placeOrder(alice.token, [{ product: p.id, quantity: 1 }]);
    const orderId = order.body.data.order._id;

    const aliceHistory = await h.api().get('/api/orders/my').set(h.auth(alice.token));
    expect(aliceHistory.body.data.orders).toHaveLength(1);

    const bobHistory = await h.api().get('/api/orders/my').set(h.auth(bob.token));
    expect(bobHistory.body.data.orders).toHaveLength(0);

    const aliceDetail = await h.api().get(`/api/orders/${orderId}`).set(h.auth(alice.token));
    expect(aliceDetail.status).toBe(200);

    const bobDetail = await h.api().get(`/api/orders/${orderId}`).set(h.auth(bob.token));
    expect(bobDetail.status).toBe(404);
  });
});

describe('Orders: admin management', () => {
  it('lets an admin list orders and update status', async () => {
    const adminToken = await h.createAdmin();
    const customer = await h.registerCustomer();
    const p = await h.createProduct();
    const order = await placeOrder(customer.token, [{ product: p.id, quantity: 1 }]);
    const orderId = order.body.data.order._id;

    const list = await h.api().get('/api/orders').set(h.auth(adminToken));
    expect(list.status).toBe(200);
    expect(list.body.data.orders[0].user.email).toBe(customer.user.email);

    const updated = await h
      .api()
      .patch(`/api/orders/${orderId}/status`)
      .set(h.auth(adminToken))
      .send({ status: 'shipped' });
    expect(updated.status).toBe(200);
    expect(updated.body.data.order.status).toBe('shipped');

    const invalid = await h
      .api()
      .patch(`/api/orders/${orderId}/status`)
      .set(h.auth(adminToken))
      .send({ status: 'lost' });
    expect(invalid.status).toBe(400);
  });

  it('restores stock on cancellation and locks final statuses', async () => {
    const adminToken = await h.createAdmin();
    const customer = await h.registerCustomer();
    const p = await h.createProduct({ stock: 5 });
    const order = await placeOrder(customer.token, [{ product: p.id, quantity: 2 }]);
    const orderId = order.body.data.order._id;

    await h
      .api()
      .patch(`/api/orders/${orderId}/status`)
      .set(h.auth(adminToken))
      .send({ status: 'cancelled' });
    expect((await Product.findById(p.id)).stock).toBe(5);

    const reopen = await h
      .api()
      .patch(`/api/orders/${orderId}/status`)
      .set(h.auth(adminToken))
      .send({ status: 'pending' });
    expect(reopen.status).toBe(400);
  });

  it('blocks customers from admin order endpoints', async () => {
    const customer = await h.registerCustomer();
    const p = await h.createProduct();
    const order = await placeOrder(customer.token, [{ product: p.id, quantity: 1 }]);

    const list = await h.api().get('/api/orders').set(h.auth(customer.token));
    const update = await h
      .api()
      .patch(`/api/orders/${order.body.data.order._id}/status`)
      .set(h.auth(customer.token))
      .send({ status: 'delivered' });

    expect([list.status, update.status]).toEqual([403, 403]);
  });
});
