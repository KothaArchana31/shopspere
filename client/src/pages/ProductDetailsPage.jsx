import { Link, useParams } from 'react-router-dom';
import Alert from '../components/common/Alert';
import Loader from '../components/common/Loader';
import ProductImage from '../components/products/ProductImage';
import AddToCart from '../features/cart/AddToCart';
import { fetchProduct } from '../features/products/productService';
import { useFetch } from '../hooks/useFetch';
import { capitalize, formatCurrency } from '../utils/format';

function ProductDetailsPage() {
  const { id } = useParams();
  const { data: product, loading, error } = useFetch(() => fetchProduct(id), [id]);

  if (loading) return <Loader label="Loading product..." />;
  if (error) {
    return (
      <Alert
        action={
          <Link to="/" className="font-medium underline">
            Back to products
          </Link>
        }
      >
        {error}
      </Alert>
    );
  }

  return (
    <section>
      <Link to="/" className="text-sm text-slate-500 hover:text-slate-900">
        &larr; Back to products
      </Link>
      <div className="mt-4 grid gap-8 md:grid-cols-2">
        <ProductImage
          src={product.image}
          alt={product.name}
          className="aspect-square w-full rounded-lg"
        />
        <div className="space-y-4">
          <span className="text-xs uppercase tracking-wide text-slate-400">
            {capitalize(product.category)}
          </span>
          <h1 className="text-3xl font-bold">{product.name}</h1>
          <p className="text-2xl font-semibold">{formatCurrency(product.price)}</p>
          <p className="whitespace-pre-line text-slate-600">{product.description}</p>
          <p className={`text-sm ${product.stock > 0 ? 'text-green-700' : 'text-red-600'}`}>
            {product.stock > 0 ? `${product.stock} in stock` : 'Currently unavailable'}
          </p>
          {/* key resets local quantity state when navigating between products */}
          <AddToCart key={product._id} product={product} />
        </div>
      </div>
    </section>
  );
}

export default ProductDetailsPage;
