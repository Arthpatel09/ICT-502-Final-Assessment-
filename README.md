# ShopNest — Online Retail Store
**ICT502 Internet and Web Development – Assessment 3 (Scenario 1)**

A fully functional e-commerce website built with **HTML5, CSS3 and vanilla JavaScript**.
All data is persisted client-side using the browser's `localStorage` API, which acts as the
"database" — meaning **no server, no backend, no installation required**. Just open
`index.html` in any modern browser.

---

## 🚀 Features

### Customer Side
- Home page with category navigation and featured products
- Product listing with filters: category, search, price range, and sort
- Detailed product page with stock indicator and live total calculator
- Persistent shopping cart (survives page reloads via `localStorage`)
- User registration & login with **SHA-256 password hashing**
- Multi-step checkout with shipping & payment method selection
- Order confirmation with unique order reference (e.g. `SN-A3B7F2E1`)
- "My Account" page with full order history & status badges
- Fully responsive design (mobile, tablet, desktop)

### Admin Side
- Dashboard with KPIs (revenue, orders, customers, products)
- Recent orders feed and low-stock alerts
- Full product CRUD (Create, Read, Update, Soft-delete)
- Order management with one-click status changes
- User list showing each customer's order count & lifetime spend

### Security & Best Practices
- **SHA-256 password hashing** via Web Crypto API (`crypto.subtle.digest`)
- **Random per-user salt** — same password produces different hashes
- **XSS prevention** — all dynamic content rendered through an `escapeHtml()` helper
- **Input validation** — every form runs through a centralised validator
- **Stock-check before checkout** — orders refuse to complete if stock is insufficient
- **Role-based access control** — admin pages redirect non-admin users

---

## 📋 Requirements

- Any modern web browser (Chrome, Firefox, Edge, Safari)
- **No server, no database, no installation**

---

## ⚙️ How to run

### Option 1: Open directly
1. Unzip the project.
2. Double-click `index.html`.
3. You're done.

### Option 2: Local web server (recommended for development)
Some browsers restrict certain APIs when opening `file://` URLs. To use a tiny local
server instead:

```bash
# If you have Python installed
cd shopnest
python -m http.server 8000

# Then visit http://localhost:8000
```

Or use VS Code's "Live Server" extension.

### Option 3: Host online (for assessment URL)
The site is **100% static**, so you can host it for free on:
- GitHub Pages
- Netlify (drag-and-drop)
- Cloudflare Pages
- Vercel

Just upload all files, and the live URL goes into your report.

---

## 🔐 Demo Accounts

These accounts are created automatically the first time you open the site:

| Role     | Email                 | Password       |
|----------|----------------------|----------------|
| Admin    | admin@shopnest.local | Admin@1234     |
| Customer | jane@example.com     | Customer@1234  |

---

## 📁 Project Structure
```
shopnest/
├── index.html                Home page (categories + featured products)
├── products.html             Product listing with filters
├── product.html              Single product detail + add to cart
├── cart.html                 Shopping cart
├── checkout.html             Checkout (transactional stock check)
├── order-confirmation.html   Order summary
├── account.html              Customer profile + order history
├── login.html                Login form
├── register.html             Registration form
├── logout.html               Clears the session and redirects
├── admin/
│   ├── index.html            Admin dashboard
│   ├── products.html         Product CRUD list
│   ├── add-product.html      Add product form
│   ├── edit-product.html     Edit product form
│   ├── orders.html           Order management
│   └── users.html            User list with insights
├── assets/
│   ├── css/style.css         Single responsive stylesheet
│   └── js/
│       ├── db.js             localStorage data layer + seed data
│       └── app.js            Shared UI helpers, validation, auth
└── README.md
```

---

## 🧪 How to test (suggested flow)

1. Open `index.html` — browse categories and featured products.
2. Click a product → choose a quantity → "Add to Cart".
3. Cart icon in the header shows the live count.
4. Click "Cart" → adjust quantities → "Proceed to Checkout".
5. Register a new account, or log in as `jane@example.com`.
6. Place an order → see the confirmation page with a unique reference.
7. Go to "My Account" → see your order with status badge.
8. Log out → log in as `admin@shopnest.local`.
9. Visit the admin dashboard — your order is in the "Recent Orders" feed.
10. Edit a product, mark an order as shipped, etc.

---

## 💡 Notes on data persistence

All data lives in the browser's `localStorage` under these keys:
- `shopnest_users` — registered users (with hashed passwords)
- `shopnest_products` — product catalogue
- `shopnest_categories` — categories
- `shopnest_orders` — placed orders
- `shopnest_cart` — current cart contents
- `shopnest_session` — currently logged-in user
- `shopnest_seeded_v1` — flag to prevent re-seeding

To **reset everything** to factory state, open your browser's developer console (F12)
on any ShopNest page and run:
```javascript
DB.resetAll();  // then reload the page
```

---

## 📝 Notes for assessment

- A 1,800-2,000-word Word report and a 12-slide PowerPoint accompany this submission.
- The application demonstrates **HTML5** (semantic markup), **CSS3** (variables,
  Flexbox, Grid, media queries), and **JavaScript** (DOM, async/await, Web Crypto API,
  `localStorage`).
- All forms are validated, all output is escaped, and all passwords are hashed.

— ICT502 Group Submission
