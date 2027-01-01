import { Link } from 'react-router-dom';
import ProductImage from '../../components/products/ProductImage';
import { useCartStore } from '../../store/cartStore';
import { formatCurrency } from '../../utils/format';
import QuantitySelector from './QuantitySelector';

function CartItem({ item }) {
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const removeItem = useCartStore((state) => state.removeItem);

  return (
    <li className="flex flex-col gap-4 py-4 sm:flex-row sm:items-center">
      <ProductImage src={item.image} alt={item.name} className="h-20 w-20 rounded-md" />
      <div className="flex-1">
        <Link to={`/products/${item.productId}`} className="font-medium hover:underline">
          {item.name}
        </Link>
        <p className="text-sm text-slate-500">{formatCurrency(item.price)} each</p>
        {item.quantity >= item.stock && (
          <p className="text-xs text-amber-600">Maximum available quantity reached</p>
        )}
      </div>
      <QuantitySelector
        value={item.quantity}
        max={item.stock}
        onChange={(quantity) => updateQuantity(item.productId, quantity)}
      />
      <span className="w-28 text-right font-medium">
        {formatCurrency(item.price * item.quantity)}
      </span>
      <button
        type="button"
        onClick={() => removeItem(item.productId)}
        className="text-sm text-red-600 hover:text-red-500"
      >
        Remove
      </button>
    </li>
  );
}

export default CartItem;
