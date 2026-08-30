import express from "express";
import Razorpay from "razorpay";
import crypto from "crypto";
import { requireAuth } from "@clerk/express";
import { PrismaClient } from "@prisma/client";
import { getOrCreateUser } from "../utils/getOrCreateUser.js";

const router = express.Router();
const prisma = new PrismaClient();
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

router.post("/checkout", requireAuth(), async (req, res) => {
  try {
    const user = await getOrCreateUser(req);
    const cartItems = await prisma.cartItem.findMany({
      where: { userId: user.id },
      include: { product: true },
    });
    if (cartItems.length === 0) return res.status(400).json({ error: "Cart is empty" });
    const subtotal = cartItems.reduce((sum, i) => sum + i.product.price * i.quantity, 0);
    const shipping = 50;
    const total = subtotal + shipping;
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

router.post("/verify", requireAuth(), async (req, res) => {
  try {
    const user = await getOrCreateUser(req);
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, address } = req.body;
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
    await prisma.cartItem.deleteMany({ where: { userId: user.id } });
    res.status(201).json(order);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to verify payment" });
  }
});

router.get("/", requireAuth(), async (req, res) => {
  const user = await getOrCreateUser(req);
  const orders = await prisma.order.findMany({
    where: { userId: user.id },
    include: { items: true },
    orderBy: { createdAt: "desc" },
  });
  res.json(orders);
});

export default router;