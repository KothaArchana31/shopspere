const h = require('./helpers');

beforeAll(h.setupDatabase);
afterEach(h.clearDatabase);
afterAll(h.teardownDatabase);

const validProduct = {
  name: 'Mechanical Keyboard',
  description: 'RGB mechanical keyboard with blue switches.',
  price: 3499,
  category: 'Electronics',
  image: 'https://example.com/keyboard.jpg',
  stock: 20,
};

describe('Products: admin create and update', () => {
  it('lets an admin create a product', async () => {
    const token = await h.createAdmin();
    const res = await h.api().post('/api/products').set(h.auth(token)).send(validProduct);

    expect(res.status).toBe(201);
    expect(res.body.data.product).toMatchObject({ name: validProduct.name, category: 'electronics' });
  });

  it('validates product input', async () => {
    const token = await h.createAdmin();
    const res = await h
      .api()
      .post('/api/products')
      .set(h.auth(token))
      .send({ ...validProduct, price: -5, stock: 1.5 });
    expect(res.status).toBe(400);
    expect(res.body.errors.map((e) => e.field)).toEqual(expect.arrayContaining(['price', 'stock']));
  });

  it('lets an admin update and delete a product', async () => {
    const token = await h.createAdmin();
    const product = await h.createProduct();

    const updated = await h
      .api()
      .patch(`/api/products/${product.id}`)
      .set(h.auth(token))
      .send({ price: 150, stock: 3 });
    expect(updated.status).toBe(200);
    expect(updated.body.data.product).toMatchObject({ price: 150, stock: 3 });

    const deleted = await h.api().delete(`/api/products/${product.id}`).set(h.auth(token));
    expect(deleted.status).toBe(200);

    const missing = await h.api().get(`/api/products/${product.id}`);
    expect(missing.status).toBe(404);
  });

  it('returns 404 when updating a missing product and 400 for a malformed id', async () => {
    const token = await h.createAdmin();
    const missing = await h
      .api()
      .patch('/api/products/507f1f77bcf86cd799439011')
      .set(h.auth(token))
      .send({ price: 1 });
    expect(missing.status).toBe(404);

    const malformed = await h.api().get('/api/products/not-an-id');
    expect(malformed.status).toBe(400);
  });
});

describe('Products: listing, search, filter and pagination', () => {
  beforeEach(async () => {
    await h.createProduct({ name: 'Red Shirt', category: 'fashion' });
    await h.createProduct({ name: 'Blue Shirt', category: 'fashion' });
    await h.createProduct({ name: 'Laptop', category: 'electronics' });
  });

  it('searches by name (case-insensitive, partial match)', async () => {
    const res = await h.api().get('/api/products').query({ search: 'shirt' });
    expect(res.status).toBe(200);
    expect(res.body.data.products).toHaveLength(2);
  });

  it('treats regex characters in search literally', async () => {
    const res = await h.api().get('/api/products').query({ search: '.*' });
    expect(res.body.data.products).toHaveLength(0);
  });

  it('filters by category', async () => {
    const res = await h.api().get('/api/products').query({ category: 'electronics' });
    expect(res.body.data.products.map((p) => p.name)).toEqual(['Laptop']);
  });

  it('paginates results', async () => {
    const res = await h.api().get('/api/products').query({ page: 2, limit: 2 });
    expect(res.body.data.products).toHaveLength(1);
    expect(res.body.data.pagination).toEqual({ page: 2, limit: 2, total: 3, totalPages: 2 });
  });

  it('lists distinct categories', async () => {
    const res = await h.api().get('/api/products/categories');
    expect(res.body.data.categories).toEqual(['electronics', 'fashion']);
  });
});

describe('Products: authorization', () => {
  it('blocks customers from admin product endpoints with 403', async () => {
    const { token } = await h.registerCustomer();
    const product = await h.createProduct();

    const create = await h.api().post('/api/products').set(h.auth(token)).send(validProduct);
    const update = await h
      .api()
      .patch(`/api/products/${product.id}`)
      .set(h.auth(token))
      .send({ price: 1 });
    const remove = await h.api().delete(`/api/products/${product.id}`).set(h.auth(token));

    expect([create.status, update.status, remove.status]).toEqual([403, 403, 403]);
  });

  it('blocks anonymous users with 401', async () => {
    const res = await h.api().post('/api/products').send(validProduct);
    expect(res.status).toBe(401);
  });
});
