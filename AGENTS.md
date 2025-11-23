# Repository Guidelines

## Project Structure & Module Organization
- `src/app`: Next.js app router routes for dashboard, auth, tenant flows, and API handlers under `app/api`.
- `src/components`: shared UI, layout, and feature modules; reuse `components/ui` primitives and domain folders like `instructions` and `dashboard`.
- `src/lib`: utilities for AI, storage, OTP, and instruction processing; shared types live in `types`; app settings in `src/config`.
- `prisma`: schema, migrations, and seed scripts (local SQLite `dev.db` by default).
- `tests` and `src/__tests__`: unit/integration specs; `playwright/tests` for e2e; fixtures in `test-files`, artifacts in `test-results`.
- `public` for static assets; `scripts/seed.mjs` loads sample data when `DATABASE_URL` is set.

## Build, Test, and Development Commands
- `npm run dev`: start Next.js dev server on `localhost:3000`.
- `npm run build` / `npm start`: production build and serve.
- `npm run lint`: ESLint with Next config; fix style and import issues before PRs.
- `npm run typecheck`: strict TypeScript verification without emitting output.
- `npm test` | `npm run test:coverage`: Vitest unit/integration suite; coverage via V8.
- `npm run test:e2e`: Playwright flow tests; ensure the app is running (`dev` or `start`); run `npx playwright install` if browsers are missing.
- `npm run seed`: seed Prisma database; adjust `DATABASE_URL` for your environment.

## Coding Style & Naming Conventions
- TypeScript-first; 2-space indentation; favor functional React components and hooks.
- Components PascalCase; route segments and API handlers lower-case/kebab-case to mirror file names.
- Tailwind for styling; prefer existing utility patterns over custom CSS; shared styles reside in `src/styles`.
- Keep server/data logic in `src/lib` or API routes and keep pages/components lean.
- Run `npm run lint` and `npm run typecheck` before commits; no repo-wide autoformatter, so match the current spacing and import order.

## Testing Guidelines
- Name specs `*.test.ts[x]`; colocate near code (`src/lib/__tests__`) or under `tests` for broader flows.
- Cover happy paths, edge cases, and regressions; mock network/IO where appropriate.
- For new UI or flows, add Playwright coverage; store outputs under `test-results` and reuse fixtures in `test-files`.
- Aim to keep coverage stable; use `npm run test:coverage` to verify before merging.

## Commit & Pull Request Guidelines
- Follow Conventional Commit prefixes (e.g., `feat:`, `fix:`, `chore:`) as seen in history.
- Keep commits scoped; update tests and seeds when behavior changes.
- PRs should include: brief summary, linked issue/task, screenshots for UI changes, and the commands run (dev, lint, tests).
- Flag migrations or breaking changes in the description and provide rollout/rollback notes when relevant.

## Environment & Security
- Required env: `DATABASE_URL` (Prisma), auth and AI keys referenced in config files; keep secrets out of git and use `.env.local`.
- Do not commit local databases or test exports; rotate keys if accidentally shared.
- Before exercising background queues or Redis-backed features (BullMQ), ensure a local Redis instance is available.
