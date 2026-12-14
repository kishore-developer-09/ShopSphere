# ShopSphere

ShopSphere is a responsive multi-category marketplace portfolio project built with React, Vite, Tailwind CSS v4, Express and MongoDB. Guests can browse, search, save items and build a cart. Sign-in is required to check out and create an order.

## Features

- Responsive storefront, category browsing, search, price filters and sorting
- Product details, related finds, wishlist and persistent guest cart
- JWT registration/login, account profile editing and order history
- Protected delivery checkout and a clearly labelled **mock** payment flow
- UPI, card, net banking and cash-on-delivery method selection
- Admin overview, product CRUD, order status management and customer list
- MongoDB-backed API with server-calculated order totals and password hashing
- 16 realistic sample products seeded into an empty database at API startup

The payment flow is for demonstration only. It never charges money, and card number/CVV fields are only validated in the browser; they are not sent to or stored by the API. Replace the mock endpoint with a provider integration that verifies payment server-side before accepting real payments.

## Requirements

- Node.js 20.19+ (or 22.12+) and npm
- MongoDB running locally or a MongoDB connection string

## Run locally

1. Install packages:

   ```sh
   npm install
   ```

2. Create the backend environment file:

   ```sh
   copy .env.example .env
   ```

   Set `MONGODB_URI` and replace `JWT_SECRET` with a long, random value. Keep `.env` private.

3. Start the API in one terminal:

   ```sh
   npm run server
   ```

   The API listens on `http://localhost:5000`. It seeds sample products only when the products collection is empty.

4. Start the Vite app in another terminal:

   ```sh
   npm run dev
   ```

   The client uses `http://localhost:5000/api` by default. To use another API origin, define `VITE_API_URL` in a frontend `.env` file.

5. To use the admin area, register an account and promote that account to the `admin` role directly in MongoDB. For example, with `mongosh`:

   ```js
   use shopsphere
   db.users.updateOne({ email: "you@example.com" }, { $set: { role: "admin" } })
   ```

   Then sign out and back in; admin access is based on the verified JWT user role, never on a frontend switch.

## Useful commands

```sh
npm run lint
npm run build
npm run server
```

## Project layout

```text
src/
  components/       Shared navigation, footer, product card and route guard
  context/          Cart, wishlist, authentication and toast state
  data/             Local sample catalogue (also used to seed MongoDB)
  pages/            Storefront, catalog, checkout, account and admin screens
  services/         Axios API client
server/
  config/           MongoDB connection
  controllers/      Auth, catalogue, cart, wishlist, orders and admin handlers
  middleware/       JWT role checks and API error handling
  models/           User, product, cart, wishlist and order schemas
  routes/           REST endpoints and request validation
```

## API overview

- `POST /api/auth/register`, `POST /api/auth/login`, `GET/PATCH /api/auth/me`
- `GET /api/products`, `GET /api/products/:id`
- Authenticated `GET/POST/PATCH/DELETE /api/cart`
- Authenticated `GET/POST/DELETE /api/wishlist`
- Authenticated `POST /api/orders`, `GET /api/orders/mine`, `GET /api/orders/:id`
- Authenticated `POST /api/orders/:id/mock-payment`
- Admin-only `/api/admin/overview`, `/api/admin/products`, `/api/admin/orders`, `/api/admin/customers`

All order prices and delivery charges are recalculated from database product records on the server. Card details are intentionally excluded from API payloads and database models.
