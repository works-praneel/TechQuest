# TechQuest

Gamified CS learning platform. Repo: `works-praneel/TechQuest`. Default branch `master`; current work is on `phase-3-learning-loop` (includes Phase 1), **not merged**. Snapshot: 26 Dec 2026, branch at `aaf033d`, `master` at `84d0ae0`. Check `git log` for newer work.

## How to work (Antigravity and Cline)
- Antigravity: planning, reviews, and changes to auth, database or payments. Cline: small, clearly defined tasks such as lesson batches.
- Only one agent edits the repo at a time. Start with `git pull`; finish with commit and push.
- Show a plan and wait for the developer's approval before changing files.
- "Done" means pushed **and** the `Verify` GitHub check is green. Report the commit hash. Don't claim anything you did not run.
- Never weaken or edit tests, the validator or `.github/workflows/verify.yml` to make a check pass, unless the developer asks.
- Review auth, database and payment diffs in a fresh session before merging.

## Environment
- Windows, PowerShell, VS Code, project at `D:\TechQuest`.
- `winget` is unavailable. Python is needed by the lesson validator; install from python.org if `python --version` fails.
- Supabase is used through the website, not Docker or a local instance.

## Stack
pnpm 9 + Turbo monorepo. React 18, Vite 5, TypeScript, Tailwind 3, Zustand, React Router 6. Supabase (Auth, Postgres, RLS, RPCs, edge functions). Stripe code (unfinished). Tauri and Rust for desktop/mobile.

## Layout
- `apps/web`: main app and current focus. `apps/desktop`, `apps/mobile`: not updated for the new backend.
- `packages/shared`, `packages/ui`, `packages/core/*` (Rust).
- `supabase/migrations`, `supabase/functions`, `supabase/tests/security_local.sql`.
- `content/`, `scripts/`: lesson sources and tooling.

## Key files
- `apps/web/src/store/authStore.ts`: auth and session state. Its `xp`, `level` and streak fields are **not** the source of truth.
- `apps/web/src/lib/progress.ts`: reads progress and quizzes from the database, calls `submit_quiz`.
- `apps/web/src/pages/SubjectPage.tsx`: module list and completion, from `useProgress()` plus `data/subjects.json`.
- `apps/web/src/components/LessonQuiz.tsx`: quiz UI.
- `@techquest/shared` (`packages/shared`): shared types and auth helpers. `mapSupabaseUserToShared` takes the role from `app_metadata` only. Build it before the web app.

## Rules
- Rewards are granted only by the database. Clients never award XP or call `complete_node`.
- Admin checks are server-side (`admin_has_access()`).
- Never commit keys; the service role key never goes in the web app.
- Add new migrations. Don't edit ones already applied to a database.
- Lessons: follow `content/LESSON_GUIDE.md`. Don't open or hand-edit `apps/web/src/data/lessons.json`.
- Report anything not run as NOT RUN.

## Commands
```powershell
node scripts/validate-lessons.mjs dsa
node scripts/build-lessons.mjs dsa <ID> <ID> <ID>
pnpm --filter @techquest/shared build
pnpm --filter @techquest/web build
```

## Status
Done: security hardening, database-graded quizzes, saved progress, real admin stats, DSA lessons 101-108. The web build passes; migrations and security checks passed on local PostgreSQL with Supabase stand-ins. **Not tested on real Supabase or in a browser.**

`master` has a later commit (`84d0ae0`, LessonPage and tsconfig). A test merge with this branch had no conflicts, built, and kept the database-graded quiz.

## Next task: Arrays & Strings lessons
DSA 101-108 (Foundations & Complexity) are pushed (`aaf033d`). Validator, web build and database checks pass. The facts in 106-108 have not been reviewed. Next: `arr-201` to `arr-205`, following `content/LESSON_GUIDE.md`; agree topics first.

## Remaining to deploy
1. Create a test Supabase project and run all migrations in filename order (SQL Editor).
2. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in the host. Remove the empty values under `[environment]` in `apps/web/netlify.toml` if using Netlify.
3. Pick one host. Root `vercel.json` already builds shared then web; the Netlify config only builds web.
4. Set Supabase Auth site URL, redirect URLs (`/auth/callback`, `/auth/reset-password`) and any OAuth providers.
5. Set your admin role in `app_metadata`. Change or delete `admin@techquest.app` if it exists (its old password is public).
6. Browser test: signup, login, quiz, progress after refresh, admin allowed and denied.
7. Plan the production database: existing tables may clash with these migrations. Back up first.
8. Merge the pull request only after the above passes, then apply migrations to production alongside the deploy.

## Not blocking (hide or label before launch)
- Payments: edge functions are unfixed and untested. Stripe is invite-only in India, so consider Razorpay. Disable the upgrade buttons until then.
- Content: lessons other than DSA 101-108 are still generic templates on GitHub. Quizzes outside DSA 101-108 are placeholders in five subjects only.
- Unused `AITutor`, `GuildSystem`, `LiveLeaderboard`, `RealTimeChat` components.
- The old `ci.yml` runs on `main`/`develop` only. Lint and unit tests need work.
- Root directory is cluttered with old scripts and logs.
