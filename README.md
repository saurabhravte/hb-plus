# HBPLUS: Google sign-in for one domain only

A cross-platform app built with **React Native + React Native for Web (Expo)**. One codebase runs on **Android, iOS and the browser**. People sign in with **Google**, and only `@hbplus.fit` accounts get in. Everyone else sees:

> Access restricted. Please login using your official domain email.

After signing in, users reach a protected **Dashboard** with their profile, session security, team activity and (for admins) user management. **Every number comes from real sign-ins stored in Supabase.** There is no sample or hard-coded data, and screens update live.

|                  |                                                                                                                                        |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| **Live web app** | `https://<your-site>.netlify.app` ← add after deploying                                                                                |
| **Demo video**   | `<Loom link>` ← optional: Gmail rejected → demo admin → promote a user → web + emulator                                                |
| **Stack**        | Expo SDK 58 · Expo Router · React Native 0.88 + React Native for Web · TypeScript (strict) · Supabase (Auth, Postgres, Realtime) · bun |

## Demo access (for reviewers)

You need an `@hbplus.fit` account to sign in with Google, so two demo accounts are provided. On the login screen, choose **Sign in with email**:

| Role  | Email                   | Password                |
| ----- | ----------------------- | ----------------------- |
| Admin | `demo.admin@hbplus.fit` | `<DEMO_ADMIN_PASSWORD>` |
| User  | `demo.user@hbplus.fit`  | `<DEMO_USER_PASSWORD>`  |

Things to try:

- **The domain rule.** Click **Login with Google** and pick any `@gmail.com` account. You'll see the exact restriction message, and no account is created.
- **Protected routes.** In a private window, open `/dashboard` or `/users`. You're sent to `/login`.
- **Roles.** The admin sees the **Users** page and can make people admins or users. The demo user doesn't see that page; opening `/users` sends them back to the dashboard, and the database refuses their role changes anyway.
- **Real-time.** Keep the admin's dashboard open and sign in as the demo user in another browser. The new sign-in appears in _Recent sign-ins_ and the counts change within a second.

## Screenshots

<p>
  <img src="docs/screenshots/web-overview-light.png" width="64%" alt="Dashboard on web (admin)" />
  <img src="docs/screenshots/mobile-overview-light.png" width="25%" alt="Dashboard on mobile" />
</p>
<p>
  <img src="docs/screenshots/web-login-restricted.png" width="44%" alt="Gmail account rejected with the exact message" />
  <img src="docs/screenshots/web-users-light.png" width="44%" alt="Users page (admin only)" />
</p>
<p>
  <img src="docs/screenshots/mobile-login-light.png" width="22%" alt="Mobile login" />
  <img src="docs/screenshots/mobile-users-light.png" width="22%" alt="Mobile users" />
  <img src="docs/screenshots/mobile-settings-dark.png" width="22%" alt="Mobile settings, dark mode" />
  <img src="docs/screenshots/mobile-user-overview-light.png" width="22%" alt="Mobile dashboard as a regular user (no Users tab)" />
</p>

The screenshots come from the real app with a few example accounts signed in. The mobile ones show the iOS/Android layout (bottom tabs) rendered in a browser. More are in [`docs/screenshots`](docs/screenshots).

---

## What's inside

| Requirement                                 | Where                                                                                          |
| ------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| Same codebase on Android, iOS and web       | One Expo app. Platform files (`*.web.ts(x)`) only where behaviour must differ                  |
| **Login with Google** (OAuth 2.0 + PKCE)    | `src/features/auth/auth.service.ts` (mobile) · `auth.service.web.ts` (web)                     |
| Domain validation                           | Database hook + Row Level Security (`supabase/migrations`) and the app check (`src/core/auth`) |
| Exact error message                         | `src/core/errors/codes.ts` (the database hook returns the same text)                           |
| Loading states                              | Button spinner while Google is open, "Checking your session…" screen, skeletons                |
| Error handling                              | One `AppError` model for every failure (`src/core/errors`), shown on screen or as a toast      |
| **Login page**                              | `src/app/(auth)/login.tsx`                                                                     |
| **Dashboard page** (signed-in only)         | `src/app/(app)/dashboard.tsx` behind `RequireAuth`                                             |
| Logout                                      | Dashboard profile card, Settings, and the web sidebar                                          |
| **Bonus:** Admin / User roles               | `profiles.role`; admin-only Users page; changes go through `set_user_role()`                   |
| **Bonus:** user data stored in the database | `profiles` (name, picture, provider, role, sign-in count) and `sign_in_events`                 |
| **Bonus:** routes protected properly        | Route guards in the app **and** Row Level Security on every table                              |
| Clean, responsive, minimal UI               | Sidebar on desktop web, drawer on narrow web, bottom tabs on phones · light/dark/system theme  |

