import { Link } from "react-router-dom";
import { useAuth } from "@clerk/clerk-react";
import { useEffect } from "react";
import { getMe } from "../api/products";

function Home() {
  const { getToken, isSignedIn } = useAuth();

  useEffect(() => {
    if (isSignedIn) {
      getToken().then((token) => {
        getMe(token).then((data) => console.log("Authenticated as:", data));
      });
    }
  }, [isSignedIn]);
  
  return (
    <div className="p-8 text-center">
      <h1 className="text-4xl font-bold mb-4">Friendly Neighborhood Store</h1>
      <p className="text-gray-600 mb-6">
        Comics, apparel, and collectibles from across the Spider-Verse.
      </p>
      <Link to="/shop" className="inline-block bg-black text-white px-6 py-3 rounded-lg">
        Browse the Shop
      </Link>
    </div>
  );
}

export default Home;