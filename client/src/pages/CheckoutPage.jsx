import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import Alert from '../components/common/Alert';
import Button from '../components/common/Button';
import CartSummary from '../features/cart/CartSummary';
import ShippingForm from '../features/orders/ShippingForm';
import { EMPTY_ADDRESS } from '../features/orders/orderConstants';
import { placeOrder } from '../features/orders/orderService';
import { useAuthStore } from '../store/authStore';
import { useCartStore } from '../store/cartStore';
import { getErrorMessage, getFieldErrors } from '../utils/errors';

/** Builds a readable message from the API's insufficient-stock details. */
function describeStockErrors(error) {
  const details = error.response?.data?.errors;
  if (error.response?.status !== 409 || !Array.isArray(details)) return '';
  return details
    .filter((d) => d.name)
    .map((d) => `${d.name}: only ${d.available} left (you requested ${d.requested})`)
    .join('. ');
}

function CheckoutPage() {
  const items = useCartStore((state) => state.items);
  const clearCart = useCartStore((state) => state.clearCart);
  const userName = useAuthStore((state) => state.user?.name ?? '');
  const navigate = useNavigate();

  const [address, setAddress] = useState({ ...EMPTY_ADDRESS, fullName: userName });
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (items.length === 0 && !submitting) {
    return <Navigate to="/cart" replace />;
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError('');
    setFieldErrors({});
    try {
      // Only ids and quantities are sent; the server prices the order.
      const order = await placeOrder({
        items: items.map(({ productId, quantity }) => ({ product: productId, quantity })),
        shippingAddress: address,
      });
      clearCart();
      navigate(`/orders/${order._id}`, { replace: true, state: { justPlaced: true } });
    } catch (err) {
      const stockMessage = describeStockErrors(err);
      setError(stockMessage ? `${getErrorMessage(err)}. ${stockMessage}` : getErrorMessage(err));
      setFieldErrors(getFieldErrors(err));
      setSubmitting(false);
    }
  };

  return (
    <section>
      <h1 className="mb-6 text-2xl font-bold">Checkout</h1>
      <form onSubmit={handleSubmit} className="grid gap-8 lg:grid-cols-3" noValidate>
        <div className="space-y-4 rounded-lg border border-slate-200 bg-white p-6 lg:col-span-2">
          <h2 className="text-lg font-semibold">Shipping information</h2>
          <Alert>{error}</Alert>
          <ShippingForm values={address} errors={fieldErrors} onChange={setAddress} />
        </div>
        <CartSummary>
          <Button type="submit" className="w-full" loading={submitting}>
            Place order (Cash on Delivery)
          </Button>
        </CartSummary>
      </form>
    </section>
  );
}

export default CheckoutPage;
