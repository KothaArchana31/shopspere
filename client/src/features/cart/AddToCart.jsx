import { useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '../../components/common/Button';
import { useCartStore } from '../../store/cartStore';
import QuantitySelector from './QuantitySelector';

function AddToCart({ product }) {
  const addItem = useCartStore((state) => state.addItem);
  const inCartQty = useCartStore(
    (state) => state.items.find((item) => item.productId === product._id)?.quantity ?? 0,
  );
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  const remaining = product.stock - inCartQty;

  if (product.stock === 0) {
    return <p className="font-medium text-red-600">Out of stock</p>;
  }

  if (remaining <= 0) {
    return (
      <p className="text-sm text-slate-600">
        All available stock is in your{' '}
        <Link to="/cart" className="font-medium underline">
          cart
        </Link>
        .
      </p>
    );
  }

  const handleAdd = () => {
    addItem(product, quantity);
    setQuantity(1);
    setAdded(true);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-4">
        <QuantitySelector
          value={Math.min(quantity, remaining)}
          max={remaining}
          onChange={setQuantity}
        />
        <Button onClick={handleAdd}>Add to cart</Button>
      </div>
      {added && (
        <p className="text-sm text-green-700">
          Added to cart.{' '}
          <Link to="/cart" className="font-medium underline">
            View cart
          </Link>
        </p>
      )}
    </div>
  );
}

export default AddToCart;
