import { Link, useSearchParams } from 'react-router-dom';
import Alert from '../components/common/Alert';
import EmptyState from '../components/common/EmptyState';
import Loader from '../components/common/Loader';
import Pagination from '../components/common/Pagination';
import OrderStatusBadge from '../features/orders/OrderStatusBadge';
import { fetchMyOrders } from '../features/orders/orderService';
import { useFetch } from '../hooks/useFetch';
import { formatCurrency, formatDate } from '../utils/format';

function OrdersPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const page = Number(searchParams.get('page')) || 1;
  const { data, loading, error } = useFetch(() => fetchMyOrders({ page }), [page]);

  if (loading && !data) return <Loader label="Loading orders..." />;
  if (error) return <Alert>{error}</Alert>;

  const { orders, pagination } = data;

  return (
    <section>
      <h1 className="mb-6 text-2xl font-bold">My orders</h1>
      {orders.length === 0 ? (
        <EmptyState title="You have not placed any orders yet">
          <Link to="/" className="font-medium text-slate-900 underline">
            Start shopping
          </Link>
        </EmptyState>
      ) : (
        <>
          <ul className="space-y-3">
            {orders.map((order) => (
              <li key={order._id}>
                <Link
                  to={`/orders/${order._id}`}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-slate-200 bg-white p-4 hover:shadow-sm"
                >
                  <div>
                    <p className="font-medium">Order #{order._id.slice(-8).toUpperCase()}</p>
                    <p className="text-sm text-slate-500">
                      {formatDate(order.createdAt)} &middot; {order.items.length} item(s)
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <OrderStatusBadge status={order.status} />
                    <span className="font-semibold">{formatCurrency(order.totalAmount)}</span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
          <Pagination
            page={pagination.page}
            totalPages={pagination.totalPages}
            onPageChange={(next) => setSearchParams({ page: String(next) })}
          />
        </>
      )}
    </section>
  );
}

export default OrdersPage;
