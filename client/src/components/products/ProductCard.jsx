import { Link } from 'react-router-dom';
import ProductImage from './ProductImage';
import { formatCurrency, capitalize } from '../../utils/format';

function ProductCard({ product }) {
  const outOfStock = product.stock === 0;
  return (
    <Link
      to={`/products/${product._id}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-slate-200/90 bg-white shadow-xs transition duration-200 hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md"
    >
      <ProductImage
        src={product.image}
        alt={product.name}
        className="aspect-square w-full bg-slate-100"
      />
      <div className="flex flex-1 flex-col gap-1.5 p-4">
        <span className="w-fit rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-indigo-700">
          {capitalize(product.category)}
        </span>
        <h3 className="font-semibold text-slate-900 group-hover:text-indigo-600">{product.name}</h3>
        <div className="mt-auto flex items-center justify-between pt-2">
          <span className="text-base font-bold text-slate-900">
            {formatCurrency(product.price)}
          </span>
          <span
            className={`rounded-full px-2 py-0.5 text-xs font-medium ${
              outOfStock ? 'bg-red-50 text-red-700' : 'bg-emerald-50 text-emerald-700'
            }`}
          >
            {outOfStock ? 'Out of stock' : `${product.stock} in stock`}
          </span>
        </div>
      </div>
    </Link>
  );
}

export default ProductCard;
