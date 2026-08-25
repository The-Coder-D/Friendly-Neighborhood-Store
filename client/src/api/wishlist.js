import axios from "axios";

const API_URL = "http://localhost:5000/api";
const authHeaders = (token) => ({ headers: { Authorization: `Bearer ${token}` } });

export async function fetchWishlist(token) {
  const res = await axios.get(`${API_URL}/wishlist`, authHeaders(token));
  return res.data;
}

export async function addToWishlist(token, productId) {
  const res = await axios.post(`${API_URL}/wishlist`, { productId }, authHeaders(token));
  return res.data;
}

export async function removeFromWishlist(token, productId) {
  const res = await axios.delete(`${API_URL}/wishlist/${productId}`, authHeaders(token));
  return res.data;
}