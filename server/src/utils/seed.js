/**
 * Seeds the database with an admin account and a starter catalogue.
 * Usage: npm run seed   (reads ADMIN_* and MONGODB_URI from server/.env)
 * Safe to run repeatedly: the admin is upserted and products are only inserted into an empty catalogue.
 */
const env = require('../config/env');
const { connectDatabase, disconnectDatabase } = require('../config/database');
const User = require('../models/User');
const Product = require('../models/Product');

const sampleProducts = [
  {
    name: 'Wireless Headphones',
    description: 'Over-ear Bluetooth headphones with active noise cancellation and 30h battery.',
    price: 4999,
    category: 'electronics',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600',
    stock: 25,
  },
  {
    name: 'Smart Watch',
    description: 'Fitness tracking smart watch with heart-rate monitor and AMOLED display.',
    price: 7999,
    category: 'electronics',
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600',
    stock: 15,
  },
  {
    name: 'Running Shoes',
    description: 'Lightweight breathable running shoes with cushioned sole for daily training.',
    price: 2999,
    category: 'fashion',
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600',
    stock: 40,
  },
  {
    name: 'Denim Jacket',
    description: 'Classic fit denim jacket made from durable cotton with button closure.',
    price: 2499,
    category: 'fashion',
    image: 'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=600',
    stock: 20,
  },
  {
    name: 'Ceramic Coffee Mug',
    description: 'Handcrafted 350ml ceramic mug, microwave and dishwasher safe.',
    price: 399,
    category: 'home',
    image: 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=600',
    stock: 100,
  },
  {
    name: 'Desk Lamp',
    description: 'Adjustable LED desk lamp with three brightness levels and USB charging port.',
    price: 1299,
    category: 'home',
    image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=600',
    stock: 30,
  },
  {
    name: 'JavaScript: The Good Parts',
    description: 'A concise guide to the reliable and elegant parts of the JavaScript language.',
    price: 699,
    category: 'books',
    image: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=600',
    stock: 12,
  },
  {
    name: 'Yoga Mat',
    description: 'Non-slip 6mm thick yoga mat with carrying strap, suitable for all workouts.',
    price: 899,
    category: 'sports',
    image: 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=600',
    stock: 35,
  },
];

async function seedAdmin() {
  const { ADMIN_NAME = 'Store Admin', ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
    console.warn('ADMIN_EMAIL/ADMIN_PASSWORD not set - skipping admin creation');
    return;
  }
  const email = ADMIN_EMAIL.toLowerCase();
  const admin = await User.findOne({ email });
  if (admin) {
    admin.role = 'admin';
    await admin.save();
    console.log(`Existing user promoted to admin: ${email}`);
  } else {
    await User.create({ name: ADMIN_NAME, email, password: ADMIN_PASSWORD, role: 'admin' });
    console.log(`Admin created: ${email}`);
  }
}

async function seedProducts() {
  const count = await Product.estimatedDocumentCount();
  if (count > 0) {
    console.log(`Catalogue already has ${count} products - skipping product seed`);
    return;
  }
  await Product.insertMany(sampleProducts);
  console.log(`Inserted ${sampleProducts.length} products`);
}

async function run() {
  try {
    await connectDatabase(env.mongodbUri);
    await seedAdmin();
    await seedProducts();
  } catch (error) {
    console.error('Seeding failed:', error.message);
    process.exitCode = 1;
  } finally {
    await disconnectDatabase();
  }
}

run();