### The dashboard (all live data)

| Section             | Shows                                                                                       | Comes from                        |
| ------------------- | ------------------------------------------------------------------------------------------- | --------------------------------- |
| Profile card        | Your Google name and picture, email, role, sign-in method, last sign-in, member since       | `profiles`                        |
| Session & security  | Sign-in method, where your tokens are kept, when the access token renews                    | Your live Supabase session        |
| Team numbers        | Members, admins, new this week, active today, sign-ins this week vs last week               | `workspace_stats()` (counts only) |
| Team sign-ins chart | Sign-ins per day for the last 14 days, in your time zone                                    | `workspace_stats()`               |
| Recent sign-ins     | Your own (users) or everyone's (admins)                                                     | `sign_in_events`                  |
| Users (admin)       | Every member with sign-in method, role, sign-ins, last sign-in; search, filter, change role | `profiles` + `set_user_role()`    |
| Settings            | Edit your display name, theme, account details, log out                                     | `profiles`                        |

Sign-ins are written **by the database**, not the app. A trigger records one row each time Supabase Auth signs someone in, so nobody can fake activity from the app.

## How one codebase serves three platforms

```
src/app/(app)/_layout.tsx          → bottom tabs                         (iOS / Android)
src/app/(app)/_layout.web.tsx      → sidebar (desktop) / drawer (narrow) (web)
src/lib/storage.ts / .web.ts       → Keychain/Keystore  vs  localStorage
src/features/auth/auth.service.ts / .web.ts → in-app browser sheet  vs  page redirect
```

Everything else (every screen, component, provider and rule) is shared. Metro picks the `.web` file automatically when bundling for the browser.

## Project structure

```
hbplus-auth/
├── src/
│   ├── app/              Expo Router routes only (thin files; guards live in the group layouts)
│   │   ├── (auth)/       login              → signed-out users only
│   │   ├── (app)/        dashboard, users, settings → signed-in users only
│   │   └── auth/         callback           → where Google sends users back
│   ├── core/             Pure TypeScript, no React: domain rule, errors, dashboard logic,
│   │                     formatters, navigation, theme tokens, types   ← unit-tested
│   ├── features/         auth · dashboard · users · settings · profile · activity · shell
│   ├── components/       ui/ (Button, Card, Badge, Input, Table…) · feedback/ · charts/ · layout/
│   ├── hooks/            useResponsiveLayout (safe areas + breakpoints) · useNow
│   ├── lib/              Supabase client · Realtime helper · secure storage · polyfills
│   ├── theme/            ThemeProvider · fonts · theme controls
│   └── config/           env (checked at start-up)
├── tests/                bun test: domain rule, errors, dashboard logic, formatters
├── supabase/             config, 5 migrations, 38 database security checks
├── scripts/              create-demo-users.ts (runs on your machine with the secret key)
├── assets/               app icons, Manrope font files
├── docs/                 SETUP_GUIDE.md · PLAN.md · screenshots
└── netlify.toml · .github/workflows/ci.yml
```

## Authentication flow

```mermaid
sequenceDiagram
    autonumber
    participant U as User
    participant A as App (iOS, Android or web)
    participant S as Supabase Auth
    participant G as Google
    participant DB as Postgres

    U->>A: Click "Login with Google"
    A->>S: signInWithOAuth (PKCE: a secret verifier stays on the device)
    S->>G: Redirect to Google's account chooser (hd=hbplus.fit hint)
    G->>S: User picks an account
    S->>DB: Before User Created hook (first sign-in only)
    alt email is not @hbplus.fit
        DB-->>S: { error: "Access restricted…" }
        S-->>A: Redirect back with ?error_description=…
        A-->>U: Login page shows the message
    else allowed
        DB->>DB: Trigger creates the profile (name, picture, provider)
        S-->>A: Redirect back with a one-time ?code=
        A->>S: exchangeCodeForSession(code + verifier)
        DB->>DB: Trigger records the sign-in
        A->>A: Check the domain again (same rule as the database)
        A->>DB: Read own profile (RLS checks domain + user id)
        A-->>U: Dashboard, kept live with Realtime
    end
```

How the redirect works on each platform:

