import express from "express";
import { requireAuth, getAuth } from "@clerk/express";
import { PrismaClient } from "@prisma/client";

const router = express.Router();
const prisma = new PrismaClient();

async function getPostgresUser(req) {
  const { userId: clerkId } = getAuth(req);
  return prisma.user.findUnique({ where: { clerkId } });
}

// GET /api/wishlist
router.get("/", requireAuth(), async (req, res) => {
  try {
    const user = await getPostgresUser(req);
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

// POST /api/wishlist - add a product
router.post("/", requireAuth(), async (req, res) => {
  try {
    const user = await getPostgresUser(req);
    const { productId } = req.body;
    if (!productId) return res.status(400).json({ error: "productId is required" });

    // upsert avoids a duplicate-key crash if the product's already wishlisted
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

// DELETE /api/wishlist/:productId
router.delete("/:productId", requireAuth(), async (req, res) => {
  try {
    const user = await getPostgresUser(req);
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