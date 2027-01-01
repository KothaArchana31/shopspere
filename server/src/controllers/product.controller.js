const productService = require('../services/product.service');
const { asyncHandler, sendSuccess } = require('../utils/http');

const listProducts = asyncHandler(async (req, res) => {
  const data = await productService.listProducts(req.validatedQuery);
  sendSuccess(res, { data });
});

const listCategories = asyncHandler(async (_req, res) => {
  const categories = await productService.listCategories();
  sendSuccess(res, { data: { categories } });
});

const getProduct = asyncHandler(async (req, res) => {
  const product = await productService.getProductById(req.params.id);
  sendSuccess(res, { data: { product } });
});

const createProduct = asyncHandler(async (req, res) => {
  const product = await productService.createProduct(req.body);
  sendSuccess(res, { status: 201, data: { product }, message: 'Product created' });
});

const updateProduct = asyncHandler(async (req, res) => {
  const product = await productService.updateProduct(req.params.id, req.body);
  sendSuccess(res, { data: { product }, message: 'Product updated' });
});

const deleteProduct = asyncHandler(async (req, res) => {
  await productService.deleteProduct(req.params.id);
  sendSuccess(res, { message: 'Product deleted' });
});

module.exports = {
  listProducts,
  listCategories,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
};