- **Web:** the tab goes to Google and comes back to `/auth/callback`.
- **iOS/Android:** a secure system browser sheet opens and closes on `hbplus://auth/callback` (`exp://…` inside Expo Go).

**Logout** calls `signOut({ scope: 'local' })`. This revokes this device's refresh token and clears the stored session, and the route guard sends the user to the login page.

## How the domain restriction works

The rule is enforced in **three layers**, so getting past one is never enough:

1. **Database hook (the real gate).** `hook_before_user_created` runs inside Supabase Auth _before_ a user is created. If the email's domain isn't in `public.allowed_domains`, it returns the required message, so a `@gmail.com` account never exists.
2. **Row Level Security.** Every table and the stats function re-check the email inside the caller's token. A token from another domain reads **zero rows**, and Realtime sends it nothing.
3. **App check (for a clear message).** After sign-in, the app runs `isAllowedEmail()` with the same rule. On a mismatch it ends the session at once and shows the message.

Details that matter:

- **Exact match on the part after the single `@`.** `user@evilhbplus.fit`, `user@mail.hbplus.fit` and `a@gmail.com@hbplus.fit` are rejected.
- **Case and spaces don't matter.** `Example@HBPLUS.fit` is allowed.
- **`hd=hbplus.fit` is only a hint.** It filters Google's account chooser and is never trusted for security.
- **To allow another domain:** add it to `public.allowed_domains` and to `EXPO_PUBLIC_ALLOWED_DOMAINS`.

## Roles

- **Everyone starts as a User.** The trigger that creates the profile sets `role = 'user'`.
- **Admins** can see every member and sign-in, and can change roles on the Users page.
- **Roles can only change through `set_user_role()`.** The database checks that the caller is an admin, stops admins removing their own admin role, and keeps the demo accounts' roles fixed. Users can update only their own `full_name` (a column-level grant), so they can't promote themselves.
- **Your first admin:** sign in once with your Google account, then either promote yourself as the demo admin on the Users page, or run this in Supabase → SQL Editor:
  ```sql
  update public.profiles set role = 'admin' where email = 'you@hbplus.fit';
  ```

## Security notes

| Topic                | Approach                                                                                                                            |
| -------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| OAuth                | Authorization Code + PKCE on every platform                                                                                         |
| Tokens (iOS/Android) | Keychain / Keystore via `expo-secure-store` (split into chunks past the ~2 KB limit)                                                |
| Tokens (web)         | localStorage, protected by a strict Content Security Policy with no inline scripts (`netlify.toml`)                                 |
| Refresh              | Automatic and short-lived. Paused while the mobile app is in the background                                                         |
| State                | One `AuthProvider` holds the session and profile. A session only counts once the domain check and the profile read have both passed |
| Route protection     | `RequireAuth` / `RequireGuest` in the route group layouts; nothing protected renders while the session loads                        |
| Data protection      | Row Level Security on every table; activity rows are written only by database triggers                                              |
| Secrets              | Only the publishable key ships in the app. The secret key is used only by the local demo-account script                             |

`supabase/tests/security_checks.sql` proves this with **38 checks**, including hook rejections, own-row isolation, blocked role escalation, users unable to fake sign-ins, other domains reading nothing, the anon lock-out and the Realtime publication. CI runs them on real Postgres.

## Error handling

Errors go through one model in `src/core/errors`, used on every platform:

