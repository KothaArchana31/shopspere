import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

/**
 * Client-side cart (no Cart collection - the spec limits the DB to Users/Products/Orders).
 * Quantities are capped by the stock known at add time; the server re-validates stock
 * and recalculates prices when the order is placed.
 */
export const useCartStore = create(
  persist(
    (set) => ({
      items: [],

      addItem: (product, quantity = 1) =>
        set((state) => {
          const existing = state.items.find((item) => item.productId === product._id);
          const currentQty = existing?.quantity ?? 0;
          const nextQty = clamp(currentQty + quantity, 1, product.stock);
          const line = {
            productId: product._id,
            name: product.name,
            price: product.price,
            image: product.image,
            stock: product.stock,
            quantity: nextQty,
          };
          return {
            items: existing
              ? state.items.map((item) => (item.productId === product._id ? line : item))
              : [...state.items, line],
          };
        }),

      updateQuantity: (productId, quantity) =>
        set((state) => ({
          items: state.items.map((item) =>
            item.productId === productId
              ? { ...item, quantity: clamp(quantity, 1, item.stock) }
              : item,
          ),
        })),

      removeItem: (productId) =>
        set((state) => ({ items: state.items.filter((item) => item.productId !== productId) })),

      clearCart: () => set({ items: [] }),
    }),
    { name: 'shopsphere-cart' },
  ),
);

export const selectCartCount = (state) =>
  state.items.reduce((count, item) => count + item.quantity, 0);

export const selectCartSubtotal = (state) =>
  state.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
