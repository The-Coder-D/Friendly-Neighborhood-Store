import { useEffect, useState } from "react";
import { useAuth } from "@clerk/clerk-react";
import axios from "axios";

const API_URL = "http://localhost:5000/api";

function Orders() {
  const { getToken } = useAuth();
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    getToken().then((token) =>
      axios
        .get(`${API_URL}/orders`, { headers: { Authorization: `Bearer ${token}` } })
        .then((res) => setOrders(res.data)),
    );
  }, []);

  return (
    <div className="p-8 max-w-2xl">
      <h1 className="text-2xl font-bold mb-6">Your Orders</h1>
      {orders.length === 0 && <p>No orders yet.</p>}
      {orders.map((order) => (
        <div key={order.id} className="border rounded-lg p-4 mb-4">
          <p className="font-semibold">Order #{order.id.slice(0, 8)} · {order.status}</p>
          {order.items.map((item) => (
            <p key={item.id} className="text-sm text-gray-600">
              {item.productName} ({item.size}) × {item.quantity}
            </p>
          ))}
          <p className="font-bold mt-2">Total: ₹{order.total}</p>
        </div>
      ))}
    </div>
  );
}

export default Orders;