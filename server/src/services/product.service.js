const Product = require('../models/Product');
const ApiError = require('../utils/ApiError');
const { escapeRegex, buildPagination } = require('../utils/query');

async function listProducts({ search, category, page, limit }) {
  const filter = {};
  if (search) filter.name = { $regex: escapeRegex(search), $options: 'i' };
  if (category) filter.category = category;

  // Run the page query and the count in parallel.
  const [products, total] = await Promise.all([
    Product.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Product.countDocuments(filter),
  ]);

  return { products, pagination: buildPagination(page, limit, total) };
}

async function listCategories() {
  const categories = await Product.distinct('category');
  return categories.sort();
}

async function getProductById(id) {
  const product = await Product.findById(id).lean();
  if (!product) throw ApiError.notFound('Product not found');
  return product;
}

function createProduct(data) {
  return Product.create(data);
}

async function updateProduct(id, data) {
  const product = await Product.findByIdAndUpdate(id, data, {
    returnDocument: 'after',
    runValidators: true,
  });
  if (!product) throw ApiError.notFound('Product not found');
  return product;
}

async function deleteProduct(id) {
  const product = await Product.findByIdAndDelete(id);
  if (!product) throw ApiError.notFound('Product not found');
}

module.exports = {
  listProducts,
  listCategories,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};
