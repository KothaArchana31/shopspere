const { z } = require('zod');

const productBaseSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(120),
  description: z.string().trim().min(10, 'Description must be at least 10 characters').max(2000),
  price: z.coerce.number().min(0, 'Price cannot be negative').max(10_000_000),
  category: z.string().trim().toLowerCase().min(2, 'Category is required').max(50),
  image: z.union([z.string().trim().url('Image must be a valid URL'), z.literal('')]).default(''),
  stock: z.coerce.number().int('Stock must be a whole number').min(0, 'Stock cannot be negative'),
});

const createProductSchema = productBaseSchema;

const updateProductSchema = productBaseSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, 'Provide at least one field to update');

const listProductsQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  category: z.string().trim().toLowerCase().max(50).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
});

module.exports = { createProductSchema, updateProductSchema, listProductsQuerySchema };
