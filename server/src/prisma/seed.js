// This is where we'll insert sample products (comics, apparel, collectibles, etc.)
// once the schema is migrated. Left empty for now - next step.

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  // TODO: create categories, then products + variants under each
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
