const { z } = require('zod');
const { ORDER_STATUSES } = require('../models/Order');

const objectId = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid product id');

const shippingAddressSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name is required').max(100),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[0-9\s-]{7,15}$/, 'Enter a valid phone number'),
  address: z.string().trim().min(5, 'Address is required').max(200),
  city: z.string().trim().min(2, 'City is required').max(60),
  postalCode: z
    .string()
    .trim()
    .regex(/^[A-Za-z0-9\s-]{3,10}$/, 'Enter a valid postal code'),
  country: z.string().trim().min(2, 'Country is required').max(60),
});

// Only product ids and quantities are accepted. Prices/totals sent by the client are ignored.
const createOrderSchema = z.object({
  items: z
    .array(
      z.object({
        product: objectId,
        quantity: z.coerce
          .number()
          .int('Quantity must be a whole number')
          .min(1, 'Quantity must be at least 1')
          .max(100, 'Quantity cannot exceed 100'),
      }),
    )
    .min(1, 'Cart is empty')
    .max(50, 'Too many items in one order'),
  shippingAddress: shippingAddressSchema,
});

const updateOrderStatusSchema = z.object({
  status: z.enum(ORDER_STATUSES, { message: `Status must be one of: ${ORDER_STATUSES.join(', ')}` }),
});

const listOrdersQuerySchema = z.object({
  status: z.enum(ORDER_STATUSES).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});

module.exports = { createOrderSchema, updateOrderStatusSchema, listOrdersQuerySchema };
