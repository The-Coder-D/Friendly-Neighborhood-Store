import { create } from "zustand";
import { fetchWishlist, addToWishlist, removeFromWishlist } from "../api/wishlist";

export const useWishlistStore = create((set, get) => ({
  items: [],
  loading: false,

  loadWishlist: async (token) => {
    set({ loading: true });
    const items = await fetchWishlist(token);
    set({ items, loading: false });
  },

  toggleWishlist: async (token, productId) => {
    const isWishlisted = get().items.some((i) => i.productId === productId);
    if (isWishlisted) {
      await removeFromWishlist(token, productId);
    } else {
      await addToWishlist(token, productId);
    }
    await get().loadWishlist(token);
  },

  isWishlisted: (productId) => get().items.some((i) => i.productId === productId),
}));