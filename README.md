# Sarkari Spark

Full-stack government exam preparation and Sarkari portal platform built with **Next.js 14 (App Router)**, **Express.js**, and **MongoDB**.

Sarkari Spark combines bilingual mock tests, real-time notifications (Latest Jobs, Sarkari Kam & Services, Declared Results), subscription payments with Razorpay, coupon management, free browser-side student utility tools, and a full admin CMS — styled in a unified **Warm Classic Paper & Forest Emerald** theme with light/dark mode support.

---

## Features

### Exam Preparation & Analytics
- **Mock Tests & PYQs**: Timed tests for SSC, Railway (RRB), Police & Defence, Banking, and State exams with negative marking, syllabus, and parent/child exam grouping.
- **Bilingual Support**: English and Hindi question/solution format.
- **Results & Leaderboard**: Instant scorecards, accuracy breakdowns, roll-number result search, analytics, and leaderboards.
- **Study Materials**: Course-linked PDF notes, PYQs, syllabus documents, ebooks, and videos (up to 50 MB upload).

### Sarkari Portal & Utility Tools
- **Live Notification Board**: Auto-synced 3-column board for **Latest Jobs**, **Sarkari Kam & Services**, and **Latest Results**.
- **Free Client-Side Student Tools (`/tools`)**:
  1. **Photo & Sign Resizer** — 20–50 KB compression with Name & Date overlay
  2. **PDF Size Compressor** — shrink scanned PDFs under 100–200 KB
  3. **PDF to Word (`.doc`) Converter** — extract editable text from PDFs
  4. **Age Calculator** — simple exact age calculation (years, months, days & birthday countdown)
  - *All 4 tools process locally in the browser with no server upload.*

### Subscriptions, Coupons & Auth
- **Razorpay Integration**: Order creation, HMAC-SHA256 signature verification, and webhook support (`singleExam`, `customSelection`, `allExams` × `monthly`, `sixMonths`, `yearly`).
- **Dynamic Pricing & Coupons**: Admin-controlled pricing plans, percentage/fixed discounts, per-plan applicability, usage caps, and validity windows.
- **Single-Device Session Enforcement**: Regular users maintain one active session (`currentSessionId` UUID); logging in on a new device invalidates the previous session.
- **Mandatory Paid Access Gate**: Regular users complete subscription checkout via a short-lived `payment_only` JWT token before unlocking full portal access.

### Admin Dashboard (`/admin`)
- Dashboard metrics, user management, and payment tracking
- Exam categories, exams, tests, bilingual question bank, and bulk JSON/CSV import
- Study materials, latest jobs, government results, and Sarkari Kam management
- Pricing plans, coupons, popular exams carousel, media library (with cropping), testimonials/feedback moderation, About page editor, and site settings

---

## Architecture

```mermaid
flowchart LR
  User["Browser (Light / Dark)"] --> FE["Next.js 14 Frontend (Vercel)"]
  FE -->|"Axios + JWT Bearer"| BE["Express.js API (Render / Railway / VPS)"]
  FE -->|"Client-side tools"| Tools["Photo, PDF & Age Tools (Browser Only)"]
  BE --> DB["MongoDB / Atlas"]
  BE --> RZP["Razorpay Orders & Webhooks"]
  BE --> Uploads["Static /uploads Storage"]
```

---

## Tech Stack

| Layer | Technologies |
|---|---|
| **Frontend** | Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS, Radix UI, Axios, React Query, Zustand, Recharts, `jspdf`, `html2canvas`, `react-easy-crop`, `react-hot-toast`, Lucide Icons |
| **Backend** | Node.js, Express 4, MongoDB + Mongoose 8, JWT, `bcryptjs`, Razorpay SDK, Multer, Helmet, CORS, Express Rate Limit, Express Validator, Morgan |

---

## Design System

Warm editorial study-desk theme across all public, auth, student, tool, and admin pages:

- **Light canvas**: `#FAF8F4` (Warm Paper) | **Card surface**: `#FFFFFF` | **Footer / Secondary**: `#F4F0E8`
- **Primary**: `#065F46` (Forest Emerald) | **Dark emerald**: `#0D2620`
- **Accent**: `#D97706` / `#F59E0B` (Antique Gold)
- **Ink**: `#1C1917` (Charcoal) & `#57534E` (Warm Stone)
- **Dark mode**: `#0E1412` canvas, `#141C19` cards, `#10B981` emerald primary

---

## Project Structure

```text
sarkari-spark/
├── backend/
│   ├── config/          # MongoDB connection (db.js)
│   ├── controllers/     # Route controllers
│   ├── middleware/      # JWT auth, upload (Multer), error handler
│   ├── models/          # 16 Mongoose models (15 exported in index.js + Feedback.js)
│   ├── routes/          # 16 mounted Express route groups
│   ├── scripts/         # createAdmin.js CLI utility
│   ├── utils/           # subscriptionHelper.js
│   ├── .env.example     # Backend environment variable template
│   └── server.js        # Express entry point (default port 5000)
├── frontend/
│   ├── src/
│   │   ├── app/         # Next.js App Router pages (public, auth, dashboard, tools, admin)
│   │   ├── components/  # layout/, common/, exam/, tools/, admin/, media/, ui/
│   │   ├── context/     # AuthContext, ThemeContext
│   │   └── lib/         # api.ts (Axios client), utils.ts
│   ├── next.config.js
│   ├── tailwind.config.js
│   └── vercel.json
├── start.bat            # Windows 1-click launcher (MongoDB + Backend + Frontend)
└── stop.bat             # Windows stop script (terminates node.exe processes)
```

---

## Local Setup

