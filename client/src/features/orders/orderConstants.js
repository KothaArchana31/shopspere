export const ORDER_STATUSES = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];

// Delivered and cancelled orders can no longer change (mirrors the backend rule).
export const FINAL_STATUSES = ['delivered', 'cancelled'];

export const EMPTY_ADDRESS = {
  fullName: '',
  phone: '',
  address: '',
  city: '',
  postalCode: '',
  country: 'India',
};
