import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { getProductBySlug } from "../api/products";

function ProductDetail() {
  const { slug } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    getProductBySlug(slug)
      .then(setProduct)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [slug]);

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
          <span key={v.id} className="border rounded px-3 py-1 text-sm">
            {v.size} {v.stock === 0 && "(out of stock)"}
          </span>
        ))}
      </div>

      {/* Add to cart button goes here once cart state exists */}
    </div>
  );
}

export default ProductDetail;