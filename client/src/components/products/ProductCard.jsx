import { Link } from 'react-router-dom';
import ProductImage from './ProductImage';
import { formatCurrency, capitalize } from '../../utils/format';

function ProductCard({ product }) {
  const outOfStock = product.stock === 0;
  return (
    <Link
      to={`/products/${product._id}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-indigo-400 hover:shadow-xl hover:shadow-indigo-950/10"
    >
      <div className="relative p-2.5 pb-0">
        <div className="overflow-hidden rounded-xl bg-slate-100">
          <ProductImage
            src={product.image}
            alt={product.name}
            className="aspect-[4/3] w-full transition-transform duration-300 group-hover:scale-105"
          />
        </div>
        <span
          className={`absolute top-4.5 right-4.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold shadow-xs backdrop-blur-xs ${
            outOfStock ? 'bg-red-600/90 text-white' : 'bg-emerald-600/90 text-white'
          }`}
        >
          {outOfStock ? 'Out of stock' : `${product.stock} left`}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <span className="w-fit rounded-md bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-indigo-700">
          {capitalize(product.category)}
        </span>
        <h3 className="line-clamp-2 text-base font-semibold text-slate-900 group-hover:text-indigo-600">
          {product.name}
        </h3>
        <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-3">
          <span className="text-lg font-bold text-slate-900">
            {formatCurrency(product.price)}
          </span>
          <span className="text-xs font-semibold text-indigo-600 transition-transform group-hover:translate-x-0.5">
            View &rarr;
          </span>
        </div>
      </div>
    </Link>
  );
}

export default ProductCard;
