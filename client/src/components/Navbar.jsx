import { Link } from "react-router-dom";

function Navbar() {
  return (
    <nav className="flex items-center justify-between px-8 py-4 border-b">
      <Link to="/" className="font-bold text-xl">
        Friendly Neighborhood Store 🕷️
      </Link>
      <div className="flex gap-6">
        <Link to="/shop">Shop</Link>
        {/* Cart, Wishlist, Sign in - added once those features exist */}
      </div>
    </nav>
  );
}

export default Navbar;