import { Link, useNavigate, useParams } from 'react-router-dom';
import Alert from '../../components/common/Alert';
import Loader from '../../components/common/Loader';
import ProductForm from '../../features/products/ProductForm';
import {
  createProduct,
  fetchProduct,
  updateProduct,
} from '../../features/products/productService';
import { useFetch } from '../../hooks/useFetch';

/** Handles both /admin/products/new and /admin/products/:id/edit. */
function AdminProductFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const {
    data: product,
    loading,
    error,
  } = useFetch(() => (isEdit ? fetchProduct(id) : Promise.resolve(null)), [id]);

  const handleSubmit = async (payload) => {
    if (isEdit) {
      await updateProduct(id, payload);
    } else {
      await createProduct(payload);
    }
    navigate('/admin/products');
  };

  return (
    <section className="mx-auto max-w-2xl">
      <Link to="/admin/products" className="text-sm text-slate-500 hover:text-slate-900">
        &larr; Back to products
      </Link>
      <h1 className="my-4 text-2xl font-bold">{isEdit ? 'Edit product' : 'Add product'}</h1>
      <div className="rounded-lg border border-slate-200 bg-white p-6">
        {loading && <Loader />}
        {error && <Alert>{error}</Alert>}
        {!loading && !error && (
          <ProductForm
            key={product?._id ?? 'new'}
            product={product}
            onSubmit={handleSubmit}
            submitLabel={isEdit ? 'Save changes' : 'Create product'}
          />
        )}
      </div>
    </section>
  );
}

export default AdminProductFormPage;
