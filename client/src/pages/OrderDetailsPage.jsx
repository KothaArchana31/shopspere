import { useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import Alert from '../components/common/Alert';
import Loader from '../components/common/Loader';
import OrderItemsList from '../features/orders/OrderItemsList';
import OrderStatusBadge from '../features/orders/OrderStatusBadge';
import OrderStatusSelect from '../features/orders/OrderStatusSelect';
import { fetchOrder } from '../features/orders/orderService';
import { useFetch } from '../hooks/useFetch';
import { useAuthStore, selectIsAdmin } from '../store/authStore';
import { formatCurrency, formatDate } from '../utils/format';

function OrderDetailsPage() {
  const { id } = useParams();
  const location = useLocation();
  const isAdmin = useAuthStore(selectIsAdmin);
  const { data: order, loading, error } = useFetch(() => fetchOrder(id), [id]);
  // Holds the latest status after an admin update without refetching the whole order.
  const [statusOverride, setStatusOverride] = useState(null);

  if (loading) return <Loader label="Loading order..." />;
  if (error) return <Alert>{error}</Alert>;

  const status = statusOverride ?? order.status;
  const { shippingAddress: address } = order;

  return (
    <section className="space-y-6">
      {location.state?.justPlaced && (
        <Alert type="success">Thank you! Your order has been placed (Cash on Delivery).</Alert>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            to={isAdmin ? '/admin/orders' : '/orders'}
            className="text-sm text-slate-500 hover:text-slate-900"
          >
            &larr; Back to orders
          </Link>
          <h1 className="mt-2 text-2xl font-bold">Order #{order._id.slice(-8).toUpperCase()}</h1>
          <p className="text-sm text-slate-500">Placed on {formatDate(order.createdAt)}</p>
        </div>
        {isAdmin ? (
          <OrderStatusSelect
            order={{ ...order, status }}
            onUpdated={(updated) => setStatusOverride(updated.status)}
          />
        ) : (
          <OrderStatusBadge status={status} />
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-lg border border-slate-200 bg-white p-6 lg:col-span-2">
          <h2 className="mb-2 text-lg font-semibold">Items</h2>
          <OrderItemsList items={order.items} />
          <div className="mt-4 flex justify-between border-t border-slate-200 pt-4 font-semibold">
            <span>Total</span>
            <span>{formatCurrency(order.totalAmount)}</span>
          </div>
        </div>

        <aside className="h-fit space-y-2 rounded-lg border border-slate-200 bg-white p-6 text-sm">
          <h2 className="text-lg font-semibold">Shipping</h2>
          <p className="font-medium">{address.fullName}</p>
          <p>{address.address}</p>
          <p>
            {address.city} - {address.postalCode}
          </p>
          <p>{address.country}</p>
          <p>Phone: {address.phone}</p>
          <p className="pt-2 text-slate-500">Payment: Cash on Delivery</p>
          {isAdmin && order.user && (
            <p className="text-slate-500">
              Customer: {order.user.name} ({order.user.email})
            </p>
          )}
        </aside>
      </div>
    </section>
  );
}

export default OrderDetailsPage;
