# MemEcho

MemEcho is an open source spaced-repetition service for creating and studying shareable flashcard decks. Learners can create their own decks, browse deck from the community and study flashcards.


## Technology stack

| Layer | Tools |
| --- | --- |
| Framework | [Next.js 15](https://nextjs.org/) App Router with React 19 and TypeScript |
| Styling | Tailwind CSS v4, DaisyUI, CSS Modules, Lucide icons |
| Data & scheduling | Prisma ORM targeting PostgreSQL, `ts-fsrs` for spaced repetition intervals |
| Auth & security | Better Auth
| Email & notifications | Nodemailer SMTP transport for transactional messages |

## Project structure

```
src/
  app/                 # App Router routes, API handlers, layouts, and pages
  components/          # Reusable UI primitives for decks, study, explore, and landing flows
  lib/                 # Auth, Prisma, and utility helpers
  types/               # Shared TypeScript definitions
prisma/
  schema.prisma        # Database schema (PostgreSQL)
  seed.ts              # Seed data for demo decks and cards
public/                # Static assets (favicons, images)
```

## Getting started

1. **Install dependencies**
   ```bash
   npm install
   ```
2. **Configure environment** – copy `.env.example` (create one if needed) to `.env.local` and provide values for:

   | Variable | Purpose |
   | --- | --- |
   | `DATABASE_URL` | PostgreSQL connection string used by Prisma |
   | `BETTER_AUTH_URL` | Base URL for Better Auth client requests |
   | `AUTH_GOOGLE_ID` / `AUTH_GOOGLE_SECRET` | Google OAuth credentials |
   | `EMAIL_SERVER_HOST` / `EMAIL_SERVER_PORT` / `EMAIL_SERVER_USER` / `EMAIL_SERVER_PASSWORD` | SMTP credentials for outgoing mail |
   | `EMAIL_FROM` | Default sender address for support and auth mail |
   | `NEXT_PUBLIC_TURNSTILE_SITEKEY` / `TURNSTILE_SECRET` | Cloudflare Turnstile keys for abuse protection |

3. **Generate Prisma client & database**
   ```bash
   npx prisma migrate deploy
   # Optionally seed example content
   npx prisma db seed
   ```
4. **Run the development server**
   ```bash
   npm run dev
   ```
   Visit <http://localhost:3000> to explore the landing page, sign in, and start studying.

### Quality checks

- `npm run lint` – lint the codebase with ESLint
- `npm run typecheck` – ensure TypeScript types are sound
- `npm run check` – run both linting and typechecking

## Deployment notes

- Set `NODE_ENV=production` and pre-build with `npm run build` for optimal performance.
- Provision a PostgreSQL 14+ database and run `prisma migrate deploy` during release.
- Expose the same environment variables listed above on the hosting provider. When running as a service, ensure the AGPL compliance workflow for network users (see License below).

## License

Community: AGPL-3.0-only. If you modify and run this over a network, you must provide source of your modifications to users.

## Contributions

We require a CLA to accept PRs, by submitting a contribution you agree to the applicable terms in [CLA.md](./CLA.md).
