const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, required: true, trim: true, maxlength: 2000 },
    price: { type: Number, required: true, min: 0 },
    category: { type: String, required: true, trim: true, lowercase: true, maxlength: 50 },
    image: { type: String, trim: true, default: '' },
    stock: {
      type: Number,
      required: true,
      min: 0,
      validate: { validator: Number.isInteger, message: 'Stock must be a whole number' },
    },
  },
  { timestamps: true },
);

// Listing is always sorted by newest first, optionally filtered by category.
productSchema.index({ category: 1, createdAt: -1 });
productSchema.index({ createdAt: -1 });
// Supports case-insensitive prefix/regex search on name.
productSchema.index({ name: 1 });

productSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model('Product', productSchema);
