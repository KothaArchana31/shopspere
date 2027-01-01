import ProductImage from '../../components/products/ProductImage';
import { formatCurrency } from '../../utils/format';

function OrderItemsList({ items }) {
  return (
    <ul className="divide-y divide-slate-200">
      {items.map((item) => (
        <li key={item.product} className="flex items-center gap-4 py-3">
          <ProductImage src={item.image} alt={item.name} className="h-14 w-14 rounded-md" />
          <div className="flex-1">
            <p className="font-medium">{item.name}</p>
            <p className="text-sm text-slate-500">
              {item.quantity} x {formatCurrency(item.price)}
            </p>
          </div>
          <span className="font-medium">{formatCurrency(item.price * item.quantity)}</span>
        </li>
      ))}
    </ul>
  );
}

export default OrderItemsList;
