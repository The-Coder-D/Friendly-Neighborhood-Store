import express from "express";
import { requireAuth } from "@clerk/express";
import { PrismaClient } from "@prisma/client";
import { getOrCreateUser } from "../utils/getOrCreateUser.js";

const router = express.Router();
const prisma = new PrismaClient();

router.get("/", requireAuth(), async (req, res) => {
  try {
    const user = await getOrCreateUser(req);
    const items = await prisma.cartItem.findMany({
      where: { userId: user.id },
      include: { product: true, variant: true },
      orderBy: { createdAt: "desc" },
    });
    res.json(items);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch cart" });
  }
});

router.post("/", requireAuth(), async (req, res) => {
  try {
    const user = await getOrCreateUser(req);
    const { productId, variantId, quantity = 1 } = req.body;
    if (!productId || !variantId) {
      return res.status(400).json({ error: "productId and variantId are required" });
    }
    const item = await prisma.cartItem.upsert({
      where: { userId_variantId: { userId: user.id, variantId } },
      update: { quantity: { increment: quantity } },
      create: { userId: user.id, productId, variantId, quantity },
      include: { product: true, variant: true },
    });
    res.status(201).json(item);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to add to cart" });
  }
});

router.patch("/:id", requireAuth(), async (req, res) => {
  try {
    const user = await getOrCreateUser(req);
    const { quantity } = req.body;
    if (!quantity || quantity < 1) {
      return res.status(400).json({ error: "quantity must be at least 1" });
    }
    const result = await prisma.cartItem.updateMany({
      where: { id: req.params.id, userId: user.id },
      data: { quantity },
    });
    if (result.count === 0) return res.status(404).json({ error: "Cart item not found" });
    res.json({ updated: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to update cart item" });
  }
});

router.delete("/:id", requireAuth(), async (req, res) => {
  try {
    const user = await getOrCreateUser(req);
    const result = await prisma.cartItem.deleteMany({
      where: { id: req.params.id, userId: user.id },
    });
    if (result.count === 0) return res.status(404).json({ error: "Cart item not found" });
    res.json({ deleted: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to remove cart item" });
  }
});

export default router;