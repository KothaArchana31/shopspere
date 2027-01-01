import { Link } from 'react-router-dom';
import ProductImage from './ProductImage';
import { formatCurrency, capitalize } from '../../utils/format';

function ProductCard({ product }) {
  const outOfStock = product.stock === 0;
  return (
    <Link
      to={`/products/${product._id}`}
      className="group flex flex-col overflow-hidden rounded-lg border border-slate-200 bg-white transition hover:shadow-md"
    >
      <ProductImage src={product.image} alt={product.name} className="aspect-square w-full" />
      <div className="flex flex-1 flex-col gap-1 p-4">
        <span className="text-xs uppercase tracking-wide text-slate-400">
          {capitalize(product.category)}
        </span>
        <h3 className="font-medium text-slate-900 group-hover:underline">{product.name}</h3>
        <div className="mt-auto flex items-center justify-between pt-2">
          <span className="font-semibold">{formatCurrency(product.price)}</span>
          <span className={`text-xs ${outOfStock ? 'text-red-600' : 'text-green-700'}`}>
            {outOfStock ? 'Out of stock' : `${product.stock} in stock`}
          </span>
        </div>
      </div>
    </Link>
  );
}

export default ProductCard;
