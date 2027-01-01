import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Alert from '../../components/common/Alert';
import Button from '../../components/common/Button';
import EmptyState from '../../components/common/EmptyState';
import Loader from '../../components/common/Loader';
import Pagination from '../../components/common/Pagination';
import { deleteProduct, fetchProducts } from '../../features/products/productService';
import { useFetch } from '../../hooks/useFetch';
import { capitalize, formatCurrency } from '../../utils/format';
import { getErrorMessage } from '../../utils/errors';

function AdminProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const page = Number(searchParams.get('page')) || 1;
  const { data, loading, error, reload } = useFetch(
    () => fetchProducts({ page, limit: 20 }),
    [page],
  );
  const [deletingId, setDeletingId] = useState(null);
  const [actionError, setActionError] = useState('');

  const handleDelete = async (product) => {
    if (!window.confirm(`Delete "${product.name}"? This cannot be undone.`)) return;
    setDeletingId(product._id);
    setActionError('');
    try {
      await deleteProduct(product._id);
      reload();
    } catch (err) {
      setActionError(getErrorMessage(err));
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <section>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Manage products</h1>
        <Link
          to="/admin/products/new"
          className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-xs transition hover:bg-indigo-500"
        >
          Add product
        </Link>
      </div>

      <div className="space-y-4">
        <Alert>{error || actionError}</Alert>
        {loading && !data && <Loader />}
        {data && data.products.length === 0 && <EmptyState title="No products yet" />}

        {data && data.products.length > 0 && (
          <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Stock</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {data.products.map((product) => (
                  <tr key={product._id}>
                    <td className="px-4 py-3 font-medium">{product.name}</td>
                    <td className="px-4 py-3">{capitalize(product.category)}</td>
                    <td className="px-4 py-3">{formatCurrency(product.price)}</td>
                    <td className={`px-4 py-3 ${product.stock === 0 ? 'text-red-600' : ''}`}>
                      {product.stock}
                    </td>
                    <td className="space-x-2 px-4 py-3 text-right">
                      <Link
                        to={`/admin/products/${product._id}/edit`}
                        className="font-medium text-slate-900 underline"
                      >
                        Edit
                      </Link>
                      <Button
                        variant="danger"
                        className="px-3 py-1"
                        loading={deletingId === product._id}
                        onClick={() => handleDelete(product)}
                      >
                        Delete
                      </Button>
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
            onPageChange={(next) => setSearchParams({ page: String(next) })}
          />
        )}
      </div>
    </section>
  );
}

export default AdminProductsPage;
