<div align="center">

<img src="./public/krishihaat-logo.svg" alt="KrishiHaat" width="88" />

# KrishiHaat

### Farm-to-home harvest pre-orders

Discover upcoming harvests, reserve fresh produce by the kilogram, and connect local growers directly with buyers.

[Live website](https://krishihaat-frontend.vercel.app) ·
[Backend API](https://assignment-7-backend.vercel.app) ·
[Frontend source](https://github.com/AshfaqAhmed98/Assignment_7_Frontend) ·
[Backend source](https://github.com/AshfaqAhmed98/Assignment_7_Backend)

</div>

---

## About

KrishiHaat is a role-based marketplace for upcoming harvests in Bangladesh. Verified farm operators publish crop batches with their location, expected harvest date, available quantity, and price. Buyers can compare listings, pre-order produce, and follow their orders through delivery.

The platform includes separate experiences for buyers, operators, and administrators, with authentication and authorization handled by Better Auth and protected API routes.

## Features

### Public marketplace

- Responsive homepage with seasonal crops and the latest available harvests.
- Searchable batch catalogue with server-side search, crop/district filters, sorting, and pagination.
- Detailed harvest pages with operator information, availability, ratings, and pre-order eligibility.
- About page, responsive navigation, custom loading states, and a farm-themed 404 page.
- English/Bangla language selection and light/dark theme controls.

### Buyer accounts

- Email/password and optional Google sign-in.
- Pre-orders with server-calculated totals and SSLCommerz sandbox or Stripe test checkout.
- Order tracking, payment history, and PDF invoices for eligible paid orders.
- Reviews for delivered orders and a Gemini-powered Harvest Assistant.

### Farm operators

- Operator accounts require administrator verification before creating batches.
- Create, edit, and manage harvest listings and their fulfilment status.
- View orders and delivery details for owned batches.
- Optional Gemini assistance for drafting editable batch descriptions.

### Administration

- Crop management, operator verification, user management, and batch oversight.
- Transaction records and marketplace analytics based on valid payments.
- Role-protected dashboard routes and API endpoints.

## Technology

| Area | Tools |
| --- | --- |
| Frontend | Next.js App Router, React, TypeScript |
| Styling and UI | Tailwind CSS, shadcn/ui, Base UI, Lucide |
| Motion and feedback | Framer Motion, Sonner |
| Authentication | Better Auth, MongoDB adapter, JWT |
| Backend | Node.js, Express, TypeScript |
| Database | MongoDB, Mongoose |
| Payments | SSLCommerz sandbox, Stripe test mode |
| AI | Google Gemini API, called only from the backend |
| Hosting | Vercel |

### npm packages

The repositories use these direct dependencies; the package manifests contain the authoritative version ranges.

- **Frontend runtime:** `@base-ui/react`, `@better-auth/infra`, `better-auth`, `class-variance-authority`, `cn`, `framer-motion`, `lucide-react`, `next`, `react`, `react-dom`, `shadcn`, `sonner`, `tw-animate-css`.
- **Frontend development:** `@tailwindcss/turbopack`, `@types/node`, `@types/react`, `@types/react-dom`, `eslint`, `eslint-config-next`, `tailwindcss`, `typescript`.
- **Backend runtime:** `@better-auth/infra`, `@better-auth/mongo-adapter`, `@fontsource/noto-sans-bengali`, `better-auth`, `cors`, `dotenv`, `express`, `mongodb`, `mongoose`, `pdfkit`, `stripe`, `zod`.
- **Backend development:** `@types/cors`, `@types/express`, `@types/node`, `@types/pdfkit`, `tsx`, `typescript`.

## Application layout

```text
Frontend/
├── src/app/                 # Public routes, dashboard routes, and layouts
├── src/components/          # Marketplace, auth, and dashboard UI
├── src/lib/                 # API clients, auth helpers, and data validation
└── public/                  # Logo and static assets

Backend/
├── src/modules/             # Feature-based API modules
├── src/middleware/          # Token verification and role authorization
├── src/config/              # Database and service configuration
└── src/scripts/             # Guarded local and starter-data seeders
```

The repositories are maintained separately:

- **Frontend:** [Assignment_7_Frontend](https://github.com/AshfaqAhmed98/Assignment_7_Frontend)
- **Backend:** [Assignment_7_Backend](https://github.com/AshfaqAhmed98/Assignment_7_Backend)

## Run locally

You need Node.js, npm, and a MongoDB database. Clone both repositories, then open a separate terminal for each service.

### 1. Start the backend

```powershell
git clone https://github.com/AshfaqAhmed98/Assignment_7_Backend.git
Set-Location Assignment_7_Backend
npm install
Copy-Item .env.example .env
npm run dev
```

Configure the backend variables in `.env` before using the features that need them. At minimum, set a MongoDB connection string, a unique Better Auth secret, the Better Auth Infra API key, and the trusted frontend origin. See the [Backend README](https://github.com/AshfaqAhmed98/Assignment_7_Backend#readme) and `.env.example` for the complete list.

### 2. Start the frontend

```powershell
git clone https://github.com/AshfaqAhmed98/Assignment_7_Frontend.git
Set-Location Assignment_7_Frontend
npm install
Copy-Item .env.example .env.local
npm run dev
```

Set the frontend API origin in `.env.local`:

```dotenv
NEXT_PUBLIC_API_URL=http://localhost:5000
```

Open [http://localhost:3000](http://localhost:3000). The frontend proxies authentication requests to the backend so auth cookies remain first-party.

### Authentication and integrations

- Set `BETTER_AUTH_URL` and `CLIENT_URLS` to the frontend origin. For local development, use `http://localhost:3000`.
- For Google sign-in, configure `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` on the backend, and register `<frontend-origin>/api/auth/callback/google` as the Google OAuth redirect URI.
- Keep `SSLCOMMERZ_IS_LIVE=false` while using sandbox credentials.
- Use Stripe test keys only for test checkout. Stripe merchant availability depends on the account's supported country.
- Set `GEMINI_API_KEY` on the backend only. Never expose it to the browser or commit it to Git.

## Assessment accounts

Use dedicated, non-production test accounts for evaluation. Share account credentials through the assignment's private submission channel; **do not commit passwords or production credentials to this repository**.

| Role | Account |
| --- | --- |
| Administrator | Provide privately for assessment |
| Verified operator | Provide privately for assessment |
| Buyer | Provide privately for assessment |

## Useful commands

### Frontend

```bash
npm run dev
npm run lint
npm run build
npm run start
```

### Backend

```bash
npm run dev
npm run typecheck
npm run build
npm start
```

The backend exposes `GET /api/health` for service and database health. Public batch endpoints include `GET /api/batches`, `GET /api/batches/featured`, `GET /api/batches/filters`, and `GET /api/crops`.

## Security notes

- Environment files (`.env` and `.env.local`) are ignored by Git; keep real secrets in local configuration or the hosting provider's environment settings.
- The Gemini key stays on the server.
- Protected API requests use short-lived bearer tokens and server-side role checks.
- Order totals and stock availability are validated by the backend. Stock is decremented only after validated payment, using an atomic conditional update to prevent overselling.
- The local demo seeder is intended for local development only. Do not use synthetic payment records as real transaction data.

## Deployment

| Service | Production URL |
| --- | --- |
| Frontend | [krishihaat-frontend.vercel.app](https://krishihaat-frontend.vercel.app) |
| Backend | [assignment-7-backend.vercel.app](https://assignment-7-backend.vercel.app) |

Configure production environment variables in the respective Vercel projects. Add the deployed frontend origin to Better Auth's trusted origins and the backend's allowed client origins before testing sign-in and checkout.

## License

This project was created for an educational assignment. Contact the repository owner before reusing project-specific assets or branding.
