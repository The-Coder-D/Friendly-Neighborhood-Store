import { useEffect, useState } from "react";
import { useAuth } from "@clerk/clerk-react";
import { Link, Outlet } from "react-router-dom";
import { getMe } from "../../api/admin";

function AdminLayout() {
  const { getToken, isSignedIn } = useAuth();
  const [role, setRole] = useState(null);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    console.log("AdminLayout effect running. isSignedIn =", isSignedIn);

    if (!isSignedIn) {
      console.log("Not signed in yet - skipping getMe call");
      return setChecked(true);
    }

    getToken().then(async (token) => {
      console.log("Got token, calling getMe...");
      try {
        const me = await getMe(token);
        console.log("getMe succeeded:", me);
        setRole(me.role);
      } catch (err) {
        console.error("getMe FAILED:", err);
      }
      setChecked(true);
    });
  }, [isSignedIn]);

  if (!checked) return <p className="p-8">Loading...</p>;
  if (!isSignedIn || role !== "ADMIN") return <p className="p-8">Not authorized.</p>;

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-6">Admin Dashboard</h1>
      <div className="flex gap-4 mb-6 border-b pb-2">
        <Link to="/admin/products" className="font-medium">Products</Link>
        <Link to="/admin/orders" className="font-medium">Orders</Link>
      </div>
      <Outlet />
    </div>
  );
}

export default AdminLayout;