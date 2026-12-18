# Frontend

The frontend uses Next.js with the App Router, TypeScript, Tailwind CSS, shadcn/ui, and Framer Motion.

## Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the app.

Copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_API_URL` to the backend origin. Next.js proxies `/api/auth/*` to that backend so authentication cookies remain first-party. Set the backend's `BETTER_AUTH_URL` and `CLIENT_URLS` to the frontend origin; Google OAuth's redirect URI must be `<frontend-origin>/api/auth/callback/google`. The `/login` page supports email/password and Google sign-in; after login it honors a safe `callbackUrl` query parameter or routes by role. Google OAuth credentials must be configured on the backend. The Better Auth client, including the Infra `dashClient()` plugin, is configured in `src/lib/auth-client.ts`. `src/lib/auth-token.ts` gets a short-lived JWT from BetterAuth after sign-in and attaches it as a Bearer token to protected Express API requests.

The homepage loads its latest in-stock open harvest cards from the backend's `GET /api/batches/featured` endpoint and uses Framer Motion for hero, card, and section reveals. It also includes the four-step ordering guide and farmer-benefit section. Public route transitions use the shared `src/app/loading.tsx` skeleton, with a separate dashboard skeleton at `src/app/dashboard/loading.tsx`.

The `/batches` page lists open batches from `GET /api/batches` nine at a time, including sold-out batches with a disabled action. Search, category and district filters, sorting, and page number are stored in the URL and applied by the backend; changing a filter or sort returns to page one. The page loads category and district choices from `GET /api/batches/filters`. The homepage uses the featured endpoint for up to six in-stock open batches.

The `/assistant` page is linked from the public navbar and gives signed-in buyers a Gemini-powered Harvest Assistant. The backend supplies current open batch data and keeps `GEMINI_API_KEY` server-side; configure it in `Backend/.env` to enable responses. Verified operators can also draft batch descriptions with Gemini in the batch form; generated text is editable and should be checked before saving.

Batch cards link to `/batches/[id]`, which shows the harvest and operator details and uses Next.js `notFound()` when the backend returns 404.

Signed-in buyer accounts can open the pre-order form on a harvest details page and choose SSLCommerz or Stripe test checkout. Orders are submitted through the same-origin `/api/orders` proxy. Stripe uses test-mode keys only and returns through a backend session-verification route; its signed webhook also confirms payment before stock is decremented. Stripe is not available for Bangladesh-based merchant accounts, so its test integration requires a supported-country Stripe account. Successful payments show the buyer's confirmed order details and link to My Orders. If a valid payment arrives after the batch sells out, the success result page explains that the order was cancelled and a refund is pending.

In development, the login page offers one-click demo buyer and operator accounts. Each account is created through the normal sign-up endpoint on first use and then signed in; the demo buttons are not rendered in production. The local-only backend seed script adds a second verified operator account for dashboard testing.

The root `src/app/not-found.tsx` provides the custom farm-themed 404 page. Sonner toasts report authentication, dashboard API, batch and crop changes, and payment outcomes; data tables retain inline errors and friendly empty states. Public navigation and dashboards include persistent Bangla/English and light/dark controls.

The role-aware dashboard lives under `/dashboard`: buyers can review overview totals, filter their orders, see payment history, download PDF invoices for paid orders, and submit one rating/review after delivery. Operators can review batch and sales totals, manage their batches and orders, and create batches after verification. Admins can view marketplace analytics, manage crops and users, review all batches, and inspect transactions. Every signed-in role can update profile details at `/dashboard/profile`; email and role are read-only. Operator revenue and sold-kilogram totals use valid payment records. Batch cards show the farm's average rating from delivered orders.

## Checks

```bash
npm run lint
npm run build
```

Add shadcn/ui components with `npx shadcn add <component>`. Application routes live in `src/app`, and reusable UI components live in `src/components/ui`.

## Navbar authentication

The shared navbar is in `src/components/navbar.tsx`. `PublicHeader` reads the current Better Auth session and provides the signed-in user's name, role, and avatar when available. Buyer, Operator, and Admin accounts link to `/dashboard/user`, `/dashboard/operator`, and `/dashboard/admin`, respectively.

The shared footer is in `src/components/footer.tsx`. Its contact details and social profile URLs are sample values and should be replaced with KrishiHaat's verified contact information before deployment.
