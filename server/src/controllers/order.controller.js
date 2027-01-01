const orderService = require('../services/order.service');
const { asyncHandler, sendSuccess } = require('../utils/http');

const createOrder = asyncHandler(async (req, res) => {
  const order = await orderService.createOrder(req.user._id, req.body);
  sendSuccess(res, { status: 201, data: { order }, message: 'Order placed' });
});

const listMyOrders = asyncHandler(async (req, res) => {
  const data = await orderService.listUserOrders(req.user._id, req.validatedQuery);
  sendSuccess(res, { data });
});

const listAllOrders = asyncHandler(async (req, res) => {
  const data = await orderService.listAllOrders(req.validatedQuery);
  sendSuccess(res, { data });
});

const getOrder = asyncHandler(async (req, res) => {
  const order = await orderService.getOrderById(req.params.id, req.user);
  sendSuccess(res, { data: { order } });
});

const updateOrderStatus = asyncHandler(async (req, res) => {
  const order = await orderService.updateOrderStatus(req.params.id, req.body.status);
  sendSuccess(res, { data: { order }, message: 'Order status updated' });
});

module.exports = { createOrder, listMyOrders, listAllOrders, getOrder, updateOrderStatus };