| Piece                  | Job                                                                                                                                                          |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `ErrorCode`            | `AUTH_DOMAIN_RESTRICTED`, `AUTH_CANCELLED`, `AUTH_FAILED`, `SESSION_EXPIRED`, `PERMISSION_DENIED`, `NOT_FOUND`, `VALIDATION`, `NETWORK`, `CONFIG`, `UNKNOWN` |
| `AppError`             | The only error type screens see: a safe title and message, whether retrying makes sense, plus the original error for logs                                    |
| `toAppError()`         | Converts Supabase auth errors, Postgres codes (`42501`, `23514`…) and network failures                                                                       |
| `oauthRedirectError()` | Turns `?error=` on the OAuth callback (for example the hook's rejection) into the right code                                                                 |
| `reportError()`        | Logs unexpected errors once (plug in Sentry with `setErrorReporter`)                                                                                         |

How each layer uses it:

- **Screens** show `<ErrorState>` with "Try again" where it makes sense.
- **Actions** like saving or changing a role show a toast.
- **Crashes** hit Expo Router's error boundary.
- **Missing environment variables** show an "App not configured" screen instead of a blank page.

## Design system

- **Colours:** shades of black, warm white and one vibrant blue (`#1F6BFF`). No gradients. Defined in `src/core/theme`.
- **Type:** Manrope everywhere, bundled in `assets/fonts` (SIL Open Font License).
- **Shape:** small radii. Buttons 6 px, cards 8 px, badges 4 px.
- **Components:** shadcn-style variants (Button, Card, Badge, Input, Segmented, Table) built with React Native `StyleSheet`, so they look the same on every platform. Icons from `@expo/vector-icons`. The chart is plain `View`s, with no chart library.
- **Layout:** `useResponsiveLayout()` combines `useSafeAreaInsets()` with the window size, for notches, home indicators, tablets and wide browsers.

## Setup

> **First time?** [`docs/SETUP_GUIDE.md`](docs/SETUP_GUIDE.md) walks you through everything step by step, from installing the tools to deploying, with every file and commit. Below is the short version.

### Prerequisites

- [bun](https://bun.sh) 1.4+ and Node.js 22+
- A free Supabase project and a Google Cloud project
- Android Studio (emulator) or Xcode (iOS simulator, Mac only), with **Expo Go**

### 1. Install

```bash
git clone https://github.com/<you>/hbplus-auth.git
cd hbplus-auth
bun install
cp .env.example .env    # Windows: copy .env.example .env
```

Fill in `.env`:

- `EXPO_PUBLIC_SUPABASE_URL`: from Supabase → Project Settings → Data API
- `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`: from Supabase → Project Settings → API Keys

### 2. Supabase: database

```bash
bunx supabase login
bunx supabase link --project-ref <your-project-ref>
bunx supabase db push --remote
```

Then in the dashboard, go to **Authentication → Auth Hooks → Before User Created** and choose Postgres function `public.hook_before_user_created`.

### 3. Google sign-in

1. **Google Cloud → Google Auth Platform.** Get started (External), create a **Web application** client, and add the redirect URI `https://<ref>.supabase.co/auth/v1/callback`. Then **Audience → Publish app**.
2. **Supabase → Authentication → Sign In / Providers → Google.** Turn it on and paste the client ID and secret.
3. **Supabase → Authentication → URL Configuration.**
   - Site URL: `http://localhost:8081`
   - Redirect URLs: `http://localhost:8081/auth/callback`, `hbplus://auth/callback`, `exp://**`

### 4. Demo accounts

Add `SUPABASE_SECRET_KEY`, `DEMO_ADMIN_PASSWORD` and `DEMO_USER_PASSWORD` to `.env`. Passwords need 10+ characters with lowercase, uppercase and a digit. Then run:

```bash
bun run demo:users
```

### 5. Run and test

```bash
bun run web        # http://localhost:8081
bun run android    # Android emulator (Expo Go)
bun run ios        # iOS simulator (Expo Go, Mac only)

bun run typecheck && bun test && bun run format:check
```

## Deploy (Netlify)

1. **Import the repo on Netlify.** `netlify.toml` already sets the bun build (`expo export --platform web`), the `dist` folder, the redirect that makes `/dashboard` work on refresh, and the security headers.
2. **Add the environment variables** `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` and `EXPO_PUBLIC_ALLOWED_DOMAINS=hbplus.fit`, then deploy.
3. **Update Supabase → URL Configuration.** Set the Site URL to `https://<site>.netlify.app` and add `https://<site>.netlify.app/auth/callback` to Redirect URLs.

> Free Supabase projects pause after about a week without activity. Open the app before you submit.

## Decisions and trade-offs

- **Expo + React Native for Web**, as the brief asks: one codebase. Platform files only where behaviour must differ (OAuth redirect, token storage, navigation shell).
- **Supabase:** the auth hook, Row Level Security, triggers and Realtime keep the security next to the data. The migrations rebuild the whole backend from the repo.
- **Real data only:** activity comes from database triggers, team numbers from a counts-only function, so users see team activity without seeing anyone's personal details.
- **Email sign-in for the demo accounts only:** reviewers can test both roles without an `@hbplus.fit` Google account. New email sign-ups must confirm an inbox on the allowed domain, so nobody else can create one.
- **Login button:** uses a neutral sign-in icon. A production app should use Google's official branded button.

## What I'd do next

- Native Google sign-in on mobile (Google's account picker, no browser sheet) through an EAS development build.
- httpOnly-cookie sessions on web via an edge function.
- An audit log of role changes.
- End-to-end tests: Playwright for web, Maestro for mobile.
