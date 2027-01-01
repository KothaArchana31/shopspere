const { Router } = require('express');
const productController = require('../controllers/product.controller');
const { protect, authorize } = require('../middleware/auth');
const { validate, validateObjectId } = require('../middleware/validate');
const {
  createProductSchema,
  updateProductSchema,
  listProductsQuerySchema,
} = require('../validators/product.validator');

const router = Router();
const adminOnly = [protect, authorize('admin')];

// Public
router.get('/', validate(listProductsQuerySchema, 'query'), productController.listProducts);
router.get('/categories', productController.listCategories);
router.get('/:id', validateObjectId(), productController.getProduct);

// Admin
router.post('/', adminOnly, validate(createProductSchema), productController.createProduct);
router.patch(
  '/:id',
  adminOnly,
  validateObjectId(),
  validate(updateProductSchema),
  productController.updateProduct,
);
router.delete('/:id', adminOnly, validateObjectId(), productController.deleteProduct);

module.exports = router;
