import express from "express";
import { requireAuth } from "@clerk/express";
import { PrismaClient } from "@prisma/client";
import { getOrCreateUser } from "../utils/getOrCreateUser.js";

const router = express.Router();
const prisma = new PrismaClient();

router.get("/", requireAuth(), async (req, res) => {
  try {
    const user = await getOrCreateUser(req);
    const items = await prisma.wishlist.findMany({
      where: { userId: user.id },
      include: { product: true },
      orderBy: { createdAt: "desc" },
    });
    res.json(items);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch wishlist" });
  }
});

router.post("/", requireAuth(), async (req, res) => {
  try {
    const user = await getOrCreateUser(req);
    const { productId } = req.body;
    if (!productId) return res.status(400).json({ error: "productId is required" });
    const item = await prisma.wishlist.upsert({
      where: { userId_productId: { userId: user.id, productId } },
      update: {},
      create: { userId: user.id, productId },
      include: { product: true },
    });
    res.status(201).json(item);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to add to wishlist" });
  }
});

router.delete("/:productId", requireAuth(), async (req, res) => {
  try {
    const user = await getOrCreateUser(req);
    await prisma.wishlist.deleteMany({
      where: { userId: user.id, productId: req.params.productId },
    });
    res.json({ deleted: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to remove from wishlist" });
  }
});

export default router;