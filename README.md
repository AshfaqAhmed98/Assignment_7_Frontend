# Frontend

The frontend uses Next.js with the App Router, TypeScript, Tailwind CSS, shadcn/ui, and Framer Motion.

## Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the app.

## Checks

```bash
npm run lint
npm run build
```

Add shadcn/ui components with `npx shadcn add <component>`. Application routes live in `src/app`, and reusable UI components live in `src/components/ui`.

## Navbar authentication

The shared navbar is in `src/components/navbar.tsx`. The root layout currently passes `user={null}`, so it displays the logged-out actions. When authentication is added, pass a `NavbarUser` and an `onLogout` handler. Role dashboards are mapped to `/dashboard`, `/operator/dashboard`, and `/admin/dashboard` for User, Operator, and Admin, respectively.

The shared footer is in `src/components/footer.tsx`. Its contact details and social profile URLs are sample values and should be replaced with KrishiHaat's verified contact information before deployment.
