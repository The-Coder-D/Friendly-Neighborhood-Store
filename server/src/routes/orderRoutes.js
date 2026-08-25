import express from "express";
import Razorpay from "razorpay";
import crypto from "crypto";
import { requireAuth, getAuth } from "@clerk/express";
import { PrismaClient } from "@prisma/client";

const router = express.Router();
const prisma = new PrismaClient();
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

async function getPostgresUser(req) {
  const { userId: clerkId } = getAuth(req);
  return prisma.user.findUnique({ where: { clerkId } });
}

// STEP 1: create a Razorpay payment intent for the user's current cart total
router.post("/checkout", requireAuth(), async (req, res) => {
  try {
    const user = await getPostgresUser(req);
    const cartItems = await prisma.cartItem.findMany({
      where: { userId: user.id },
      include: { product: true },
    });
    if (cartItems.length === 0) return res.status(400).json({ error: "Cart is empty" });

    const subtotal = cartItems.reduce((sum, i) => sum + i.product.price * i.quantity, 0);
    const shipping = 50;
    const total = subtotal + shipping;

    // Razorpay wants the amount in paise, hence * 100
    const razorpayOrder = await razorpay.orders.create({
      amount: total * 100,
      currency: "INR",
      receipt: `receipt_${Date.now()}`,
    });

    res.json({ razorpayOrderId: razorpayOrder.id, amount: total, subtotal, shipping });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to start checkout" });
  }
});

// STEP 2: verify the payment signature, THEN create the real Order + OrderItems
router.post("/verify", requireAuth(), async (req, res) => {
  try {
    const user = await getPostgresUser(req);
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      address, // { fullName, phone, line1, line2, city, state, pincode }
    } = req.body;

    // Recompute the signature ourselves from the secret key - if it doesn't match
    // what Razorpay sent, this request is either forged or corrupted. Never skip this.
    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    if (expectedSignature !== razorpay_signature) {
      return res.status(400).json({ error: "Payment verification failed" });
    }

    const cartItems = await prisma.cartItem.findMany({
      where: { userId: user.id },
      include: { product: true, variant: true },
    });
    if (cartItems.length === 0) return res.status(400).json({ error: "Cart is empty" });

    const subtotal = cartItems.reduce((sum, i) => sum + i.product.price * i.quantity, 0);
    const shipping = 50;

    const order = await prisma.order.create({
      data: {
        userId: user.id,
        status: "PAID",
        subtotal,
        shipping,
        total: subtotal + shipping,
        fullName: address.fullName,
        phone: address.phone,
        line1: address.line1,
        line2: address.line2 || null,
        city: address.city,
        state: address.state,
        pincode: address.pincode,
        razorpayOrderId: razorpay_order_id,
        razorpayPaymentId: razorpay_payment_id,
        items: {
          create: cartItems.map((item) => ({
            productId: item.productId,
            productName: item.product.name,
            size: item.variant.size,
            quantity: item.quantity,
            unitPrice: item.product.price,
          })),
        },
      },
      include: { items: true },
    });

    // Clear the cart now that it's been converted into a real order
    await prisma.cartItem.deleteMany({ where: { userId: user.id } });

    res.status(201).json(order);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to verify payment" });
  }
});

// GET /api/orders - order history for the logged-in user
router.get("/", requireAuth(), async (req, res) => {
  const user = await getPostgresUser(req);
  const orders = await prisma.order.findMany({
    where: { userId: user.id },
    include: { items: true },
    orderBy: { createdAt: "desc" },
  });
  res.json(orders);
});

export default router;