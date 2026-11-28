# ChocoHug Bar

> A little cup of happiness, made just for you.
>
> Systeme de commande de chocolat chaud.

ChocoHug Bar is a full-stack hot chocolate ordering application: a React storefront, a Node/Express REST API with trusted pricing, and persistent JSON order storage. It is the application used for a university DevOps project.

## Features

- Four signature hot chocolates with original SVG illustrations.
- Product customization: size, multiple toppings, extra chocolate, quantity, personal notes.
- Live price breakdown in the browser; final prices always recalculated by the backend.
- Functional cart persisted in `localStorage`, with separate lines for different customizations.
- Checkout with validation, unique order numbers and persistent order storage.
- Order confirmation and order history scoped to a browser-generated customer identifier.
- Order cancellation restricted by backend business rules (Pending only).
- Controlled development utility to move an order to Preparing/Completed/Cancelled.
- Responsive, accessible boutique design with original illustrations and reduced-motion support.
- Jest/Supertest API tests and ESLint.

No emojis are used anywhere in the application. All icons are small inline SVGs; no icon library is required.

## Illustration system

All brand artwork in `frontend/public/images/` is original, hand-authored flat-vector SVG. The collection follows one art direction: cozy and playful, with clean geometry, a 4px primary outline, 2px hand-drawn detail lines, and a burgundy, chocolate, cream and caramel palette.

- `classic-hug.svg`: hot chocolate mug with four vanilla marshmallows, cream highlights and caramel rim details.
- `chocolate-bar.svg`: segmented bar partially emerging from a cream wrapper with gold detailing and polka dots.
- `dessert-glass.svg`: layered dessert glass with a vanilla base, chocolate topping and three raspberry clusters.
- `dark-hug.svg`, `white-hug.svg`, `strawberry-hug.svg`: flavor variants built on the same mug geometry and outline system.
- `empty-hug.svg`: the same mug language used for empty states.

The illustrations have transparent backgrounds so they sit naturally on both the dark hero and the cream product cards.

## Technology stack

| Layer | Technology |
| --- | --- |
| Frontend | React 18, Vite 6, React Router 6, Bootstrap 5 (customized), custom CSS, inline SVG icons |
| Backend | Node.js 20+, Express 4, CORS, built-in `fs` for JSON persistence |
| Testing | Jest 29, Supertest 7 |
| Quality | ESLint 8 |

## Project structure

```
.
├── backend/
│   ├── src/                    # Express API (controllers, routes, services, repositories...)
│   └── tests/                  # 25 Jest/Supertest tests
├── frontend/
│   ├── public/images/          # original SVG illustrations
│   └── src/                    # React application (components, context, pages, services, styles, utils)
├── package.json                # npm workspaces (backend + frontend) and root scripts
├── package-lock.json
└── .env.example
```

## Installation

Requirements: Node.js 20 or newer, npm, Git.

```bash
git clone <your-repository-url> ChocoHug-Bar
cd ChocoHug-Bar
npm install
```

To use custom environment values, copy `.env.example` and adjust it. Frontend development needs no extra configuration: Vite proxies `/api` to `http://localhost:5000` by default.

## Running locally

Terminal 1:

```bash
npm run dev:backend
```

Terminal 2:

```bash
npm run dev:frontend
```

Or start both at once:

```bash
npm run dev
```

Frontend: http://localhost:5173
API: http://localhost:5000/api

Production-style local run:

```bash
npm run build
npm run start:backend
# serve frontend/dist with any static server that falls back to index.html
```

### Environment variables

| Variable | Default | Purpose |
| --- | --- | --- |
| `PORT` | `5000` | Backend port |
| `NODE_ENV` | `development` | Runtime mode; `production` disables the status utility |
| `CORS_ORIGIN` | `http://localhost:5173` | Allowed browser origin(s), comma separated |
| `ORDERS_FILE` | `backend/src/data/orders.json` | Persistent order file path |
| `ADMIN_TOKEN` | `chocohug-local-dev-token` | Token for the development status utility and admin deletion |
| `VITE_API_BASE_URL` | `/api` | Frontend API base URL |
| `VITE_PROXY_TARGET` | `http://localhost:5000` | Vite dev proxy target |

