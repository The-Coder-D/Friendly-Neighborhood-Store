import express from "express";
import { requireAuth } from "@clerk/express";
import { requireAdmin } from "../middleware/requireAdmin.js";
import { PrismaClient } from "@prisma/client";

const router = express.Router();
const prisma = new PrismaClient();

// every route below requires BOTH a valid session AND admin role
router.use(requireAuth(), requireAdmin);

// ---- PRODUCTS ----

router.get("/products", async (req, res) => {
  const products = await prisma.product.findMany({
    include: { category: true, variants: true },
    orderBy: { createdAt: "desc" },
  });
  res.json(products);
});

router.post("/products", async (req, res) => {
  try {
    const { name, slug, description, price, imageUrl, universe, categoryId, variants } = req.body;

    const product = await prisma.product.create({
      data: {
        name, slug, description, price: Number(price), imageUrl, universe, categoryId,
        variants: { create: variants.map((v) => ({ size: v.size, stock: Number(v.stock) })) },
      },
      include: { variants: true },
    });
    res.status(201).json(product);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to create product" });
  }
});

router.patch("/products/:id", async (req, res) => {
  try {
    const { name, description, price, imageUrl, universe, categoryId, isActive } = req.body;
    const product = await prisma.product.update({
      where: { id: req.params.id },
      data: { name, description, price: Number(price), imageUrl, universe, categoryId, isActive },
    });
    res.json(product);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to update product" });
  }
});

router.delete("/products/:id", async (req, res) => {
  try {
    await prisma.product.delete({ where: { id: req.params.id } });
    res.json({ deleted: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to delete product" });
  }
});

router.get("/categories", async (req, res) => {
  const categories = await prisma.category.findMany();
  res.json(categories);
});

// ---- ORDERS ----

router.get("/orders", async (req, res) => {
  const orders = await prisma.order.findMany({
    include: { items: true, user: true },
    orderBy: { createdAt: "desc" },
  });
  res.json(orders);
});

router.patch("/orders/:id", async (req, res) => {
  try {
    const { status } = req.body;
    const order = await prisma.order.update({
      where: { id: req.params.id },
      data: { status },
    });
    res.json(order);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to update order" });
  }
});

export default router;