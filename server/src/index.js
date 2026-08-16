import "dotenv/config";
import express from "express";
import cors from "cors";
import webhookRoutes from "./routes/webhookRoutes.js";

const app = express();

app.use("/api/webhooks", webhookRoutes);
app.use(cors());
app.use(express.json());

// Health check - confirms the server + env are wired up correctly.
// Real routes (products, cart, orders, admin) get mounted below as we build them.
app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

import productRoutes from "./routes/productRoutes.js";
// ...
app.use("/api/products", productRoutes); 

// TODO: app.use("/api/orders", orderRoutes);
// TODO: app.use("/api/cart", cartRoutes);
// TODO: app.use("/api/wishlist", wishlistRoutes);
// TODO: app.use("/api/admin", adminRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
