import "dotenv/config";
import express from "express";
import cors from "cors";
import { clerkMiddleware, requireAuth, getAuth } from "@clerk/express";
import productRoutes from "./routes/productRoutes.js";
import webhookRoutes from "./routes/webhookRoutes.js";
import cartRoutes from "./routes/cartRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import wishlistRoutes from "./routes/wishlistRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";

const app = express();
app.use(cors());
app.use("/api/webhooks", webhookRoutes);

app.use(express.json());
app.use(clerkMiddleware());

// Health check - confirms the server + env are wired up correctly.
// Real routes (products, cart, orders, admin) get mounted below as we build them.
app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/products", productRoutes);

app.use("/api/cart", cartRoutes);

app.use("/api/orders", orderRoutes);

app.use("/api/wishlist", wishlistRoutes);

app.use("/api/users", userRoutes);
app.use("/api/admin", adminRoutes);

app.get("/api/me", requireAuth(), (req, res) => {
  const { userId } = getAuth(req); // this is the CLERK id, not your Postgres User.id
  res.json({ clerkUserId: userId });
});



// TODO: app.use("/api/orders", orderRoutes);
// TODO: app.use("/api/cart", cartRoutes);
// TODO: app.use("/api/wishlist", wishlistRoutes);
// TODO: app.use("/api/admin", adminRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
