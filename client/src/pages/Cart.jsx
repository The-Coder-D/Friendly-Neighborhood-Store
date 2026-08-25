import { useEffect } from "react";
import { useAuth } from "@clerk/clerk-react";
import { useCartStore } from "../store/cartStore";
import { Link } from "react-router-dom";

function Cart() {
  const { getToken, isSignedIn } = useAuth();
  const { items, loading, loadCart, updateQuantity, removeItem } = useCartStore();

  useEffect(() => {
    if (isSignedIn) {
      getToken().then((token) => loadCart(token));
    }
  }, [isSignedIn]);

  if (!isSignedIn) return <p className="p-8">Sign in to view your cart.</p>;
  if (loading) return <p className="p-8">Loading...</p>;
  if (items.length === 0) return <p className="p-8">Your cart is empty.</p>;

  const total = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  return (
    <div className="p-8 max-w-2xl">
      <h1 className="text-3xl font-bold mb-6">Your Cart</h1>
      <div className="space-y-4">
        {items.map((item) => (
          <div key={item.id} className="flex items-center justify-between border rounded-lg p-4">
            <div>
              <p className="font-semibold">{item.product.name}</p>
              <p className="text-sm text-gray-500">Size: {item.variant.size}</p>
              <p className="text-sm">₹{item.product.price} each</p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={async () => {
                  const token = await getToken();
                  updateQuantity(token, item.id, Math.max(1, item.quantity - 1));
                }}
                className="border rounded px-2"
              >
                -
              </button>
              <span>{item.quantity}</span>
              <button
                onClick={async () => {
                  const token = await getToken();
                  updateQuantity(token, item.id, item.quantity + 1);
                }}
                className="border rounded px-2"
              >
                +
              </button>
              <button
                onClick={async () => {
                  const token = await getToken();
                  removeItem(token, item.id);
                }}
                className="text-red-600 text-sm ml-2"
              >
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>
      <p className="text-xl font-bold mt-6">Total: ₹{total}</p>
      <Link to="/checkout" className="mt-6 inline-block bg-black text-white px-6 py-3 rounded-lg">
  Checkout
</Link>
    </div>
  );
}

export default Cart;