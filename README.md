# ShopLedger

ShopLedger is a small Node.js and Express app for shop billing, inventory, order history, GST invoices, and customer khata accounts.

## Requirements

- Node.js
- npm

## Run locally

```sh
npm install
cp .env.example .env
```

Set `ADMIN_KEY` in `.env` to a long, unique value before using the admin export endpoint. Start the app with:

```sh
npm start
```

Open [http://localhost:3000](http://localhost:3000). To use another port, set `PORT`, for example `PORT=3003 npm start`.

The app stores its local data in `data/db.json`. That file is intentionally excluded from Git because it can contain customer and transaction information. A fresh checkout starts with an empty store; the database file is written when the app first saves data.

## Main features

- Product catalog, inventory levels, and stock reservations
- Order entry, search, date filtering, and cancellation
- Printable GST invoices
- Customer khata balances and settlement recording
- Dashboard, GST reconciliation, and inventory audit views
- Coupon and pricing preview support

## Project layout

- `server.js` — Express app setup
- `routes/` — API endpoints
- `lib/` — order, inventory, pricing, tax, invoice, and persistence logic
- `public/` — browser interface
- `data/` — local JSON store, excluded from version control

## API overview

API routes are mounted under `/api`. They cover products, coupons, orders, customers, reports, pricing preview, and admin export. Printable invoices are served at `/orders/:id/invoice`.

The admin export endpoint requires the `key` query parameter to match `ADMIN_KEY`; it returns HTTP 403 if no admin key is configured.
