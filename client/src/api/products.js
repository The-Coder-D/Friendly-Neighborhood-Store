import axios from "axios";

const API_URL = "http://localhost:5000/api";

export async function getProducts(filters = {}) {
  const res = await axios.get(`${API_URL}/products`, { params: filters });
  return res.data;
}

export async function getProductBySlug(slug) {
  const res = await axios.get(`${API_URL}/products/${slug}`);
  return res.data;
}

export async function getMe(token) {
  const res = await axios.get(`${API_URL}/me`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
}