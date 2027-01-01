import api from '../../api/axios';

export async function placeOrder(payload) {
  const { data } = await api.post('/orders', payload);
  return data.data.order;
}

export async function fetchMyOrders(params) {
  const { data } = await api.get('/orders/my', { params });
  return data.data;
}

export async function fetchOrder(id) {
  const { data } = await api.get(`/orders/${id}`);
  return data.data.order;
}

export async function fetchAllOrders(params) {
  const { data } = await api.get('/orders', { params });
  return data.data;
}

export async function updateOrderStatus(id, status) {
  const { data } = await api.patch(`/orders/${id}/status`, { status });
  return data.data.order;
}
