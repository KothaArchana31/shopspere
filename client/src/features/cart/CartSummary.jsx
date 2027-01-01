import { useCartStore, selectCartSubtotal, selectCartCount } from '../../store/cartStore';
import { formatCurrency } from '../../utils/format';

function CartSummary({ children }) {
  const subtotal = useCartStore(selectCartSubtotal);
  const count = useCartStore(selectCartCount);

  return (
    <aside className="h-fit space-y-4 rounded-lg border border-slate-200 bg-white p-6">
      <h2 className="text-lg font-semibold">Order summary</h2>
      <div className="flex justify-between text-sm">
        <span>Items</span>
        <span>{count}</span>
      </div>
      <div className="flex justify-between text-sm">
        <span>Shipping</span>
        <span>Free</span>
      </div>
      <div className="flex justify-between border-t border-slate-200 pt-4 font-semibold">
        <span>Subtotal</span>
        <span>{formatCurrency(subtotal)}</span>
      </div>
      <p className="text-xs text-slate-500">
        Payment: Cash on Delivery. Final prices and stock are confirmed when the order is placed.
      </p>
      {children}
    </aside>
  );
}

export default CartSummary;
