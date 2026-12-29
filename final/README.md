# Lab Final - Native Union

- **Name:** Fazal Abbas
- **Roll number:** FA24-BCS-127
- **Personal numbers:** N = 27, P = 10, Q = 5, T = 2700

## How to run
1. Start MongoDB.
2. Copy `.env.example` to `.env` and set `MONGO_URI`, `SESSION_SECRET` (and `PORT`, optional).
3. `npm install`
4. `npm run seed`
5. `npm start`, then open http://localhost:3000

## Routes
| Route | Purpose |
|---|---|
| `GET /` | Home page with products from MongoDB |
| `GET /products/:id` | Product page (styled 404 if invalid or missing) |
| `GET /cart` | Cart page with totals and shipping |
| `POST /cart/add/:id` | Add a product to the cart |
| `POST /cart/update/:id` | Change a quantity (0 or less removes) |
| `POST /cart/remove/:id` | Remove one item |
| `POST /cart/clear` | Empty the cart |

## Files added or changed (from the baseline copy)
- `app.js`, `config.js`, `seed.js`
- `package.json`, `package-lock.json`, `.env.example`, `.gitignore`
- `models/Product.js`
- `routes/index.js`, `routes/cart.js`
- `middleware/requestLogger.js`, `middleware/viewLocals.js`
- `views/index.ejs` (from `index.html`), `views/product.ejs`, `views/cart.ejs`, `views/404.ejs`, `views/500.ejs`
- `views/partials/header.ejs`, `views/partials/footer.ejs`
- `public/css/style.css`; CSS, JS and images moved into `public/`

## AI tools used
Claude
