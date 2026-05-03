# Ordely

Ordely is a lightweight multi-tenant storefront that helps small sellers turn product interest into clear orders through a simple public store link.

The product flow is intentionally minimal:

```text
Landing → Auth → Onboarding (if tenant missing) → Admin → Store → Order Message
```

## Project Structure

- `index.html`: landing page.
- `auth/index.html`: login and signup page.
- `admin/index.html`: merchant dashboard.
- `store/index.html`: public storefront route shell.
- `src/core`: API client, tenant context, guards, channel engine, and production-only core logic.
- `src/apps/demo`: static demo storefront data used only by `/s/demo`.
- `src/features`: feature services for products, categories, orders, and settings.
- `src/apps`: app entry scripts for landing, auth, admin, and store.
- `src/shared`: shared UI styles, brand assets, constants, and utilities.
- `migrations`: Supabase schema and database setup.
- `scripts`: setup, migration, and build-readiness scripts.

## Environment Variables

Copy `.env.example` to `.env`, then provide:

```env
VITE_SUPABASE_URL="https://your-project-ref.supabase.co"
VITE_SUPABASE_ANON_KEY="your-public-anon-key"
SUPABASE_DB_URL="postgresql://postgres.your-project-ref:your-db-password@aws-0-region.pooler.supabase.com:6543/postgres"
```

- `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are required locally and in deployment.
- `SUPABASE_DB_URL` is required for database setup and schema checks.

## Local Development

```bash
npm install
npm run dev
```

To initialize the database locally:

```bash
npm run setup:db
```

## Build

```bash
npm run build
```

The build runs a Supabase readiness check before generating `dist/`.

## Deployment

Ordely deploys as a static Vite app.

Recommended Vercel settings:

- Framework Preset: `Vite`
- Build Command: `npm run build`
- Output Directory: `dist`

Required deployment variables:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

Only add `SUPABASE_DB_URL` to deployment environments when schema checks or controlled maintenance commands require it.

## Maintenance Rule

The source of truth is `/src`.

The intended architecture is:

```text
UI → feature.service → core/api → Supabase
```

Keep the system minimal: no extra roles, no subscription layer, and no hidden flows unless they directly close an existing product path.
