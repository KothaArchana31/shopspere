import api from '../../api/axios';

export async function fetchProducts(params) {
  const { data } = await api.get('/products', { params });
  return data.data;
}

export async function fetchCategories() {
  const { data } = await api.get('/products/categories');
  return data.data.categories;
}

export async function fetchProduct(id) {
  const { data } = await api.get(`/products/${id}`);
  return data.data.product;
}

export async function createProduct(payload) {
  const { data } = await api.post('/products', payload);
  return data.data.product;
}

export async function updateProduct(id, payload) {
  const { data } = await api.patch(`/products/${id}`, payload);
  return data.data.product;
}

export async function deleteProduct(id) {
  await api.delete(`/products/${id}`);
}
