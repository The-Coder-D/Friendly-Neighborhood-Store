import { useEffect, useState } from "react";
import { useAuth } from "@clerk/clerk-react";
import { getAdminOrders, updateOrderStatus } from "../../api/admin";

const STATUSES = ["PENDING", "PAID", "SHIPPED", "DELIVERED", "CANCELLED"];

function AdminOrders() {
  const { getToken } = useAuth();
  const [orders, setOrders] = useState([]);

  const load = async () => {
    const token = await getToken();
    setOrders(await getAdminOrders(token));
  };

  useEffect(() => { load(); }, []);

  const handleStatusChange = async (id, status) => {
    const token = await getToken();
    await updateOrderStatus(token, id, status);
    load();
  };

  return (
    <div>
      <h2 className="text-xl font-bold mb-4">All Orders</h2>
      <div className="space-y-3">
        {orders.map((order) => (
          <div key={order.id} className="border rounded p-4">
            <p className="font-semibold">Order #{order.id.slice(0, 8)} · {order.user.email}</p>
            <p className="text-sm text-gray-500">₹{order.total} · {order.fullName}, {order.city}</p>
            {order.items.map((item) => (
              <p key={item.id} className="text-sm text-gray-600">{item.productName} ({item.size}) × {item.quantity}</p>
            ))}
            <select
              value={order.status}
              onChange={(e) => handleStatusChange(order.id, e.target.value)}
              className="border rounded p-1 mt-2"
            >
              {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
        ))}
      </div>
    </div>
  );
}

export default AdminOrders;