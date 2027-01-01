const { Router } = require('express');
const orderController = require('../controllers/order.controller');
const { protect, authorize } = require('../middleware/auth');
const { validate, validateObjectId } = require('../middleware/validate');
const {
  createOrderSchema,
  updateOrderStatusSchema,
  listOrdersQuerySchema,
} = require('../validators/order.validator');

const router = Router();

router.use(protect); // every order endpoint requires a logged-in user

router.post('/', validate(createOrderSchema), orderController.createOrder);
router.get('/my', validate(listOrdersQuerySchema, 'query'), orderController.listMyOrders);
router.get(
  '/',
  authorize('admin'),
  validate(listOrdersQuerySchema, 'query'),
  orderController.listAllOrders,
);
router.get('/:id', validateObjectId(), orderController.getOrder);
router.patch(
  '/:id/status',
  authorize('admin'),
  validateObjectId(),
  validate(updateOrderStatusSchema),
  orderController.updateOrderStatus,
);

module.exports = router;
