import express from "express";
import { requireAuth } from "@clerk/express";
import { getOrCreateUser } from "../utils/getOrCreateUser.js";

const router = express.Router();

router.get("/me", requireAuth(), async (req, res) => {
  const user = await getOrCreateUser(req);
  res.json({ id: user.id, email: user.email, role: user.role });
});

export default router;