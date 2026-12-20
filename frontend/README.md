# Loka Storefront

React + TypeScript storefront and admin dashboard for the Online Shop API.
Built with Vite, Tailwind CSS v4, TanStack Query, React Router, and Lucide.

## Development

Run the backend on `http://localhost:8080`, then:

```bash
npm install
npm run dev
```

The dev server runs on `http://localhost:5173` and proxies `/api` to the
backend. Override the proxy target with `VITE_API_PROXY_TARGET`.

## Checks and build

```bash
npm run lint
npm run build
```

## Container

`Dockerfile` is a multi-stage build: Node builds the Vite bundle and nginx
serves it. `nginx.conf` falls back to `index.html` for SPA routes and proxies
`/api/` to the `app:8080` Compose service.

```bash
docker build -t fairuzulum/online-shop-web:latest .
```

See the repository root README for the full storefront features, demo account,
and production Compose setup.
