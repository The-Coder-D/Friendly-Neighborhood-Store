import axios from "axios";

const API_URL = "http://localhost:5000/api";

function authHeaders(token) {
  return { headers: { Authorization: `Bearer ${token}` } };
}

export async function fetchCart(token) {
  const res = await axios.get(`${API_URL}/cart`, authHeaders(token));
  return res.data;
}

export async function addToCart(token, { productId, variantId, quantity = 1 }) {
  const res = await axios.post(
    `${API_URL}/cart`,
    { productId, variantId, quantity },
    authHeaders(token),
  );
  return res.data;
}

export async function updateCartItem(token, id, quantity) {
  const res = await axios.patch(`${API_URL}/cart/${id}`, { quantity }, authHeaders(token));
  return res.data;
}

export async function removeCartItem(token, id) {
  const res = await axios.delete(`${API_URL}/cart/${id}`, authHeaders(token));
  return res.data;
}