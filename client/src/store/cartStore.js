import { create } from "zustand";
import { fetchCart, addToCart, updateCartItem, removeCartItem } from "../api/cart";

export const useCartStore = create((set, get) => ({
  items: [],
  loading: false,
  error: null,

  loadCart: async (token) => {
    set({ loading: true, error: null });
    try {
      const items = await fetchCart(token);
      set({ items, loading: false });
    } catch (err) {
      set({ error: err.message, loading: false });
    }
  },

  addItem: async (token, productId, variantId, quantity = 1) => {
    try {
      await addToCart(token, { productId, variantId, quantity });
      await get().loadCart(token); // simplest way to stay in sync - refetch after any change
    } catch (err) {
      set({ error: err.message });
    }
  },

  updateQuantity: async (token, id, quantity) => {
    try {
      await updateCartItem(token, id, quantity);
      await get().loadCart(token);
    } catch (err) {
      set({ error: err.message });
    }
  },

  removeItem: async (token, id) => {
    try {
      await removeCartItem(token, id);
      await get().loadCart(token);
    } catch (err) {
      set({ error: err.message });
    }
  },

  cartCount: () => get().items.reduce((sum, item) => sum + item.quantity, 0),
}));