import axios from "axios";

const API_URL = "http://localhost:5000/api";
const authHeaders = (token) => ({ headers: { Authorization: `Bearer ${token}` } });

export async function getMe(token) {
  const res = await axios.get(`${API_URL}/users/me`, authHeaders(token));
  return res.data;
}

export async function getAdminProducts(token) {
  const res = await axios.get(`${API_URL}/admin/products`, authHeaders(token));
  return res.data;
}

export async function getCategories(token) {
  const res = await axios.get(`${API_URL}/admin/categories`, authHeaders(token));
  return res.data;
}

export async function createProduct(token, data) {
  const res = await axios.post(`${API_URL}/admin/products`, data, authHeaders(token));
  return res.data;
}

export async function updateProduct(token, id, data) {
  const res = await axios.patch(`${API_URL}/admin/products/${id}`, data, authHeaders(token));
  return res.data;
}

export async function deleteProduct(token, id) {
  const res = await axios.delete(`${API_URL}/admin/products/${id}`, authHeaders(token));
  return res.data;
}

export async function getAdminOrders(token) {
  const res = await axios.get(`${API_URL}/admin/orders`, authHeaders(token));
  return res.data;
}

export async function updateOrderStatus(token, id, status) {
  const res = await axios.patch(`${API_URL}/admin/orders/${id}`, { status }, authHeaders(token));
  return res.data;
}