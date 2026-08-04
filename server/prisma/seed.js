import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const categories = [
  { name: "Comics", slug: "comics" },
  { name: "Apparel", slug: "apparel" },
  { name: "Collectibles", slug: "collectibles" },
  { name: "Gadgets & Accessories", slug: "gadgets-accessories" },
  { name: "Kids", slug: "kids" },
];

const products = [
  {
    name: "Amazing Fantasy Reprint #1",
    slug: "amazing-fantasy-reprint-1",
    description: "A tribute reprint of the classic issue that started it all.",
    price: 399,
    universe: "Peter Parker",
    categorySlug: "comics",
    variants: [{ size: "Standard", stock: 40 }],
  },
  {
    name: "Spider-Verse Vol. 1",
    slug: "spider-verse-vol-1",
    description: "Collected edition following multiple Spider-heroes across universes.",
    price: 599,
    universe: "Multiverse",
    categorySlug: "comics",
    variants: [{ size: "Standard", stock: 25 }],
  },
  {
    name: "Web-Slinger Hoodie",
    slug: "web-slinger-hoodie",
    description: "Heavyweight cotton hoodie with a minimal web-line print.",
    price: 1499,
    universe: "Peter Parker",
    categorySlug: "apparel",
    variants: [
      { size: "S", stock: 15 },
      { size: "M", stock: 20 },
      { size: "L", stock: 20 },
      { size: "XL", stock: 10 },
    ],
  },
  {
    name: "Miles Morales Mask Tee",
    slug: "miles-morales-mask-tee",
    description: "Graphic tee featuring a bold, stylized mask print.",
    price: 799,
    universe: "Miles Morales",
    categorySlug: "apparel",
    variants: [
      { size: "S", stock: 18 },
      { size: "M", stock: 22 },
      { size: "L", stock: 18 },
      { size: "XL", stock: 8 },
    ],
  },
  {
    name: "Peter Parker Action Figure",
    slug: "peter-parker-action-figure",
    description: "6-inch articulated figure with swappable hands.",
    price: 1899,
    universe: "Peter Parker",
    categorySlug: "collectibles",
    variants: [{ size: "Standard", stock: 12 }],
  },
  {
    name: "Gwen Stacy Mini Statue",
    slug: "gwen-stacy-mini-statue",
    description: "Hand-painted resin statue, limited detail edition.",
    price: 2999,
    universe: "Gwen Stacy",
    categorySlug: "collectibles",
    variants: [{ size: "Standard", stock: 8 }],
  },
  {
    name: "Web-Shooter Keychain",
    slug: "web-shooter-keychain",
    description: "Metal keychain shaped like a classic web-shooter.",
    price: 249,
    universe: "Peter Parker",
    categorySlug: "gadgets-accessories",
    variants: [{ size: "One Size", stock: 60 }],
  },
  {
    name: "Multiverse Poster Set",
    slug: "multiverse-poster-set",
    description: "Set of 3 prints featuring different universe variants.",
    price: 449,
    universe: "Multiverse",
    categorySlug: "gadgets-accessories",
    variants: [{ size: "One Size", stock: 35 }],
  },
  {
    name: "Junior Spidey Costume",
    slug: "junior-spidey-costume",
    description: "Soft, comfortable costume for younger fans.",
    price: 999,
    universe: "Peter Parker",
    categorySlug: "kids",
    variants: [
      { size: "4-5Y", stock: 10 },
      { size: "6-7Y", stock: 10 },
      { size: "8-9Y", stock: 10 },
    ],
  },
];

async function main() {
  // upsert = "create if it doesn't exist, otherwise update" -
  // makes this script safe to run more than once without duplicating data
  for (const cat of categories) {
    await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {},
      create: cat,
    });
  }
  console.log(`Seeded ${categories.length} categories.`);

  for (const p of products) {
    const category = await prisma.category.findUnique({
      where: { slug: p.categorySlug },
    });

    const product = await prisma.product.upsert({
      where: { slug: p.slug },
      update: {},
      create: {
        name: p.name,
        slug: p.slug,
        description: p.description,
        price: p.price,
        universe: p.universe,
        categoryId: category.id,
      },
    });

    for (const v of p.variants) {
      await prisma.productVariant.upsert({
        where: {
          productId_size: { productId: product.id, size: v.size },
        },
        update: { stock: v.stock },
        create: { productId: product.id, size: v.size, stock: v.stock },
      });
    }
  }
  console.log(`Seeded ${products.length} products with variants.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });