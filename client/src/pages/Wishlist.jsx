import { useEffect } from "react";
import { useAuth } from "@clerk/clerk-react";
import { Link } from "react-router-dom";
import { useWishlistStore } from "../store/wishlistStore";

function Wishlist() {
  const { getToken, isSignedIn } = useAuth();
  const { items, loading, loadWishlist, toggleWishlist } = useWishlistStore();

  useEffect(() => {
    if (isSignedIn) getToken().then((token) => loadWishlist(token));
  }, [isSignedIn]);

  if (!isSignedIn) return <p className="p-8">Sign in to view your wishlist.</p>;
  if (loading) return <p className="p-8">Loading...</p>;
  if (items.length === 0) return <p className="p-8">Your wishlist is empty.</p>;

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-6">Your Wishlist</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        {items.map((item) => (
          <div key={item.id} className="border rounded-lg p-4">
            <Link to={`/product/${item.product.slug}`}>
              <h2 className="font-semibold text-lg">{item.product.name}</h2>
              <p className="mt-2 font-bold">₹{item.product.price}</p>
            </Link>
            <button
              onClick={async () => {
                const token = await getToken();
                toggleWishlist(token, item.productId);
              }}
              className="text-red-600 text-sm mt-2"
            >
              Remove
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Wishlist;