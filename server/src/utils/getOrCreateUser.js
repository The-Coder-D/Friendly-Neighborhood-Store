import { clerkClient, getAuth } from "@clerk/express";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function getOrCreateUser(req) {
  const { userId: clerkId } = getAuth(req);

  let user = await prisma.user.findUnique({ where: { clerkId } });

  if (!user) {
    // Fallback for when the signup webhook never fired (ngrok was down,
    // URL was stale, etc). We ask Clerk directly for this account's details
    // and create the row now, instead of leaving every route broken forever.
    const clerkUser = await clerkClient.users.getUser(clerkId);
    user = await prisma.user.create({
      data: {
        clerkId,
        email: clerkUser.emailAddresses[0]?.emailAddress ?? "",
        name: [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(" ") || null,
      },
    });
    console.log("Lazily created missing User row for Clerk ID:", clerkId);
  }

  return user;
}