const os = require('os');
const mongoose = require('mongoose');
const request = require('supertest');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../src/app');
const User = require('../src/models/User');
const Product = require('../src/models/Product');

let mongoServer;

async function setupDatabase() {
  mongoServer = await MongoMemoryServer.create({ binary: { version: '7.0.14' } });
  // Jest's CJS VM disables dynamic import('os') used by mongodb v7, so supply the os adapter explicitly.
  await mongoose.connect(mongoServer.getUri(), { runtimeAdapters: { os } });
  await Promise.all([User.syncIndexes(), Product.syncIndexes()]);
}

async function teardownDatabase() {
  await mongoose.disconnect();
  if (mongoServer) await mongoServer.stop();
}

async function clearDatabase() {
  const collections = Object.values(mongoose.connection.collections);
  await Promise.all(collections.map((c) => c.deleteMany({})));
}

const api = () => request(app);

async function registerCustomer(overrides = {}) {
  const body = {
    name: 'Jane Customer',
    email: `jane${Date.now()}${Math.random().toString(16).slice(2)}@test.dev`,
    password: 'Password123',
    ...overrides,
  };
  const res = await api().post('/api/auth/register').send(body);
  return { token: res.body.data.token, user: res.body.data.user, password: body.password };
}

async function createAdmin() {
  await User.create({
    name: 'Admin',
    email: 'admin@test.dev',
    password: 'AdminPass123',
    role: 'admin',
  });
  const res = await api()
    .post('/api/auth/login')
    .send({ email: 'admin@test.dev', password: 'AdminPass123' });
  return res.body.data.token;
}

function createProduct(overrides = {}) {
  return Product.create({
    name: 'Test Product',
    description: 'A product used in automated tests.',
    price: 100,
    category: 'electronics',
    stock: 10,
    ...overrides,
  });
}

const auth = (token) => ({ Authorization: `Bearer ${token}` });

module.exports = {
  setupDatabase,
  teardownDatabase,
  clearDatabase,
  api,
  registerCustomer,
  createAdmin,
  createProduct,
  auth,
};
