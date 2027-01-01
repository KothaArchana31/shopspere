import { Link, useNavigate } from 'react-router-dom';
import Button from '../components/common/Button';
import EmptyState from '../components/common/EmptyState';
import CartItem from '../features/cart/CartItem';
import CartSummary from '../features/cart/CartSummary';
import { useCartStore } from '../store/cartStore';

function CartPage() {
  const items = useCartStore((state) => state.items);
  const clearCart = useCartStore((state) => state.clearCart);
  const navigate = useNavigate();

  if (items.length === 0) {
    return (
      <EmptyState title="Your cart is empty">
        <Link to="/" className="font-medium text-slate-900 underline">
          Browse products
        </Link>
      </EmptyState>
    );
  }

  return (
    <section>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Shopping cart</h1>
        <Button variant="secondary" onClick={clearCart}>
          Clear cart
        </Button>
      </div>
      <div className="grid gap-8 lg:grid-cols-3">
        <ul className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white px-6 lg:col-span-2">
          {items.map((item) => (
            <CartItem key={item.productId} item={item} />
          ))}
        </ul>
        <CartSummary>
          <Button className="w-full" onClick={() => navigate('/checkout')}>
            Proceed to checkout
          </Button>
        </CartSummary>
      </div>
    </section>
  );
}

export default CartPage;