### Prerequisites
- Node.js 18+ (tested with Node 24)
- MongoDB 8+ (local service or MongoDB Atlas)
- Razorpay test/live API keys (for payment flows)

> **Windows PowerShell note:** If script execution policy blocks `npm`, use `npm.cmd` instead.

### 1. Backend Setup

```powershell
cd backend
npm.cmd install
copy .env.example .env
```

Update `backend/.env`:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/sarkari-spark
JWT_SECRET=replace-with-a-strong-random-secret
JWT_EXPIRE=7d
RAZORPAY_KEY_ID=rzp_test_your_key_id
RAZORPAY_KEY_SECRET=your_key_secret
RAZORPAY_WEBHOOK_SECRET=your_webhook_secret
FRONTEND_URL=http://localhost:3000
```

Create or update an admin account securely via environment variables:

```powershell
$env:ADMIN_EMAIL="admin@sarkarispark.com"
$env:ADMIN_PASSWORD="StrongPassword123!"
node scripts/createAdmin.js
```

Start the API server:

```powershell
# Development (auto-reload)
npm.cmd run dev

# Production
npm.cmd start
```

Health check: `http://localhost:5000/health`

### 2. Frontend Setup

```powershell
cd frontend
npm.cmd install
```

Create `frontend/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_test_your_key_id
```

Start the dev server:

```powershell
npm.cmd run dev
```

Open `http://localhost:3000`.

### Windows Quick Start
Double-click `start.bat` to start MongoDB (if installed as a Windows service), backend (`5000`), and frontend (`3000`), and open the browser automatically. Use `stop.bat` to stop running Node processes.

---

## App Routes

| Group | Routes |
|---|---|
| **Public** | `/`, `/exams`, `/exams/[id]`, `/latest-jobs`, `/results`, `/sarkari-kam`, `/tools`, `/about`, `/contact`, `/faq`, `/feedback`, `/terms`, `/privacy-policy`, `/refund-policy`, `/disclaimer` |
| **Auth & Checkout** | `/login`, `/register`, `/payment` |
| **Student** | `/dashboard`, `/account`, `/profile`, `/exams/[id]/attempt`, `/results/[id]` |
| **Admin** | `/admin`, `/admin/categories`, `/admin/exams`, `/admin/exams/create`, `/admin/exams/[id]/edit`, `/admin/exams/[id]/questions`, `/admin/questions`, `/admin/study-materials`, `/admin/popular-exams`, `/admin/latest-jobs`, `/admin/gov-results`, `/admin/sarkari-kam`, `/admin/pricing`, `/admin/results`, `/admin/feedback`, `/admin/media`, `/admin/about`, `/admin/settings` |

---

## API Endpoint Groups

| Base Path | Description |
|---|---|
| `GET /health` | Service health check |
| `/api/auth` | Register, login, profile, avatar upload, password update, logout, account delete |
| `/api/exams` | Exam listings, categories, nested tests, questions, ratings, admin CRUD |
| `/api/questions` | Exam question management, subjects/topics, bulk & JSON/CSV import |
| `/api/results` | Test submission, user results, analytics, leaderboard, roll-number search, admin stats |
| `/api/payments` | Plans, Razorpay order creation, signature verification, webhook, exam access check |
| `/api/coupons` | Public coupons, validation/apply, admin CRUD |
| `/api/exam-categories` | Public/admin exam categories and category-linked courses |
| `/api/courses` | Course CRUD (`/api/courses/admin` used by Study Materials & Categories) |
| `/api/study-materials` | Course study materials, downloads counter, admin uploads |
| `/api/latest-jobs` | Public/admin latest government job listings |
| `/api/gov-results` | Public/admin official government result notices |
| `/api/sarkari-works` | Public/admin Sarkari Kam & citizen service links |
| `/api/feedback` | Approved student testimonials & admin moderation |
| `/api/media` | Media library folders, uploads, metadata, delete |
| `/api/settings` | Hero stats, popular exams, about section, contact info, subscription pricing |
| `/api/admin` | Admin dashboard stats, analytics, user & payment management |

---

## Deployment

### Frontend (Vercel)
1. Import this repository in Vercel and set **Root Directory** to `frontend`.
2. Add environment variables:
   - `NEXT_PUBLIC_API_URL=https://your-backend-domain/api`
   - `NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_live_...` *(or `rzp_test_...` for staging)*
3. Deploy — `main` pushes trigger automatic rebuilds.

### Backend (Render / Railway / VPS)
1. Set **Root Directory** to `backend`, build command `npm install`, start command `npm start`.
2. Configure all variables from `backend/.env.example` (set `FRONTEND_URL` to your exact Vercel/custom domain for CORS).
3. Configure your Razorpay webhook to `POST https://your-backend-domain/api/payments/webhook` with `RAZORPAY_WEBHOOK_SECRET`.

---

## Security Notes
- **No hardcoded credentials**: Razorpay keys and secrets are read strictly from environment variables. If keys were ever committed previously, **rotate them in the Razorpay Dashboard** and update `.env` + Vercel/backend host env vars.
- **Admin provisioning**: The unauthenticated `/api/auth/make-admin` route has been removed. Use `backend/scripts/createAdmin.js` with `ADMIN_EMAIL` and `ADMIN_PASSWORD` env vars.
- **Password reset**: Automated email reset is not configured; `/api/auth/forgot-password` returns `501` and directs users to support (`/contact`).
- **Uploads**: Local disk uploads under `backend/uploads/` are excluded from Git. For ephemeral cloud hosts (e.g., Render free tier), consider moving uploads to persistent storage (S3/Cloudinary/disk mount).
- **Never commit `.env` or `.env.local`**.

---

## License

MIT License.