## REST API

Base URL: `http://localhost:5000/api`

All responses use `{ "success": true, "data": ... }` or `{ "success": false, "message": "..." }`.

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/health` | Service health check |
| GET | `/api/menu` | Available products |
| GET | `/api/menu/:id` | One product |
| GET | `/api/toppings` | Available toppings |
| POST | `/api/orders` | Create an order |
| GET | `/api/orders?customerId=:customerId` | Orders for one customer |
| GET | `/api/orders/:id?customerId=:customerId` | One owned order |
| PUT | `/api/orders/:id` | Replace an eligible Pending order |
| PATCH | `/api/orders/:id/cancel` | Cancel a Pending order |
| PATCH | `/api/orders/:id/status` | Development-only status utility (requires `x-admin-token`) |
| DELETE | `/api/orders/:id` | Administrative deletion (requires `x-admin-token`) |

Example order request:

```json
{
  "customerId": "cust_example",
  "customer": { "fullName": "Example Customer", "phone": "" },
  "notes": "Less sugar, please",
  "items": [
    {
      "productId": "classic-hug",
      "size": "Large",
      "toppings": ["oreo", "marshmallows"],
      "extraChocolate": true,
      "quantity": 2,
      "notes": ""
    }
  ]
}
```

The backend never trusts `unitPrice`, `lineTotal` or `total` sent by a client. It looks up product and topping prices in its own catalog, performs arithmetic in integer millimes and returns dinars. Expected total for the example: 34 DT.

Status codes: 200 success, 201 created, 400 invalid input, 403 admin action forbidden, 404 not found or not owned, 409 business-rule conflict, 500 unexpected error.

### Cancellation rules

- Pending: changed to Cancelled.
- Preparing: 409, "This order is already being prepared and cannot be cancelled."
- Completed: 409, "This order has already been completed."
- Cancelled: 409, "This order has already been cancelled."
- Unknown order or another customer's order: 404, with no information leak.

Development utility example (disabled when `NODE_ENV=production`):

```bash
curl -X PATCH http://localhost:5000/api/orders/ORDER_ID/status \
  -H "Content-Type: application/json" \
  -H "x-admin-token: chocohug-local-dev-token" \
  -d '{"status":"Preparing"}'
```

## Testing

```bash
npm run lint            # ESLint for backend and frontend
npm test                # 25 Jest/Supertest API tests
npm run test:coverage   # coverage report in backend/coverage
npm run build           # production frontend build
npm run verify          # lint + tests + build
```

Automated tests write to a temporary file under the operating system temp directory; they never touch development orders.



## Example customer journey

1. Home: read the brand story, choose **Order Now**.
2. Menu: pick a signature hot chocolate and select **Customize**.
3. Product page: choose size, toppings, extra chocolate, quantity and a note; watch the live total.
4. **Add to Cart**: the drink is saved to the cart with all of its customizations.
5. Cart: adjust quantities or remove lines; refresh the page to see that the cart persists.
6. Checkout: enter a name and confirm; the cart is cleared only after the API accepts the order.
7. Confirmation: read the real backend order number, details, total and status.
8. My Orders: expand details, or cancel a Pending order after confirmation.


## Limitations

- Authentication is intentionally excluded. Orders are associated with a browser-generated identifier; clearing site data creates a new identity.
- JSON file storage is appropriate for this prototype, not for concurrent production traffic. The repository serializes writes and uses atomic file replacement, but a real database would be the next step.
- Order status changes are a controlled development utility, not a customer-facing feature.
- No delivery fees, taxes, payment gateway or fulfilment workflow are included.
