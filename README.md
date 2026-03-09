# Inventory Dashboard

A full-stack inventory management dashboard for monitoring product stock levels. Built with Next.js and FastAPI.

## Features

- **Real-time Monitoring** — View all products with color-coded status badges (In Stock, Low, Critical, Out of Stock)
- **Summary Statistics** — At-a-glance cards showing total products and counts per status category
- **Search, Filter & Sort** — Find products by name, filter by status, sort by deficit/name/stock levels
- **CRUD Operations** — Add new products and delete existing ones directly from the dashboard
- **Auto-Refresh** — Dashboard polls for updates every 30 seconds with a manual refresh button
- **Responsive Design** — Adapts from 1 to 3 column grid across mobile, tablet, and desktop
- **Dark Mode** — Full dark theme UI built with Tailwind CSS
- **Skeleton Loading** — Animated placeholders during data fetches
- **Persistent Storage** — Data persists across refreshes (SQLite locally, Vercel Postgres in production)

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 16, React 19, TypeScript, Tailwind CSS 4 |
| Backend (local) | FastAPI, SQLAlchemy, SQLite |
| Backend (production) | Next.js API Routes, @vercel/postgres |
| Deployment | Vercel |

## Project Structure

```
Stock_Dashboard/
├── backend/                 # FastAPI backend (local development)
│   ├── main.py              # App entry, routes, CORS, seed data
│   ├── models.py            # SQLAlchemy Product model
│   ├── schemas.py           # Pydantic request/response schemas
│   ├── crud.py              # Database operations
│   ├── database.py          # SQLite engine and session
│   └── requirements.txt     # Python dependencies
├── frontend/                # Next.js frontend
│   ├── app/
│   │   ├── api/             # Next.js API routes (production)
│   │   │   └── products/
│   │   ├── lib/db.ts        # Vercel Postgres helper
│   │   ├── product.ts       # Product type, status helpers
│   │   ├── Dashboard.tsx    # Main client component
│   │   ├── ProductCard.tsx  # Product card with delete
│   │   ├── AddProductCard.tsx # Inline add product form
│   │   ├── StockBadge.tsx   # Color-coded status pill
│   │   ├── SummaryCards.tsx  # Summary stat cards
│   │   ├── FilterBar.tsx    # Search, filter, sort controls
│   │   ├── ProductCardSkeleton.tsx
│   │   ├── page.tsx         # Root page
│   │   ├── layout.tsx       # Root layout, metadata, fonts
│   │   └── globals.css      # Tailwind imports
│   ├── package.json
│   └── tsconfig.json
└── README.md
```

## Getting Started

### Prerequisites

- Node.js 20+
- Python 3.10+

### Local Development

**1. Start the backend:**

```bash
cd backend
python -m venv venv
source venv/bin/activate    # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload
```

Backend runs at `http://localhost:8000`. API docs at `http://localhost:8000/docs`.

**2. Start the frontend:**

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at `http://localhost:3000`. It connects to the FastAPI backend via the `NEXT_PUBLIC_API_URL` env var in `.env.local`.

## Deploy to Vercel

1. Push to GitHub
2. Import the repo in [Vercel](https://vercel.com/new)
3. Set **Root Directory** to `frontend`
4. Go to **Storage** tab and create a **Postgres** database
5. Link the database to the project (env vars are auto-populated)
6. Deploy

The app auto-creates the products table and seeds sample data on first request. No `NEXT_PUBLIC_API_URL` is needed in production — it defaults to the built-in `/api` routes.

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/products` | List all products |
| POST | `/products` | Create a product |
| DELETE | `/products/{id}` | Delete a product |
| GET | `/products/low-stock` | List low-stock products (local only) |

### Create Product

```json
POST /products
{
  "name": "Widget C",
  "current_stock": 5,
  "safety_stock": 20
}
```

## Stock Status Logic

| Status | Condition | Color |
|--------|-----------|-------|
| In Stock | `current_stock >= safety_stock` | Green |
| Low | `current_stock < safety_stock` | Yellow |
| Critical | `current_stock <= 50% of safety_stock` | Orange |
| Out of Stock | `current_stock == 0` | Red |
