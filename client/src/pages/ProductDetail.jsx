import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useAuth, SignedIn, SignedOut } from "@clerk/clerk-react";
import { getProductBySlug } from "../api/products";
import { useCartStore } from "../store/cartStore";
import { useWishlistStore } from "../store/wishlistStore";

function ProductDetail() {
  const { slug } = useParams();
  const { getToken } = useAuth();
  const addItem = useCartStore((state) => state.addItem);

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedVariant, setSelectedVariant] = useState(null);

  useEffect(() => {
    setLoading(true);
    getProductBySlug(slug)
      .then(setProduct)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [slug]);

  const handleAddToCart = async () => {
    if (!selectedVariant) return;
    const token = await getToken();
    await addItem(token, product.id, selectedVariant.id, 1);
  };

  const { toggleWishlist, isWishlisted, loadWishlist } = useWishlistStore();

  useEffect(() => {
    getToken().then((token) => loadWishlist(token));
  }, []);

  const handleWishlist = async () => {
    const token = await getToken();
    await toggleWishlist(token, product.id);
  };

  if (loading) return <p className="p-8">Loading...</p>;
  if (error) return <p className="p-8 text-red-600">Error: {error}</p>;
  if (!product) return null;

  return (
    <div className="p-8 max-w-2xl">
      <Link to="/shop" className="text-sm text-gray-500">&larr; Back to Shop</Link>
      <h1 className="text-3xl font-bold mt-2">{product.name}</h1>
      <p className="text-gray-500">{product.category.name} · {product.universe}</p>
      <p className="text-2xl font-bold mt-4">₹{product.price}</p>
      <p className="mt-4">{product.description}</p>

      <h2 className="font-semibold mt-6 mb-2">Available sizes</h2>
      <div className="flex gap-2 flex-wrap">
        {product.variants.map((v) => (
          <button
            key={v.id}
            disabled={v.stock === 0}
            onClick={() => setSelectedVariant(v)}
            className={`border rounded px-3 py-1 text-sm ${
              selectedVariant?.id === v.id ? "bg-black text-white" : ""
            } ${v.stock === 0 ? "opacity-40 cursor-not-allowed" : ""}`}
          >
            {v.size} {v.stock === 0 && "(out of stock)"}
          </button>
        ))}
      </div>

      <SignedIn>
        <button
          onClick={handleAddToCart}
          disabled={!selectedVariant}
          className="mt-6 bg-black text-white px-6 py-3 rounded-lg disabled:opacity-40"
        >
          Add to Cart
        </button>
          <button onClick={handleWishlist} className="mt-3 text-sm underline">
          {isWishlisted(product.id) ? "♥ Remove from Wishlist" : "♡ Add to Wishlist"}
        </button>
      </SignedIn>
      <SignedOut>
        <p className="mt-6 text-sm text-gray-500">Sign in to add items to your cart.</p>
      </SignedOut>
    </div>
  );
}

export default ProductDetail;