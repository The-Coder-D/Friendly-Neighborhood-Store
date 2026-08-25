import { Link } from "react-router-dom";
import { SignedIn, SignedOut, SignInButton, UserButton } from "@clerk/clerk-react";

function Navbar() {
  return (
    <nav className="flex items-center justify-between px-8 py-4 border-b">
      <Link to="/" className="font-bold text-xl">
        Friendly Neighborhood Store 🕷️
      </Link>
      <div className="flex items-center gap-6">
        <Link to="/shop">Shop</Link>

        <SignedOut>
          <SignInButton mode="modal" />
        </SignedOut>
        <SignedIn>
          <Link to="/cart">Cart</Link>
          <Link to="/wishlist">Wishlist</Link>
          <UserButton />
        </SignedIn>
      </div>
    </nav>
  );
}

export default Navbar;