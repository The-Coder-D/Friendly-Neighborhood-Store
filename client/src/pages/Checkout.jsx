import { useState } from "react";
import { useAuth } from "@clerk/clerk-react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useCartStore } from "../store/cartStore";

const API_URL = "http://localhost:5000/api";

function Checkout() {
  const { getToken } = useAuth();
  const navigate = useNavigate();
  const { items, loadCart } = useCartStore();
  const [address, setAddress] = useState({
    fullName: "", phone: "", line1: "", line2: "", city: "", state: "", pincode: "",
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setAddress({ ...address, [e.target.name]: e.target.value });

  const handlePay = async () => {
    setLoading(true);
    const token = await getToken();

    const { data } = await axios.post(
      `${API_URL}/orders/checkout`,
      {},
      { headers: { Authorization: `Bearer ${token}` } },
    );

    const options = {
      key: import.meta.env.VITE_RAZORPAY_KEY_ID,
      amount: data.amount * 100,
      currency: "INR",
      name: "Friendly Neighborhood Store",
      order_id: data.razorpayOrderId,
      handler: async (response) => {
        await axios.post(
          `${API_URL}/orders/verify`,
          { ...response, address },
          { headers: { Authorization: `Bearer ${token}` } },
        );
        await loadCart(token);
        navigate("/orders");
      },
      prefill: { name: address.fullName, contact: address.phone },
      theme: { color: "#000000" },
    };

    const rzp = new window.Razorpay(options);
    rzp.open();
    setLoading(false);
  };

  if (items.length === 0) return <p className="p-8">Your cart is empty.</p>;

  return (
    <div className="p-8 max-w-md">
      <h1 className="text-2xl font-bold mb-6">Checkout</h1>
      <div className="space-y-3">
        <input name="fullName" placeholder="Full name" onChange={handleChange} className="border p-2 w-full rounded" />
        <input name="phone" placeholder="Phone" onChange={handleChange} className="border p-2 w-full rounded" />
        <input name="line1" placeholder="Address line 1" onChange={handleChange} className="border p-2 w-full rounded" />
        <input name="line2" placeholder="Address line 2 (optional)" onChange={handleChange} className="border p-2 w-full rounded" />
        <input name="city" placeholder="City" onChange={handleChange} className="border p-2 w-full rounded" />
        <input name="state" placeholder="State" onChange={handleChange} className="border p-2 w-full rounded" />
        <input name="pincode" placeholder="Pincode" onChange={handleChange} className="border p-2 w-full rounded" />
      </div>
      <button
        onClick={handlePay}
        disabled={loading}
        className="mt-6 bg-black text-white px-6 py-3 rounded-lg w-full disabled:opacity-40"
      >
        {loading ? "Processing..." : "Pay Now"}
      </button>
    </div>
  );
}

export default Checkout;