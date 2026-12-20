# 🛒 Online Shop REST API + React Storefront

A production-ready RESTful API for an e-commerce platform built with **Spring Boot**, featuring JWT authentication, role-based access control, cart management, order processing, and **Midtrans** payment gateway integration. The repo also includes a React + TypeScript storefront and admin dashboard in [`frontend/`](frontend/).

## Quick start

Requires Docker and Docker Compose. Create a `.env` file with your JWT secret and Midtrans sandbox keys, then start the app:

```bash
cp .env.example .env
# Set JWT_SECRET, MIDTRANS_SERVER_KEY, and MIDTRANS_CLIENT_KEY in .env
docker-compose up --build
```

The API is available at `http://localhost:8080`. For local setup and configuration details, see [Getting Started](#-getting-started).

Run the frontend separately against that API:
```bash
cd frontend
npm install
npm run dev
```
The Vite dev server is available at `http://localhost:5173` and proxies `/api` to `http://localhost:8080`.

---

## 📌 Table of Contents

- [Features](#-features)
- [Live Demo](#live-demo)
- [Screenshots](#screenshots)
- [Tech Stack](#-tech-stack)
- [Architecture](#-architecture)
- [Getting Started](#-getting-started)
  - [Prerequisites](#prerequisites)
  - [Run with Docker](#run-with-docker-recommended)
  - [Run Locally](#run-locally)
  - [Run the Frontend](#run-the-frontend)
- [Environment Variables](#-environment-variables)
- [Frontend (React + TypeScript)](#frontend-react--typescript)
- [Production Docker Compose](#production-docker-compose)
- [Demo Data](#demo-data)
- [API Documentation](#-api-documentation)
  - [Auth](#-auth)
  - [Category](#-category)
  - [Product](#-product)
  - [Cart](#-cart)
  - [Order](#-order)
  - [Payment](#-payment)
- [End-to-End Testing Flow](#-end-to-end-testing-flow)
- [Default Credentials](#-default-credentials)
- [Database ERD](#-database-erd)
- [Project Structure](#-project-structure)

---

## Live Demo

- **Storefront:** https://shop.fairuzulum.my.id (mirror: https://shop.fairuzulum.dev)
- **Admin dashboard:** `/admin` — owner-only credentials; the default `admin123`
  below is for local development only.
- **Demo customer:** `demo@loka.id` / `Demo1234!`
- **Demo admin:** `admin@loka.id` / `Admin1234!` (public; can edit the demo catalog)
- **Payment:** Midtrans Snap sandbox (redirect flow + signed webhook) and an
  in-app simulated payment for portfolio reviewers

---

## ✨ Features

- 🔐 **JWT Authentication** — Access token + Refresh token flow
- 👥 **Role-based Access Control** — `ADMIN` & `CUSTOMER` roles
- 🛒 **Cart Management** — Add, update, remove items with auto quantity merge
- 📦 **Order Processing** — Checkout from cart with automatic stock deduction
- ⚡ **Optimistic Locking** — Prevents overselling on concurrent checkout
- 💳 **Midtrans Snap Integration** — Redirect-based payment with webhook verification
- 🎮 **Demo Payment Simulation** — One-click “simulate payment” flow for reviewers (toggle with `DEMO_PAYMENT_ENABLED`)
- 👑 **Demo Admin Login** — Public admin account for trying the dashboard (toggle with `DEMO_ADMIN_ENABLED`; keep your real admin private)
- 🔒 **Signature Verification** — SHA-512 validation on every Midtrans notification
- 🖥️ **React Storefront** — Catalog, search, category filter, product detail, cart, checkout, orders, and payment redirect
- 🛠️ **Admin Dashboard** — Product and category CRUD from the browser
- 🐳 **Docker Ready** — One-command setup with Docker Compose
- 🧹 **Clean Architecture** — Layered architecture with Uncle Bob principles (Service interface + ServiceImpl separation)
- 📋 **Global Exception Handling** — Consistent error response format across all endpoints

---

## Screenshots

**Storefront**

![Storefront — hero, catalog, and demo call-to-action](docs/screenshots/home.jpg)

**Product detail**

![Product detail](docs/screenshots/product.jpg)

**Login — public demo customer and admin accounts**

![Login with demo accounts](docs/screenshots/login.jpg)

**Order page — demo payment simulation and Midtrans sandbox**

![Order payment options](docs/screenshots/order-payment.jpg)

**Admin dashboard**

![Admin dashboard](docs/screenshots/admin.jpg)

**Mobile storefront**

<img src="docs/screenshots/home-mobile.jpg" alt="Mobile storefront" width="320" />

---

## 🛠 Tech Stack

| Layer | Technology |
|---|---|
| Language | Java 21 |
| Framework | Spring Boot 3.x |
| Security | Spring Security + JWT (jjwt 0.12.6) |
| Database | PostgreSQL 16 |
| ORM | Spring Data JPA / Hibernate |
| Payment | Midtrans Snap API |
| HTTP Client | RestTemplate |
| Build Tool | Maven |
| Containerization | Docker + Docker Compose |
| Utilities | Lombok, Bean Validation |
| Frontend | React 19 + TypeScript + Vite + Tailwind CSS v4 + TanStack Query |
| Frontend Container | Multi-stage Node build → nginx (SPA + `/api` reverse proxy) |

---

## 🏗 Architecture

This project follows **Clean Architecture / Layered Architecture** principles:

```
Controller → Service (interface) → ServiceImpl → Repository → Entity
```

```
com.onlineshop
├── config/           # Spring & Midtrans configuration, Data Seeder
├── controller/       # REST endpoints (thin layer, no business logic)
├── service/          # Service interfaces (contracts)
│   └── impl/         # Business logic implementation
├── repository/       # JPA Repository interfaces
├── model/            # JPA Entities
├── dto/
│   ├── request/      # Incoming request bodies
│   └── response/     # Outgoing response bodies
├── exception/        # Custom exceptions & Global Exception Handler
└── security/         # JWT utilities & filters
```

**Key design decisions:**
- **Service interface + ServiceImpl separation** enables easy mocking for unit tests and loose coupling between layers
- **DTO pattern** prevents exposing internal entity structure and avoids circular JSON serialization
- **Optimistic Locking (`@Version`)** on `Product` entity handles concurrent checkout race conditions
- **`priceAtPurchase`** stored in `OrderItem` to preserve historical pricing regardless of future product price changes
- **`@EntityGraph`** loads cart/order items and their products with the parent query, avoiding N+1 selects when building cart and order responses

---

## 🚀 Getting Started

### Prerequisites

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (for Docker setup)
- OR Java 21 + Maven + PostgreSQL (for local setup)
- [Postman](https://www.postman.com/) or any API client for testing
- Midtrans Sandbox account ([dashboard.sandbox.midtrans.com](https://dashboard.sandbox.midtrans.com))

---

### Run with Docker (Recommended)

This is the easiest way to run the project without installing Java or PostgreSQL locally.

**1. Clone the repository**
```bash
git clone https://github.com/fairuzulum/online-shop.git
cd online-shop
```

**2. Create your `.env` file**
```bash
cp .env.example .env
```

Then fill in your actual values in `.env`:
```env
JWT_SECRET=your-secret-key-min-32-chars
MIDTRANS_SERVER_KEY=SB-Mid-server-xxxxxxxxxxxx
MIDTRANS_CLIENT_KEY=SB-Mid-client-xxxxxxxxxxxx
```

> 💡 Generate a secure JWT secret:
> ```bash
> openssl rand -base64 32
> ```

**3. Run with Docker Compose**
```bash
docker-compose up
```

The app will be available at `http://localhost:8080`.

> **Note:** PostgreSQL inside Docker runs on port `5433` to avoid conflict with any local PostgreSQL instance on `5432`.

**Useful Docker commands:**
```bash
# Run in background
docker-compose up -d

# Stop containers
docker-compose down

# Stop and delete all data (fresh start)
docker-compose down -v

# Rebuild after code changes
docker-compose up --build
```

---

### Run Locally

**1. Create PostgreSQL database**
```sql
CREATE DATABASE online_shop_db;
```

**2. Configure `application.properties`**

Update `src/main/resources/application.properties` with your local database credentials and keys.

**3. Run the app**
```bash
mvn spring-boot:run
```

---

### Run the Frontend

Requires Node.js 22+. While the backend is running on `http://localhost:8080`:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`. Vite proxies `/api` to the backend; set
`VITE_API_PROXY_TARGET` if your API runs elsewhere. Production assets are built
with:

```bash
npm run build
```

---

## ⚙️ Environment Variables

| Variable | Description | Example |
|---|---|---|
| `JWT_SECRET` | Secret key for signing JWT (min 32 chars) | `openssl rand -base64 32` |
| `MIDTRANS_SERVER_KEY` | Midtrans sandbox server key | `SB-Mid-server-xxx` |
| `MIDTRANS_CLIENT_KEY` | Midtrans sandbox client key | `SB-Mid-client-xxx` |
| `APP_PUBLIC_ORIGINS` | Comma-separated frontend origins allowed as Midtrans finish callbacks | `http://localhost:5173` |
| `DEMO_PAYMENT_ENABLED` | Enables the `POST /api/payment/{orderId}/simulate` demo endpoint (never enable on a real store) | `false` |
| `DEMO_ADMIN_ENABLED` | Seeds a public demo admin account (`admin@loka.id` / `Admin1234!`); never enable on a real store | `false` |
| `SPRING_DATASOURCE_URL` | PostgreSQL connection URL (auto-set by Docker) | `jdbc:postgresql://...` |
| `SPRING_DATASOURCE_USERNAME` | PostgreSQL username | `postgres` |
| `SPRING_DATASOURCE_PASSWORD` | PostgreSQL password | `postgres` |
| `POSTGRES_DB` | Database name used by the production Compose stack | `online_shop_db` |
| `POSTGRES_USER` | Database user used by the production Compose stack | `postgres` |
| `POSTGRES_PASSWORD` | Database password (required by `docker-compose.prod.yml`) | `CHANGE_ME` |
| `POSTGRES_DATA_DIR` | Host directory bind-mounted as PostgreSQL data | `./postgres-data` |
| `APP_IMAGE` | Backend image tag used by the production Compose stack | `fairuzulum/online-shop:latest` |
| `WEB_IMAGE` | Frontend image tag used by the production Compose stack | `fairuzulum/online-shop-web:latest` |

---

## Frontend (React + TypeScript)

Source lives in [`frontend/`](frontend/). It uses React 19, TypeScript, Vite,
Tailwind CSS v4, TanStack Query, React Router, and Lucide icons.

Pages:
- **Storefront** — hero + catalog with search and category filter, product
  detail with stock-aware quantity picker, cart, login/register, order history,
  order detail, and a Midtrans payment redirect.
- **Admin dashboard** — product CRUD and category management, gated by the
  `ADMIN` role.
- **Auth** — JWT access token + refresh token handling in the browser; sessions
  are restored from `localStorage`. A public demo account is advertised on the
  login page (`demo@loka.id` / `Demo1234!`) and seeded by the demo script.

The production image is a multi-stage build: Node builds the Vite bundle, then
nginx serves it with `nginx:alpine`. Nginx (`frontend/nginx.conf`) rewrites SPA
routes to `index.html` and reverse-proxies `/api/` to the `app:8080` Compose
service. Because the UI and API share one origin, no CORS configuration is
needed.

On a pending order, the order page offers two payment paths: a one-click
“Simulasikan pembayaran berhasil” demo action (when `DEMO_PAYMENT_ENABLED=true`)
and the real Midtrans sandbox redirect. The demo action marks the order paid
through `POST /api/payment/{orderId}/simulate` so reviewers can finish the
checkout flow without understanding Midtrans’s sandbox simulator.

The login page exposes two public demo accounts so reviewers can try both
roles: a customer (`demo@loka.id`) and a separate admin
(`admin@loka.id`). The main `admin@shop.com` account (seeded on first startup)
stays private. The public admin can change the demo catalog, so keep
`DEMO_ADMIN_ENABLED=false` outside portfolio/demo deployments.

```bash
# build the multi-arch image (CI does this on push to master)
docker buildx build --platform linux/amd64,linux/arm64 \
  -t fairuzulum/online-shop-web:latest ./frontend --push
```

---

## Production Docker Compose

[`docker-compose.prod.yml`](docker-compose.prod.yml) runs three services —
`db`, `app`, and `web` — with **no host ports published**. The frontend is
reached through the external `npm_proxy` Docker network (for example, from
Nginx Proxy Manager). The backend and frontend share that network, so the
frontend nginx can proxy `/api/`.

```bash
cp .env.example .env
# Fill JWT_SECRET, MIDTRANS_SERVER_KEY, MIDTRANS_CLIENT_KEY,
# POSTGRES_PASSWORD, POSTGRES_DATA_DIR, APP_IMAGE, WEB_IMAGE

sudo docker network inspect npm_proxy >/dev/null 2>&1 \
  || sudo docker network create npm_proxy

sudo docker compose -f docker-compose.prod.yml up -d --build
```

PostgreSQL data is persisted at `POSTGRES_DATA_DIR`; choose a path on the
host's persistent storage. `POSTGRES_PASSWORD` must stay the same after the
database has been initialized.

Point your reverse proxy at `http://online-shop-web:80` (or the container IP).
The same public hostname serves both the SPA and the API, including the Midtrans
webhook:

- Payment Notification URL: `https://<shop-host>/api/payment/notification`
- Finish Redirect URL: `https://<shop-host>/orders`

The GitHub Actions workflow builds and pushes both images for
`linux/amd64` and `linux/arm64` on every push to `master`.

---

## Demo Data

[`scripts/seed-demo.mjs`](scripts/seed-demo.mjs) creates four categories, twelve
demo products (Unsplash images), and the public demo customer
(`demo@loka.id` / `Demo1234!`). It is idempotent: existing categories and
products are matched by name and skipped. When `DEMO_ADMIN_ENABLED=true`, the
backend additionally seeds a separate public admin (`admin@loka.id` /
`Admin1234!`) for the dashboard demo.

```bash
API_URL=http://localhost:8080 \
ADMIN_EMAIL=admin@shop.com \
ADMIN_PASSWORD='<current admin password>' \
node scripts/seed-demo.mjs
```

On a Compose host, run it inside the project network:

```bash
sudo docker run --rm --network online-shop_internal \
  -e API_URL=http://app:8080 \
  -e ADMIN_PASSWORD='<current admin password>' \
  -v "$PWD/scripts:/scripts:ro" \
  node:22-alpine node /scripts/seed-demo.mjs
```

---

## 📡 API Documentation

**Base URL:** `http://localhost:8080`

**Response format** (all endpoints):
```json
{
  "success": true,
  "message": "Description here",
  "data": {}
}
```

**Authentication:** All protected endpoints require:
```
Authorization: Bearer <accessToken>
```

---

### 🔐 Auth

#### Register
```
POST /api/auth/register
```
```json
{
  "name": "Budi Santoso",
  "email": "budi@mail.com",
  "password": "Budi123!"
}
```
> New users are always registered as `CUSTOMER`. Role cannot be set via request.
> Passwords must be at least 8 characters and contain lowercase, uppercase, number, and special characters.

**Response:**
```json
{
  "success": true,
  "message": "Registration successful",
  "data": {
    "accessToken": "eyJhbGci...",
    "refreshToken": "eyJhbGci...",
    "email": "budi@mail.com",
    "role": "CUSTOMER"
  }
}
```

---

#### Login
```
POST /api/auth/login
```
```json
{
  "email": "budi@mail.com",
  "password": "Budi123!"
}
```

---

#### Refresh Token
```
POST /api/auth/refresh?refreshToken=<your_refresh_token>
```
> Access token expires in **1 hour**. Use this endpoint to get a new one without re-login.

---

### 🗂 Category

| Method | Endpoint | Auth | Role |
|---|---|---|---|
| GET | `/api/categories` | ❌ Public | - |
| POST | `/api/categories?name=Elektronik` | ✅ Required | ADMIN |
| DELETE | `/api/categories/{id}` | ✅ Required | ADMIN |

---

### 📦 Product

| Method | Endpoint | Auth | Role |
|---|---|---|---|
| GET | `/api/products` | ❌ Public | - |
| GET | `/api/products/{id}` | ❌ Public | - |
| GET | `/api/products/category/{categoryId}` | ❌ Public | - |
| POST | `/api/products` | ✅ Required | ADMIN |
| PUT | `/api/products/{id}` | ✅ Required | ADMIN |
| DELETE | `/api/products/{id}` | ✅ Required | ADMIN |

**Create/Update Product body:**
```json
{
  "name": "Sepatu Sneakers",
  "description": "Sepatu kasual unisex nyaman dipakai sehari-hari",
  "price": 250000,
  "stock": 10,
  "imageUrl": "https://example.com/sepatu.jpg",
  "categoryId": 1
}
```

**Product Response:**
```json
{
  "id": 1,
  "name": "Sepatu Sneakers",
  "description": "Sepatu kasual unisex nyaman dipakai sehari-hari",
  "price": 250000,
  "stock": 10,
  "imageUrl": "https://example.com/sepatu.jpg",
  "categoryName": "Fashion"
}
```

---

### 🛒 Cart

All cart endpoints require authentication (any role).

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/cart` | Get current user's cart |
| POST | `/api/cart/items` | Add item to cart |
| PUT | `/api/cart/items/{cartItemId}?quantity=3` | Update item quantity |
| DELETE | `/api/cart/items/{cartItemId}` | Remove item from cart |

**Add to Cart body:**
```json
{
  "productId": 1,
  "quantity": 2
}
```

> Adding the same product again will **increase quantity**, not create a duplicate item.

**Cart Response:**
```json
{
  "cartId": 1,
  "items": [
    {
      "cartItemId": 1,
      "productId": 1,
      "productName": "Sepatu Sneakers",
      "price": 250000,
      "quantity": 2,
      "subtotal": 500000
    }
  ],
  "totalPrice": 500000
}
```

---

### 📑 Order

All order endpoints require authentication.

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/orders/checkout` | Checkout all items in cart |
| GET | `/api/orders` | Get current user's order history |
| GET | `/api/orders/{id}` | Get specific order detail |

**Checkout** creates a new Order from the current cart, decrements product stock, and clears the cart.

> ⚡ If two users checkout the same product simultaneously and stock runs out, the second request will receive `409 Conflict` (Optimistic Locking).

**Order Response:**
```json
{
  "orderId": 1,
  "status": "PENDING",
  "totalAmount": 500000,
  "createdAt": "2025-01-01T10:00:00",
  "paymentUrl": null,
  "items": [
    {
      "productName": "Sepatu Sneakers",
      "quantity": 2,
      "priceAtPurchase": 250000
    }
  ]
}
```

**Order statuses:** `PENDING` → `PAID` / `FAILED` / `CANCELLED`

---

### 💳 Payment

#### Generate Payment Link
```
POST /api/payment/{orderId}/pay
```
*(Requires authentication)*

Returns a Midtrans Snap `redirect_url`. Open this URL in browser to complete payment using the Midtrans sandbox simulation page.

An optional `returnOrigin` query parameter can be supplied by the storefront
(for example `?returnOrigin=https://shop.example.com`). The backend validates it
against `APP_PUBLIC_ORIGINS` and adds `callbacks.finish` pointing to
`<origin>/orders/<orderId>` for Midtrans payment methods that support custom
finish URLs.

**Response:**
```json
{
  "success": true,
  "message": "Snap transaction created",
  "data": "https://app.sandbox.midtrans.com/snap/v4/redirection/xxxx"
}
```

---

#### Payment Webhook (Midtrans → Server)
```
POST /api/payment/notification
```
> ⚠️ This endpoint is called **automatically by Midtrans servers** after payment. Do NOT call this manually.

Every notification is verified using **SHA-512 signature** before processing to prevent fraudulent requests.

**Payment statuses:** `PENDING` → `SETTLEMENT` / `FAILED` / `EXPIRED`

#### Payment Config
```
GET /api/payment/config
```
Public endpoint used by the storefront to check whether a Midtrans server key is
configured. It returns `{ "enabled": true|false, "provider": "midtrans-sandbox", "demoMode": true|false }`.
When `enabled` is false the order page explains that sandbox payment is not
active instead of showing a failing “Pay” button. `demoMode` controls whether
the in-app payment simulation is offered.

#### Simulate Payment (Demo Only)
```
POST /api/payment/{orderId}/simulate
```
*(Requires authentication; only when `DEMO_PAYMENT_ENABLED=true`)*

Marks a `PENDING` order as `PAID` and records a `SETTLEMENT` payment with method
`demo-simulation`, without calling Midtrans. Intended for portfolio/demo
deployments so non-technical reviewers can complete checkout. The order owner is
checked; non-`PENDING` orders return `409 Conflict`.

---

#### Webhook Setup (Local Development)

Since Midtrans cannot reach `localhost`, use **ngrok** for tunneling:

```bash
ngrok http 8080
```

Then set the notification URL in Midtrans Dashboard:
**Settings → Configuration → Payment Notification URL:**
```
https://your-ngrok-url.ngrok-free.app/api/payment/notification
```

Also set the **Finish Redirect URL** in Midtrans Dashboard:
**Settings → Snap Preferences → System Settings → Finish URL** (or **Settings →
Snap Preference → System Settings** depending on the dashboard version). Use
your storefront orders page, for example `https://shop.example.com/orders`.
Midtrans’s default is `https://example.com`, which is why a payment can appear to
jump to `example.com/?order_id=...` after success. Per-transaction
`callbacks.finish` only applies to some payment methods; the dashboard Finish
URL is the reliable fallback for every method.

You can monitor incoming webhook requests at `http://localhost:4040` (ngrok dashboard).

---

## 🧪 End-to-End Testing Flow

Follow this sequence in Postman for complete flow testing:

```
1.  POST   /api/auth/login              → Login as admin (admin@shop.com / admin123)
2.  POST   /api/categories?name=Fashion → Create a category (admin token)
3.  POST   /api/products                → Create a product with stock: 5 (admin token)
4.  POST   /api/auth/register           → Register as customer
5.  POST   /api/auth/login              → Login as customer → copy accessToken
6.  GET    /api/products                → Browse products (no token needed)
7.  POST   /api/cart/items              → Add product to cart (customer token)
8.  GET    /api/cart                    → Verify cart contents
9.  POST   /api/orders/checkout         → Checkout → copy orderId
10. POST   /api/payment/{orderId}/pay   → Get payment URL → open in browser
11. [Browser] Complete payment simulation on Midtrans Snap page
12. GET    /api/orders/{id}             → Verify order status is now PAID
```

> For portfolio demos, steps 10–11 can be replaced with
> `POST /api/payment/{orderId}/simulate` when `DEMO_PAYMENT_ENABLED=true`.

**Bonus — Test Optimistic Locking:**
1. Create a product with `stock: 1`
2. Register 2 different customer accounts
3. Both add the same product to cart
4. Send `POST /api/orders/checkout` simultaneously from both accounts
5. One should succeed (`200 OK`), the other should get `409 Conflict`

---

## 🔑 Default Credentials

| Role | Email | Password |
|---|---|---|
| ADMIN | admin@shop.com | admin123 |

> Admin account is automatically seeded on first application startup.

> ⚠️ Change this password before exposing the app publicly — `admin123` is
> public in this repository. New registrations are always created with the
> `CUSTOMER` role.

> With `DEMO_ADMIN_ENABLED=true`, a separate public admin
> (`admin@loka.id` / `Admin1234!`) is seeded for the login page demo. The main
> `admin@shop.com` account above should stay private.

---

## 🗃 Database ERD

```mermaid
erDiagram
    USERS ||--o{ PRODUCTS : creates
    USERS ||--|| CARTS : owns
    USERS ||--o{ ORDERS : places
    CARTS ||--o{ CART_ITEMS : contains
    PRODUCTS ||--o{ CART_ITEMS : added_as
    ORDERS ||--o{ ORDER_ITEMS : contains
    PRODUCTS ||--o{ ORDER_ITEMS : purchased_as
    ORDERS ||--o| PAYMENTS : paid_by
    CATEGORIES ||--o{ PRODUCTS : groups

    USERS {
        bigint id PK
        string email UK
        string role
    }
    CATEGORIES {
        bigint id PK
        string name UK
    }
    PRODUCTS {
        bigint id PK
        bigint category_id FK
        bigint created_by FK
        decimal price
        int stock
    }
    CARTS {
        bigint id PK
        bigint user_id FK
    }
    CART_ITEMS {
        bigint id PK
        bigint cart_id FK
        bigint product_id FK
        int quantity
    }
    ORDERS {
        bigint id PK
        bigint user_id FK
        decimal total_amount
        string status
    }
    ORDER_ITEMS {
        bigint id PK
        bigint order_id FK
        bigint product_id FK
        decimal price_at_purchase
        int quantity
    }
    PAYMENTS {
        bigint id PK
        bigint order_id FK
        string status
    }
```

---

## 📁 Project Structure

```
online-shop/
├── frontend/                    # React + TypeScript storefront & admin dashboard
│   ├── src/
│   ├── Dockerfile               # Node build → nginx SPA + /api proxy
│   └── nginx.conf
├── scripts/
│   └── seed-demo.mjs            # Idempotent demo catalog + demo customer
├── docker-compose.yml           # Local dev (publishes API + DB ports)
├── docker-compose.prod.yml      # db + app + web, no host ports
└── src/main/java/com/onlineshop/
├── config/
│   ├── DataSeeder.java         # Auto-seed admin account on startup
│   ├── MidtransConfig.java     # RestTemplate bean
│   └── SecurityConfig.java     # Spring Security + JWT filter chain
├── controller/
│   ├── AuthController.java
│   ├── CartController.java
│   ├── CategoryController.java
│   ├── OrderController.java
│   ├── PaymentController.java
│   └── ProductController.java
├── dto/
│   ├── request/
│   │   ├── AddToCartRequest.java
│   │   ├── LoginRequest.java
│   │   ├── ProductRequest.java
│   │   └── RegisterRequest.java
│   └── response/
│       ├── ApiResponse.java     # Generic wrapper for all responses
│       ├── AuthResponse.java
│       ├── CartResponse.java
│       ├── OrderResponse.java
│       └── ProductResponse.java
├── exception/
│   ├── GlobalExceptionHandler.java
│   ├── InsufficientStockException.java
│   └── ResourceNotFoundException.java
├── model/
│   ├── Cart.java
│   ├── CartItem.java
│   ├── Category.java
│   ├── Order.java               # OrderStatus enum inside
│   ├── OrderItem.java           # Stores priceAtPurchase snapshot
│   ├── Payment.java             # PaymentStatus enum inside
│   ├── Product.java             # @Version for Optimistic Locking
│   └── User.java                # Role enum inside
├── repository/
│   ├── CartItemRepository.java
│   ├── CartRepository.java
│   ├── CategoryRepository.java
│   ├── OrderItemRepository.java
│   ├── OrderRepository.java
│   ├── PaymentRepository.java
│   ├── ProductRepository.java   # findByIdForCheckout with @Lock
│   └── UserRepository.java
├── security/
│   ├── JwtAuthFilter.java       # OncePerRequestFilter for JWT validation
│   ├── JwtUtil.java             # Token generation & validation
│   └── UserDetailsServiceImpl.java
└── service/
    ├── AuthService.java
    ├── CartService.java
    ├── CategoryService.java
    ├── OrderService.java
    ├── PaymentService.java
    ├── ProductService.java
    └── impl/
        ├── AuthServiceImpl.java
        ├── CartServiceImpl.java     # IDOR protection on cart operations
        ├── CategoryServiceImpl.java
        ├── OrderServiceImpl.java    # Optimistic Locking checkout flow
        ├── PaymentServiceImpl.java  # Midtrans Snap + SHA-512 verification
        └── ProductServiceImpl.java
```

---
