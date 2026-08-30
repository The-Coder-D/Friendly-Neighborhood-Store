import { useEffect, useState } from "react";
import { useAuth } from "@clerk/clerk-react";
import {
  getAdminProducts, getCategories, createProduct, updateProduct, deleteProduct,
} from "../../api/admin";

function AdminProducts() {
  const { getToken } = useAuth();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({
    name: "", slug: "", description: "", price: "", imageUrl: "", universe: "",
    categoryId: "", variants: [{ size: "Standard", stock: 10 }],
  });

  const load = async () => {
    const token = await getToken();
    setProducts(await getAdminProducts(token));
    setCategories(await getCategories(token));
  };

  useEffect(() => { load(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const token = await getToken();
    await createProduct(token, { ...form, price: Number(form.price) });
    setForm({ name: "", slug: "", description: "", price: "", imageUrl: "", universe: "", categoryId: "", variants: [{ size: "Standard", stock: 10 }] });
    load();
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this product?")) return;
    const token = await getToken();
    await deleteProduct(token, id);
    load();
  };

  const handleToggleActive = async (product) => {
    const token = await getToken();
    await updateProduct(token, product.id, { ...product, isActive: !product.isActive });
    load();
  };

  return (
    <div>
      <h2 className="text-xl font-bold mb-4">Add Product</h2>
      <form onSubmit={handleSubmit} className="space-y-2 max-w-md mb-8">
        <input placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="border p-2 w-full rounded" required />
        <input placeholder="Slug (unique-url-name)" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} className="border p-2 w-full rounded" required />
        <textarea placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="border p-2 w-full rounded" required />
        <input placeholder="Price (₹)" type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="border p-2 w-full rounded" required />
        <input placeholder="Universe (e.g. Peter Parker)" value={form.universe} onChange={(e) => setForm({ ...form, universe: e.target.value })} className="border p-2 w-full rounded" />
        <select value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })} className="border p-2 w-full rounded" required>
          <option value="">Select category</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <button type="submit" className="bg-black text-white px-4 py-2 rounded">Add Product</button>
      </form>

      <h2 className="text-xl font-bold mb-4">All Products</h2>
      <div className="space-y-2">
        {products.map((p) => (
          <div key={p.id} className="border rounded p-3 flex justify-between items-center">
            <div>
              <p className="font-semibold">{p.name} {!p.isActive && <span className="text-red-500 text-sm">(hidden)</span>}</p>
              <p className="text-sm text-gray-500">{p.category.name} · ₹{p.price}</p>
            </div>
            <div className="flex gap-2">
              <button onClick={() => handleToggleActive(p)} className="text-sm underline">
                {p.isActive ? "Hide" : "Unhide"}
              </button>
              <button onClick={() => handleDelete(p.id)} className="text-sm text-red-600 underline">Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default AdminProducts;