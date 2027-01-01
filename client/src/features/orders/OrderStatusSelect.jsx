import { useState } from 'react';
import { capitalize } from '../../utils/format';
import { getErrorMessage } from '../../utils/errors';
import { updateOrderStatus } from './orderService';
import { ORDER_STATUSES, FINAL_STATUSES } from './orderConstants';

/** Admin control to change an order's status. Saves immediately on change. */
function OrderStatusSelect({ order, onUpdated }) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const locked = FINAL_STATUSES.includes(order.status);

  const handleChange = async (event) => {
    const status = event.target.value;
    if (status === 'cancelled' && !window.confirm('Cancel this order? Stock will be restored.')) {
      return;
    }
    setSaving(true);
    setError('');
    try {
      const updated = await updateOrderStatus(order._id, status);
      onUpdated(updated);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <select
        value={order.status}
        onChange={handleChange}
        disabled={saving || locked}
        aria-label="Order status"
        className="rounded-md border border-slate-300 bg-white px-2 py-1 text-sm disabled:opacity-60"
      >
        {ORDER_STATUSES.map((status) => (
          <option key={status} value={status}>
            {capitalize(status)}
          </option>
        ))}
      </select>
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}

export default OrderStatusSelect;
