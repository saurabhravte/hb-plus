# Build plan: setup → test locally → deploy

The order this repository was built in. Every step is **one commit on `main`** (no branches), pushed right away, and **each commit typechecks on its own**. For the walkthrough with every file's code, plus the Supabase, Google and Netlify setup, see [`SETUP_GUIDE.md`](./SETUP_GUIDE.md).

## Ground rules

- **One codebase:** Expo + Expo Router + React Native for Web for Android, iOS and web.
- **bun only** (`bun install`, `bunx`, `bun test`). Commit `bun.lock`.
- **`main` only.** Conventional Commits (`type(scope): summary`).
- **No sample data.** Everything the dashboard shows comes from real sign-ins.
- **Never commit `.env`.** It holds the Supabase keys and demo passwords.
- **Before each commit:** `bun run typecheck` (and `bun test` once there are tests).

## Timeline (about 3–4 days)

| Day | Steps | Outcome                                                                                                                     |
| --- | ----- | --------------------------------------------------------------------------------------------------------------------------- |
| 1   | 1–4   | Project scaffolded with bun; tested core logic                                                                              |
| 2   | 5–10  | Supabase: domain hook, profiles and roles, sign-in tracking, stats, Realtime, 38 security checks; Google sign-in configured |
| 3   | 11–18 | Login, Dashboard, Users and Settings on web and mobile; tested locally                                                      |
| 4   | 19–23 | Demo accounts, Netlify deploy, CI, README, screenshots                                                                      |

---

## Phase 1: Foundation

1. **`chore: scaffold Expo app with bun and TypeScript`**: `package.json`, `app.json` (scheme `hbplus`, single-page web output), TypeScript strict, Prettier, `.env.example`, a placeholder screen.
2. **`feat(core): add domain rule, error model, formatters and types`**: `isAllowedEmail` (exact domain match), `AppError` + error codes, formatters, row types.
3. **`feat(core): add dashboard logic, navigation and theme tokens`**: percent change, greeting, dot-chart scaling, member search, stats parsing; the nav map; colours, radii and Manrope.
4. **`test(core): cover the domain rule, errors and dashboard logic`**: **check** `bun test` → 50 passing.

## Phase 2: Backend (Supabase)

5. **`chore(supabase): add Supabase project config`**: local config (redirect URLs, email confirmation, the hook).
6. **`feat(supabase): reject non-hbplus.fit sign-ups with a before-user-created hook`**: `allowed_domains`, `is_allowed_email()`, the hook with the exact message.
7. **`feat(supabase): add profiles, roles and row level security`**: the profile is created from Google's name, picture and provider. Users read their own row, admins read all. Only `full_name` is editable. `set_user_role()`.
8. **`feat(supabase): record every real sign-in`**: `sign_in_events` written by a trigger on `auth.users.last_sign_in_at`, plus the profile counters.
9. **`feat(supabase): add team stats and live updates`**: `workspace_stats()` (counts only, in the caller's time zone) and the Realtime publication.
10. **`test(supabase): add database security checks`**: 38 assertions in a transaction that rolls back.

**Then set up the services:**

- create the Supabase project and run `bunx supabase db push --remote`
- turn on the hook
- create the Google OAuth client and publish it
- turn on the Google provider in Supabase and add the redirect URLs

## Phase 3: App

11. **`feat(app): add theme, Manrope font, device storage and UI kit`**: light/dark/system theme, secure storage, Button, Card, Badge, Input, Table…, plus `useResponsiveLayout` (safe areas).
12. **`feat(app): add error handling and feedback components`**: `ErrorState`, `EmptyState`, toasts, the error boundary, the loading screen.
13. **`feat(app): add Supabase client and Realtime helper`**: PKCE, URL detection on web, refresh when the mobile app returns to the foreground. A missing `.env` shows "App not configured" instead of a blank page.
14. **`feat(auth): add Google sign-in for web and mobile, demo email sign-in and route guards`**: `AuthProvider` checks the domain, then the profile (RLS), otherwise ends the session.
15. **`feat(auth): add login and OAuth callback screens`**: **test locally:** a Gmail account gets the exact message.
16. **`feat(dashboard): add live data, profile, session and activity cards`**
17. **`feat(dashboard): add the admin Users page and Settings`**
18. **`feat(navigation): add bottom tabs (mobile) and sidebar (web) with protected routes`**: **test locally** on web and the Android emulator.

## Phase 4: Demo, deploy, docs

19. **`chore(scripts): add demo account setup script`**: `bun run demo:users`. **Test locally:** both roles, live updates.
20. **`chore(deploy): add Netlify config with SPA redirect and security headers`**
21. **`ci: add GitHub Actions for checks, builds and database tests`**

**Then deploy:** Netlify, environment variables, Netlify URL added in Supabase.

22. **`docs: add README, build plan and screenshots`**: README with the live link and demo passwords.
23. **`docs: add step-by-step setup guide`**

---

## Submission checklist

- [ ] The live link works in a private window, at phone and desktop widths, in light and dark mode
- [ ] A Gmail account sees exactly: _Access restricted. Please login using your official domain email._
- [ ] `/dashboard` and `/users` can't be opened while signed out, and refreshing doesn't 404
- [ ] Demo admin and demo user both work, and their passwords are in the README
- [ ] A new sign-in appears live on the admin's dashboard
- [ ] The Android/iOS emulator shows login → bottom tabs (no Users tab for the demo user)
- [ ] The Google consent screen is **In production**; the hook is on; Supabase isn't paused
- [ ] CI is green; there are no secrets in the git history
