const Order = require('../models/Order');
const Product = require('../models/Product');
const ApiError = require('../utils/ApiError');
const { buildPagination } = require('../utils/query');

const FINAL_STATUSES = ['delivered', 'cancelled'];

/** Combines duplicate product lines so each product is validated and decremented once. */
function mergeItems(items) {
  const quantities = new Map();
  for (const { product, quantity } of items) {
    quantities.set(product, (quantities.get(product) || 0) + quantity);
  }
  return [...quantities].map(([product, quantity]) => ({ product, quantity }));
}

function roundCurrency(value) {
  return Math.round(value * 100) / 100;
}

async function restoreStock(items) {
  if (items.length === 0) return;
  await Product.bulkWrite(
    items.map(({ product, quantity }) => ({
      updateOne: { filter: { _id: product }, update: { $inc: { stock: quantity } } },
    })),
  );
}

/**
 * Loads products from the DB and checks existence and stock.
 * Returns order lines priced from the database (never from the client).
 */
async function buildOrderLines(items) {
  const products = await Product.find({ _id: { $in: items.map((i) => i.product) } }).lean();
  const productsById = new Map(products.map((p) => [p._id.toString(), p]));

  const missing = items.filter((i) => !productsById.has(i.product));
  if (missing.length > 0) {
    throw ApiError.notFound('Some products in your cart no longer exist', {
      products: missing.map((i) => i.product),
    });
  }

  const insufficient = items
    .map((i) => ({ item: i, product: productsById.get(i.product) }))
    .filter(({ item, product }) => product.stock < item.quantity)
    .map(({ item, product }) => ({
      product: item.product,
      name: product.name,
      requested: item.quantity,
      available: product.stock,
    }));
  if (insufficient.length > 0) {
    throw ApiError.conflict('Insufficient stock for some items', insufficient);
  }

  return items.map(({ product, quantity }) => {
    const p = productsById.get(product);
    return { product: p._id, name: p.name, image: p.image, price: p.price, quantity };
  });
}

/**
 * Atomically reserves stock: each decrement only succeeds if enough stock remains,
 * so two concurrent orders can never oversell. On any failure, already-reserved
 * stock is released (compensating update) because standalone MongoDB has no transactions.
 */
async function reserveStock(lines) {
  const reserved = [];
  for (const line of lines) {
    const updated = await Product.findOneAndUpdate(
      { _id: line.product, stock: { $gte: line.quantity } },
      { $inc: { stock: -line.quantity } },
    );
    if (!updated) {
      await restoreStock(reserved);
      throw ApiError.conflict(`Insufficient stock for "${line.name}"`);
    }
    reserved.push({ product: line.product, quantity: line.quantity });
  }
  return reserved;
}

async function createOrder(userId, { items, shippingAddress }) {
  const lines = await buildOrderLines(mergeItems(items));
  const totalAmount = roundCurrency(lines.reduce((sum, l) => sum + l.price * l.quantity, 0));

  const reserved = await reserveStock(lines);
  try {
    return await Order.create({ user: userId, items: lines, shippingAddress, totalAmount });
  } catch (error) {
    await restoreStock(reserved);
    throw error;
  }
}

async function listUserOrders(userId, { page, limit }) {
  const filter = { user: userId };
  const [orders, total] = await Promise.all([
    Order.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Order.countDocuments(filter),
  ]);
  return { orders, pagination: buildPagination(page, limit, total) };
}

async function listAllOrders({ status, page, limit }) {
  const filter = status ? { status } : {};
  const [orders, total] = await Promise.all([
    Order.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate('user', 'name email')
      .lean(),
    Order.countDocuments(filter),
  ]);
  return { orders, pagination: buildPagination(page, limit, total) };
}

/** Customers can only read their own orders; admins can read any order. */
async function getOrderById(orderId, user) {
  const order = await Order.findById(orderId).populate('user', 'name email').lean();
  const isOwner = order && order.user && order.user._id.equals(user._id);
  // Respond 404 (not 403) for other users' orders so order ids cannot be probed.
  if (!order || (!isOwner && user.role !== 'admin')) {
    throw ApiError.notFound('Order not found');
  }
  return order;
}

async function updateOrderStatus(orderId, status) {
  const order = await Order.findById(orderId);
  if (!order) throw ApiError.notFound('Order not found');

  if (order.status === status) return order;
  if (FINAL_STATUSES.includes(order.status)) {
    throw ApiError.badRequest(`Cannot change status of a ${order.status} order`);
  }

  // Cancelling returns the reserved stock to inventory.
  if (status === 'cancelled') {
    await restoreStock(order.items.map((i) => ({ product: i.product, quantity: i.quantity })));
  }

  order.status = status;
  await order.save();
  return order;
}

module.exports = {
  createOrder,
  listUserOrders,
  listAllOrders,
  getOrderById,
  updateOrderStatus,
};
