import express from "express";
import { requireAuth, getAuth } from "@clerk/express";
import { PrismaClient } from "@prisma/client";

const router = express.Router();
const prisma = new PrismaClient();

// Every cart route needs to know WHICH user - this helper takes the
// Clerk ID off the verified request and finds the matching Postgres User row
async function getPostgresUser(req) {
  const { userId: clerkId } = getAuth(req);
  return prisma.user.findUnique({ where: { clerkId } });
}

// GET /api/cart - list the logged-in user's cart items
router.get("/", requireAuth(), async (req, res) => {
  try {
    const user = await getPostgresUser(req);
    if (!user) return res.status(404).json({ error: "User not found" });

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

// POST /api/cart - add an item (or bump quantity if it already exists)
router.post("/", requireAuth(), async (req, res) => {
  try {
    const user = await getPostgresUser(req);
    if (!user) return res.status(404).json({ error: "User not found" });

    const { productId, variantId, quantity = 1 } = req.body;
    if (!productId || !variantId) {
      return res.status(400).json({ error: "productId and variantId are required" });
    }

    // upsert here does the "add or bump quantity" logic in one call,
    // using the same @@unique([userId, variantId]) constraint from the schema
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

// PATCH /api/cart/:id - update quantity directly (e.g. from +/- buttons)
router.patch("/:id", requireAuth(), async (req, res) => {
  try {
    const user = await getPostgresUser(req);
    if (!user) return res.status(404).json({ error: "User not found" });

    const { quantity } = req.body;
    if (!quantity || quantity < 1) {
      return res.status(400).json({ error: "quantity must be at least 1" });
    }

    // updateMany + userId in the where clause is a safety check -
    // it makes sure a user can only ever update their OWN cart item,
    // not just any CartItem id someone might guess or tamper with
    const result = await prisma.cartItem.updateMany({
      where: { id: req.params.id, userId: user.id },
      data: { quantity },
    });

    if (result.count === 0) {
      return res.status(404).json({ error: "Cart item not found" });
    }

    res.json({ updated: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to update cart item" });
  }
});

// DELETE /api/cart/:id - remove an item
router.delete("/:id", requireAuth(), async (req, res) => {
  try {
    const user = await getPostgresUser(req);
    if (!user) return res.status(404).json({ error: "User not found" });

    const result = await prisma.cartItem.deleteMany({
      where: { id: req.params.id, userId: user.id },
    });

    if (result.count === 0) {
      return res.status(404).json({ error: "Cart item not found" });
    }

    res.json({ deleted: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to remove cart item" });
  }
});

export default router;