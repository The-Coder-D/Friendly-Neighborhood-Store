import { getAuth } from "@clerk/express";
import { getOrCreateUser } from "../utils/getOrCreateUser.js";

export async function requireAdmin(req, res, next) {
  const user = await getOrCreateUser(req);

  if (!user || user.role !== "ADMIN") {
    return res.status(403).json({ error: "Admin access required" });
  }

  req.dbUser = user;
  next();
}