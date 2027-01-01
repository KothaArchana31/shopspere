import { Link, useSearchParams } from 'react-router-dom';
import Alert from '../../components/common/Alert';
import EmptyState from '../../components/common/EmptyState';
import Loader from '../../components/common/Loader';
import Pagination from '../../components/common/Pagination';
import OrderStatusSelect from '../../features/orders/OrderStatusSelect';
import { fetchAllOrders } from '../../features/orders/orderService';
import { ORDER_STATUSES } from '../../features/orders/orderConstants';
import { useFetch } from '../../hooks/useFetch';
import { capitalize, formatCurrency, formatDate } from '../../utils/format';

function AdminOrdersPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const status = searchParams.get('status') ?? '';
  const page = Number(searchParams.get('page')) || 1;
  const { data, loading, error, reload } = useFetch(
    () => fetchAllOrders({ status: status || undefined, page }),
    [status, page],
  );

  const handleStatusFilter = (event) => {
    const value = event.target.value;
    setSearchParams(value ? { status: value } : {});
  };

  return (
    <section>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">Manage orders</h1>
        <select
          value={status}
          onChange={handleStatusFilter}
          aria-label="Filter by status"
          className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm"
        >
          <option value="">All statuses</option>
          {ORDER_STATUSES.map((value) => (
            <option key={value} value={value}>
              {capitalize(value)}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-4">
        <Alert>{error}</Alert>
        {loading && !data && <Loader label="Loading orders..." />}
        {data && data.orders.length === 0 && <EmptyState title="No orders found" />}

        {data && data.orders.length > 0 && (
          <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-4 py-3">Order</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {data.orders.map((order) => (
                  <tr key={order._id}>
                    <td className="px-4 py-3">
                      <Link to={`/orders/${order._id}`} className="font-medium underline">
                        #{order._id.slice(-8).toUpperCase()}
                      </Link>
                    </td>
                    <td className="px-4 py-3">
                      {order.user ? (
                        <>
                          <p>{order.user.name}</p>
                          <p className="text-xs text-slate-500">{order.user.email}</p>
                        </>
                      ) : (
                        <span className="text-slate-400">Deleted user</span>
                      )}
                    </td>
                    <td className="px-4 py-3">{formatDate(order.createdAt)}</td>
                    <td className="px-4 py-3 font-medium">{formatCurrency(order.totalAmount)}</td>
                    <td className="px-4 py-3">
                      <OrderStatusSelect order={order} onUpdated={reload} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {data && (
          <Pagination
            page={data.pagination.page}
            totalPages={data.pagination.totalPages}
            onPageChange={(next) =>
              setSearchParams({ ...(status && { status }), page: String(next) })
            }
          />
        )}
      </div>
    </section>
  );
}

export default AdminOrdersPage;
