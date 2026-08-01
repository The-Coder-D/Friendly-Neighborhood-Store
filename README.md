# Friendly Neighborhood Store

A Spider-Man-inspired e-commerce store, built by hand with PERN (PostgreSQL, Express, React, Node) to learn full-stack fundamentals — auth, database design, cart/checkout logic, and an admin dashboard.

This is a personal fan/learning project, not an official or commercial product.

## Stack

- **Frontend:** React (Vite) + Tailwind CSS + Zustand + React Router
- **Backend:** Node + Express
- **Database:** PostgreSQL via Prisma ORM
- **Auth:** Clerk
- **Payments:** Razorpay (test mode)
- **Images:** Cloudinary
- **AI:** OpenAI/Gemini API (server-side product blurb generator)

## Project structure

```
client/   React frontend (Vite)
server/   Express backend + Prisma schema
```

## Setup (fill in as each piece gets built)

### Server
```
cd server
npm install
cp .env.example .env   # then fill in real values
npx prisma migrate dev --name init
npm run dev
```

### Client
```
cd client
npm install
npm run dev
```

## Build log

- [x] Folder structure
- [ ] Prisma schema
- [ ] Seed sample products
- [ ] Product catalog (frontend, read-only)
- [ ] Clerk auth + user sync
- [ ] Cart + wishlist
- [ ] Checkout + Razorpay
- [ ] Admin dashboard
- [ ] AI product blurb generator
- [ ] Deploy

