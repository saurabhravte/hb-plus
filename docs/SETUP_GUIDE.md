# HBPLUS setup guide: from an empty folder to a live app

This guide builds the whole project **step by step**, the same way the repository was built:

- **Every Step is one git commit on `main`.** You create the files shown, paste the code, run the check, then commit and push.
- **Setup boxes** (Setup A, B, C…) sit between the steps, exactly where you need them: Supabase, Google, demo accounts.
- **You test everything locally first.** Deploying to Netlify comes last.

| Part | What you do | Time |
|---|---|---|
| [1. Install the tools](#part-1-install-the-tools) | Git, bun, Node, VS Code, an Android emulator | 30–60 min (once) |
| [2. Create the accounts](#part-2-create-the-free-accounts) | GitHub, Supabase, Google Cloud | 10 min |
| [3. Start the repository](#part-3-start-the-repository) | Empty GitHub repo + local folder | 5 min |
| [4. Core logic (Steps 1–4)](#part-4-core-logic) | Project files, domain rule, errors, dashboard logic, tests | 45 min |
| [5. Backend (Steps 5–10 + Setup A–E)](#part-5-backend-supabase) | Database, security, Google sign-in | 1 h |
| [6. App (Steps 11–18 + Setup F)](#part-6-the-app) | Login page, dashboard, users, settings, navigation | 2 h |
| [7. Demo accounts (Step 19 + Setup G)](#part-7-demo-accounts) | Two test logins for the recruiter | 10 min |
| [8. Test everything locally](#part-8-test-everything-locally) | Web, Android, iOS, live updates | 20 min |
| [9. Deploy (Steps 20–23 + Setup H–I)](#part-9-deploy) | Netlify, CI, README, final push | 30 min |
| [Troubleshooting](#troubleshooting) | Common errors and fixes | |

> **Short on time?** You already have the finished repo (`hbplus-auth.zip`, with all commits). Unzip it, run `bun install`, then do only the **Setup** boxes (A–I) in this guide. Push it with `git remote add origin <your-repo-url>` and `git push -u origin main`.

> **No sample data.** The dashboard shows only what really happens: who signed in, when, and with which method. Right after setup it shows just you and the demo accounts. That's expected.

### How to create a file (the easy way)

In VS Code, right-click in the file explorer → **New File** → type the **full path** shown in the guide, for example `src/core/auth/domain.ts`. VS Code creates the missing folders for you. Then paste the code.

### The reference copy

A few files are **not text** (app icons, font files, screenshots). Unzip `hbplus-auth.zip` into a separate folder (your *reference copy*). Whenever a step says *copy from the reference copy*, copy that file from there into the same path in your project.

---

## Part 1: Install the tools

Do this once on your computer. Open a terminal (**Terminal** on Mac, **PowerShell** on Windows).

**1. Git:** download from [git-scm.com](https://git-scm.com/downloads) and install with the default options.

**2. bun** (the package manager and test runner this project uses):

```bash
# Mac / Linux
curl -fsSL https://bun.sh/install | bash

# Windows (PowerShell)
powershell -c "irm bun.sh/install.ps1 | iex"
```

Close the terminal and open a new one so it finds `bun`.

**3. Node.js LTS (22 or newer):** download from [nodejs.org](https://nodejs.org). Expo's tools run on Node, even when you start them with bun.

**4. VS Code:** from [code.visualstudio.com](https://code.visualstudio.com). Optional: install the *Prettier* extension.

**5. An Android emulator** (works on Windows and Mac):
1. Install [Android Studio](https://developer.android.com/studio) with the default options.
2. Open it → **More Actions → Virtual Device Manager → Create device** → pick a Pixel phone → pick the newest system image (download it) → **Finish**.
3. Press ▶ to start the emulator. Keep it running when you test.
4. **Windows only:** add an environment variable `ANDROID_HOME` = `%LOCALAPPDATA%\Android\Sdk`, and add `%LOCALAPPDATA%\Android\Sdk\platform-tools` to your `Path`. Then open a new terminal.

**6. iOS simulator (Mac only, optional):** install **Xcode** from the App Store and open it once to finish setup.

> **No emulator?** Install the **Expo Go** app on your own phone and use `bun start`, then scan the QR code (phone and computer on the same Wi-Fi).

**Check that everything is installed:**

```bash
git --version
bun --version    # 1.4 or newer
node --version   # v22 or newer
```

---

## Part 2: Create the free accounts

1. **GitHub:** [github.com](https://github.com). This is where the code lives.
2. **Supabase:** [supabase.com](https://supabase.com) → sign up with GitHub. This is the backend: database, sign-in and live updates.
3. **Google Cloud:** [console.cloud.google.com](https://console.cloud.google.com) with any Google account. This gives you the "Login with Google" keys.
4. **Netlify:** you'll create this account in Part 9, when you deploy.

---

## Part 3: Start the repository

**1. Create an empty repo on GitHub:** click **New repository** → name it `hbplus-auth` → leave *Add a README*, *.gitignore* and *license* **unchecked** → **Create repository**.

**2. Create the project folder and connect it to GitHub:**

```bash
mkdir hbplus-auth
cd hbplus-auth
git init -b main
git remote add origin https://github.com/<your-username>/hbplus-auth.git

# only if you have never set these on this computer:
git config --global user.name "Your Name"
git config --global user.email "you@example.com"
```

**3. Open the folder in VS Code:** `code .` (or *File → Open Folder*).

All commands from now on run **inside the `hbplus-auth` folder**.

> **The rules for every Step:** create the files → paste the code → run the **Check** → run the **Commit** commands. One step = one commit on `main`. Never commit `.env` (it holds your keys; `.gitignore` already blocks it).

---

## Part 4: Core logic

Steps 1–4 create the project and the pure TypeScript "brain" of the app: the domain rule, the error model, the dashboard logic and the tests. Nothing here needs Supabase yet.

### Step 1: `chore: scaffold Expo app with bun and TypeScript`

Creates the project: dependencies, Expo config, TypeScript, formatting and a placeholder screen.

Create all the files below **first**, then install the dependencies:

```bash
bun install    # creates node_modules and bun.lock
```

**Files in this step:**

- `.editorconfig`
- `.env.example`
- `.gitignore`
- `.nvmrc`
- `.prettierignore`
- `.prettierrc`
- `README.md`
- `app.json`
- `assets/android-icon-background.png`
- `assets/android-icon-foreground.png`
- `assets/android-icon-monochrome.png`
- `assets/favicon.png`
- `assets/icon.png`
- `assets/splash-icon.png`
- `bun.lock`
- `package.json`
- `src/app/_layout.tsx`
- `src/app/index.tsx`
- `tsconfig.json`

#### `.editorconfig`

```text
root = true

[*]
charset = utf-8
end_of_line = lf
indent_style = space
indent_size = 2
insert_final_newline = true
trim_trailing_whitespace = true

[*.md]
trim_trailing_whitespace = false
```

#### `.env.example`

```text
# Copy to .env (local) and set the same EXPO_PUBLIC_* keys in Netlify for the web build.
# EXPO_PUBLIC_* values are bundled into the app: they are public by design.
# Supabase -> Project Settings -> Data API (URL) and API Keys (publishable key)
EXPO_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_your-key

# Comma-separated. Must match public.allowed_domains (UX check only; the database enforces it).
EXPO_PUBLIC_ALLOWED_DOMAINS=hbplus.fit

# ---- Used only by `bun run demo:users` on your machine. NEVER prefix with EXPO_PUBLIC_. ----
# Supabase -> Project Settings -> API Keys -> Secret keys
SUPABASE_SECRET_KEY=sb_secret_your-key
# At least 10 characters with lowercase, uppercase and a digit.
DEMO_ADMIN_PASSWORD=Choose-a-Strong-Passw0rd
DEMO_USER_PASSWORD=Choose-Another-Passw0rd
```

#### `.gitignore`

```text
# dependencies
node_modules/

# Expo
.expo/
dist/
web-build/
expo-env.d.ts
.metro-health-check*
/ios
/android
*.jks
*.p8
*.p12
*.key
*.mobileprovision

# env files (commit only the .env.example files)
.env
.env.*
!.env.example

# Supabase local state
supabase/.branches/
supabase/.temp/

# Netlify
.netlify/

# misc
*.log
*.tsbuildinfo
.DS_Store
*.pem
```

#### `.nvmrc`

```text
24
```

#### `.prettierignore`

```text
node_modules
dist
.expo
bun.lock
supabase/.temp
supabase/config.jsonc
supabase/README.md
docs/SETUP_GUIDE.md
```

#### `.prettierrc`

```text
{
  "semi": true,
  "singleQuote": true,
  "trailingComma": "all",
  "printWidth": 100
}
```

#### `README.md`

````markdown
# HBPLUS

Google sign-in restricted to @hbplus.fit, with a protected dashboard. One Expo codebase for Android, iOS and web, backed by Supabase.

Work in progress: see docs/PLAN.md and the commit history.
````

#### `app.json`

```json
{
  "expo": {
    "name": "HBPLUS",
    "slug": "hbplus-auth",
    "version": "1.0.0",
    "scheme": "hbplus",
    "orientation": "default",
    "icon": "./assets/icon.png",
    "userInterfaceStyle": "automatic",
    "splash": {
      "image": "./assets/splash-icon.png",
      "resizeMode": "contain",
      "backgroundColor": "#FAF8F4",
      "dark": { "image": "./assets/splash-icon.png", "backgroundColor": "#0A0A0A" }
    },
    "ios": { "supportsTablet": true, "bundleIdentifier": "fit.hbplus.auth" },
    "android": {
      "package": "fit.hbplus.auth",
      "adaptiveIcon": {
        "backgroundColor": "#0A0A0A",
        "foregroundImage": "./assets/android-icon-foreground.png",
        "backgroundImage": "./assets/android-icon-background.png",
        "monochromeImage": "./assets/android-icon-monochrome.png"
      }
    },
    "web": {
      "output": "single",
      "bundler": "metro",
      "favicon": "./assets/favicon.png",
      "name": "HBPLUS",
      "themeColor": "#FAF8F4"
    },
    "plugins": ["expo-router", "expo-web-browser", "expo-secure-store", "expo-font"],
    "experiments": { "typedRoutes": true }
  }
}
```

#### `assets/android-icon-background.png`

_App icon (image): copy it from the reference copy._

#### `assets/android-icon-foreground.png`

_App icon (image): copy it from the reference copy._

#### `assets/android-icon-monochrome.png`

_App icon (image): copy it from the reference copy._

#### `assets/favicon.png`

_App icon (image): copy it from the reference copy._

#### `assets/icon.png`

_App icon (image): copy it from the reference copy._

#### `assets/splash-icon.png`

_App icon (image): copy it from the reference copy._

#### `bun.lock`

_Created by `bun install`. Don't write it by hand; just commit it._

#### `package.json`

```json
{
  "name": "hbplus-auth",
  "version": "1.0.0",
  "main": "expo-router/entry",
  "dependencies": {
    "@expo/metro-runtime": "~58.0.19",
    "@expo/vector-icons": "^15.0.2",
    "@supabase/supabase-js": "^2.120.1",
    "expo": "~58.1.4",
    "expo-constants": "~58.0.16",
    "expo-crypto": "~58.0.9",
    "expo-font": "~58.0.12",
    "expo-linking": "~58.0.17",
    "expo-router": "~58.1.1",
    "expo-secure-store": "~58.0.4",
    "expo-status-bar": "~58.0.6",
    "expo-web-browser": "~58.1.0",
    "react": "19.3.0",
    "react-dom": "19.3.0",
    "react-native": "0.88.2",
    "react-native-safe-area-context": "~5.11.1",
    "react-native-screens": "~4.31.0",
    "react-native-url-polyfill": "^4.0.0",
    "react-native-web": "^0.21.4"
  },
  "devDependencies": {
    "@types/bun": "^1.4.5",
    "@types/react": "~19.3.0",
    "prettier": "^3.10.3",
    "typescript": "~6.0.3"
  },
  "scripts": {
    "start": "expo start",
    "android": "expo start --android",
    "ios": "expo start --ios",
    "web": "expo start --web",
    "build:web": "expo export --platform web",
    "typecheck": "tsc --noEmit",
    "test": "bun test",
    "format": "prettier --write .",
    "format:check": "prettier --check .",
    "demo:users": "bun run scripts/create-demo-users.ts"
  },
  "private": true,
  "packageManager": "bun@1.4.5",
  "description": "Domain-restricted Google sign-in with a live store dashboard. One Expo codebase for Android, iOS and web, backed by Supabase."
}
```

#### `src/app/_layout.tsx`

```tsx
import { Stack } from 'expo-router';

export default function RootLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}
```

#### `src/app/index.tsx`

```tsx
import { Text, View } from 'react-native';

export default function Index() {
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
      <Text>HBPLUS</Text>
    </View>
  );
}
```

#### `tsconfig.json`

```json
{
  "extends": "expo/tsconfig.base",
  "compilerOptions": {
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "types": ["bun"],
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["**/*.ts", "**/*.tsx", ".expo/types/**/*.ts", "expo-env.d.ts"],
  "exclude": ["node_modules", "dist"]
}
```

**Check**

```bash
bun run typecheck   # no output means no errors
```

**Commit**

```bash
git add -A
git commit -m "chore: scaffold Expo app with bun and TypeScript"
git push -u origin main   # first push: links your branch to GitHub
```

### Step 2: `feat(core): add domain rule, error model, formatters and types`

Adds the domain rule (`isAllowedEmail`), the error model (`AppError`), formatters and the data types. Pure TypeScript.

**Files in this step:**

- `src/core/auth/constants.ts`
- `src/core/auth/domain.ts`
- `src/core/auth/oauth-url.ts`
- `src/core/errors/app-error.ts`
- `src/core/errors/codes.ts`
- `src/core/errors/index.ts`
- `src/core/errors/normalize.ts`
- `src/core/errors/report.ts`
- `src/core/format/index.ts`
- `src/core/index.ts`
- `src/core/types/index.ts`

#### `src/core/auth/constants.ts`

```ts
/**
 * Domains allowed by default. The real gate is the Supabase `allowed_domains`
 * table (checked by the before-user-created hook and by RLS); apps may override
 * this list from env so the UI check matches the backend.
 */
export const DEFAULT_ALLOWED_DOMAINS = ['hbplus.fit'] as const;

/** OAuth redirect path, the same on web (/auth/callback) and mobile (hbplus://auth/callback). */
export const AUTH_CALLBACK_PATH = 'auth/callback';
```

#### `src/core/auth/domain.ts`

```ts
import { DEFAULT_ALLOWED_DOMAINS } from './constants';

/** Lower-cases and trims an email. Returns '' for nullish input. */
export function normalizeEmail(email: string | null | undefined): string {
  return (email ?? '').trim().toLowerCase();
}

/**
 * Returns the domain part of an email, or null when the email is malformed.
 * Exactly one "@" with text on both sides is required.
 */
export function getEmailDomain(email: string | null | undefined): string | null {
  const normalized = normalizeEmail(email);
  const parts = normalized.split('@');
  if (parts.length !== 2) return null;
  const [local, domain] = parts;
  if (!local || !domain) return null;
  return domain;
}

/**
 * Parses a comma-separated env value ("hbplus.fit, example.com") into a clean list.
 * Falls back to the default list when the value is empty.
 */
export function parseAllowedDomains(raw: string | null | undefined): string[] {
  const list = (raw ?? '')
    .split(',')
    .map((d) => d.trim().toLowerCase().replace(/^@/, ''))
    .filter(Boolean);
  return list.length > 0 ? list : [...DEFAULT_ALLOWED_DOMAINS];
}

/**
 * True only when the email's domain matches an allowed domain exactly.
 *
 * Exact matching matters: `endsWith('hbplus.fit')` would also accept
 * `user@evilhbplus.fit`, and subdomains such as `user@mail.hbplus.fit`
 * are rejected unless listed explicitly.
 *
 * This is a UX check. The server enforces the same rule (see supabase/migrations).
 */
export function isAllowedEmail(
  email: string | null | undefined,
  allowedDomains: readonly string[] = DEFAULT_ALLOWED_DOMAINS,
): boolean {
  const domain = getEmailDomain(email);
  if (!domain) return false;
  return allowedDomains.some((allowed) => allowed.toLowerCase() === domain);
}
```

#### `src/core/auth/oauth-url.ts`

```ts
/**
 * Reads OAuth redirect parameters from a URL (query string and hash) using
 * plain string parsing, so it behaves the same in browsers and React Native.
 */
export interface OAuthRedirectParams {
  code: string | null;
  error: string | null;
  errorDescription: string | null;
}

function parseParams(part: string): Map<string, string> {
  const params = new Map<string, string>();
  for (const pair of part.split('&')) {
    if (!pair) continue;
    const index = pair.indexOf('=');
    const rawKey = index === -1 ? pair : pair.slice(0, index);
    const rawValue = index === -1 ? '' : pair.slice(index + 1);
    try {
      params.set(
        decodeURIComponent(rawKey.replace(/\+/g, ' ')),
        decodeURIComponent(rawValue.replace(/\+/g, ' ')),
      );
    } catch {
      // ignore malformed pairs
    }
  }
  return params;
}

export function readOAuthRedirect(url: string): OAuthRedirectParams {
  const hashIndex = url.indexOf('#');
  const beforeHash = hashIndex === -1 ? url : url.slice(0, hashIndex);
  const hash = hashIndex === -1 ? '' : url.slice(hashIndex + 1);
  const queryIndex = beforeHash.indexOf('?');
  const query = queryIndex === -1 ? '' : beforeHash.slice(queryIndex + 1);

  const fromQuery = parseParams(query);
  const fromHash = parseParams(hash);
  const read = (key: string) => fromQuery.get(key) ?? fromHash.get(key) ?? null;

  return {
    code: read('code'),
    error: read('error'),
    errorDescription: read('error_description'),
  };
}
```

#### `src/core/errors/app-error.ts`

```ts
import { ERROR_MESSAGES, RETRYABLE_CODES, type ErrorCode } from './codes';

interface AppErrorOptions {
  /** Overrides the default user-facing message for the code. */
  message?: string;
  /** The original error, kept for logging only (never shown to users). */
  cause?: unknown;
  /** Extra context for logs (screen, action, ids). */
  context?: Record<string, unknown>;
}

/**
 * The one error type the UI deals with. Its `message` is always safe to
 * show to users; technical details live in `cause` and `context`.
 */
export class AppError extends Error {
  readonly code: ErrorCode;
  readonly title: string;
  readonly retryable: boolean;
  readonly context: Record<string, unknown>;
  /** Original error for logs (named `original` to avoid clashing with Error.cause). */
  readonly original: unknown;

  constructor(code: ErrorCode, options: AppErrorOptions = {}) {
    const defaults = ERROR_MESSAGES[code];
    super(options.message ?? defaults.message);
    this.name = 'AppError';
    this.code = code;
    this.title = defaults.title;
    this.retryable = RETRYABLE_CODES.has(code);
    this.original = options.cause;
    this.context = options.context ?? {};
  }
}

export const isAppError = (value: unknown): value is AppError => value instanceof AppError;
```

#### `src/core/errors/codes.ts`

```ts
/**
 * Every error the apps can show maps to one of these codes.
 * UI code switches on the code, never on raw error text.
 */
export type ErrorCode =
  | 'AUTH_DOMAIN_RESTRICTED'
  | 'AUTH_CANCELLED'
  | 'AUTH_FAILED'
  | 'SESSION_EXPIRED'
  | 'PERMISSION_DENIED'
  | 'NOT_FOUND'
  | 'VALIDATION'
  | 'NETWORK'
  | 'CONFIG'
  | 'UNKNOWN';

/** Exact wording required by the assignment. */
export const DOMAIN_RESTRICTED_MESSAGE =
  'Access restricted. Please login using your official domain email.';

export const ERROR_MESSAGES: Record<ErrorCode, { title: string; message: string }> = {
  AUTH_DOMAIN_RESTRICTED: { title: 'Access restricted', message: DOMAIN_RESTRICTED_MESSAGE },
  AUTH_CANCELLED: {
    title: 'Sign-in cancelled',
    message: 'You closed the Google window. Try again when you’re ready.',
  },
  AUTH_FAILED: { title: 'Sign-in failed', message: 'We couldn’t sign you in. Please try again.' },
  SESSION_EXPIRED: { title: 'Session expired', message: 'Please sign in again to continue.' },
  PERMISSION_DENIED: { title: 'No access', message: 'You don’t have permission to do that.' },
  NOT_FOUND: { title: 'Not found', message: 'We couldn’t find what you were looking for.' },
  VALIDATION: { title: 'Check your details', message: 'Some of the details aren’t valid.' },
  NETWORK: { title: 'You’re offline', message: 'Check your internet connection and try again.' },
  CONFIG: { title: 'App not configured', message: 'The app is missing its configuration.' },
  UNKNOWN: {
    title: 'Something went wrong',
    message: 'An unexpected error occurred. Please try again.',
  },
};

/** Codes where "Try again" makes sense. */
export const RETRYABLE_CODES: ReadonlySet<ErrorCode> = new Set<ErrorCode>([
  'AUTH_FAILED',
  'NETWORK',
  'UNKNOWN',
]);
```

#### `src/core/errors/index.ts`

```ts
export * from './app-error';
export * from './codes';
export * from './normalize';
export * from './report';
```

#### `src/core/errors/normalize.ts`

```ts
import { AppError, isAppError } from './app-error';
import type { ErrorCode } from './codes';

interface ErrorLike {
  name?: unknown;
  message?: unknown;
  code?: unknown;
  status?: unknown;
}

const asErrorLike = (value: unknown): ErrorLike =>
  typeof value === 'object' && value !== null ? (value as ErrorLike) : {};

const NETWORK_PATTERNS = [
  'failed to fetch',
  'network request failed',
  'networkerror',
  'load failed',
  'fetch failed',
];

/** Picks an error code for any thrown value (Supabase auth, PostgREST, fetch, plain Error). */
export function classifyError(error: unknown): ErrorCode {
  if (isAppError(error)) return error.code;

  const { name, message, code, status } = asErrorLike(error);
  const text = String(message ?? '').toLowerCase();
  const errorCode = String(code ?? '');
  const httpStatus = typeof status === 'number' ? status : null;

  if (NETWORK_PATTERNS.some((pattern) => text.includes(pattern))) return 'NETWORK';
  if (text.includes('access restricted') || text.includes('official domain')) {
    return 'AUTH_DOMAIN_RESTRICTED';
  }

  // Supabase Auth errors
  if (typeof name === 'string' && name.startsWith('Auth')) {
    if (text.includes('refresh token') || text.includes('jwt expired')) return 'SESSION_EXPIRED';
    return 'AUTH_FAILED';
  }

  // PostgREST / Postgres errors
  if (errorCode === '42501' || httpStatus === 401 || httpStatus === 403) return 'PERMISSION_DENIED';
  if (errorCode === 'PGRST116' || httpStatus === 404) return 'NOT_FOUND';
  if (
    errorCode === '23514' ||
    errorCode === '22001' ||
    errorCode === '23502' ||
    httpStatus === 422
  ) {
    return 'VALIDATION';
  }
  if (errorCode === 'PGRST301' || text.includes('jwt expired')) return 'SESSION_EXPIRED';

  return 'UNKNOWN';
}

/** Turns anything that was thrown into an AppError with a safe message. */
export function toAppError(error: unknown, context?: Record<string, unknown>): AppError {
  if (isAppError(error)) return error;
  return new AppError(classifyError(error), { cause: error, context });
}

/**
 * Maps an OAuth redirect error (from ?error=&error_description=) to an AppError.
 * The domain hook's message arrives here when a gmail.com account is rejected.
 */
export function oauthRedirectError(
  error: string | null,
  description: string | null,
): AppError | null {
  if (!error && !description) return null;
  const text = `${error ?? ''} ${description ?? ''}`.toLowerCase();
  if (text.includes('access restricted') || text.includes('official domain')) {
    return new AppError('AUTH_DOMAIN_RESTRICTED', { cause: description });
  }
  if (text.includes('access_denied') || text.includes('cancel')) {
    return new AppError('AUTH_CANCELLED', { cause: description });
  }
  return new AppError('AUTH_FAILED', { cause: description });
}
```

#### `src/core/errors/report.ts`

```ts
import { toAppError } from './normalize';
import type { AppError } from './app-error';

export type ErrorReporter = (error: AppError) => void;

const consoleReporter: ErrorReporter = (error) => {
  // Technical details go to the console only; users see error.message.
  console.error(`[${error.code}] ${error.message}`, {
    context: error.context,
    cause: error.original,
  });
};

let reporter: ErrorReporter = consoleReporter;

/** Swap in Sentry, LogRocket, etc. in one place. */
export function setErrorReporter(next: ErrorReporter): void {
  reporter = next;
}

/** Normalises, reports and returns the error, so callers can `throw reportError(e)`. */
export function reportError(error: unknown, context?: Record<string, unknown>): AppError {
  const appError = toAppError(error, context);
  // Expected outcomes are not reported as failures.
  if (appError.code !== 'AUTH_CANCELLED' && appError.code !== 'AUTH_DOMAIN_RESTRICTED') {
    reporter(appError);
  }
  return appError;
}
```

#### `src/core/format/index.ts`

```ts
/**
 * Small, dependency-free formatters. Written by hand (not Intl) so web
 * browsers and React Native's Hermes engine print exactly the same text.
 * Dates and times are shown in the device's local time.
 */
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const pad = (n: number) => String(n).padStart(2, '0');

function toDate(value: string | number | Date | null | undefined): Date | null {
  if (value === null || value === undefined || value === '') return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

/** 41400 -> "41,400" */
export function formatNumber(value: number): string {
  const sign = value < 0 ? '-' : '';
  return `${sign}${Math.round(Math.abs(value))
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;
}

/** 4.0123 -> "+4.0%", -7.06 -> "-7.1%", null -> "—" */
export function formatChange(change: number | null): string {
  if (change === null || !Number.isFinite(change)) return '—';
  const sign = change > 0 ? '+' : change < 0 ? '-' : '';
  return `${sign}${Math.abs(change).toFixed(1)}%`;
}

/** -> "Dec 14, 2026" */
export function formatDate(value: string | number | Date | null | undefined): string {
  const date = toDate(value);
  if (!date) return '—';
  return `${MONTHS[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
}

/** -> "17:30" */
export function formatTime(value: string | number | Date | null | undefined): string {
  const date = toDate(value);
  if (!date) return '—';
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

/** -> "Dec 14, 2026 · 17:30" */
export function formatDateTime(value: string | number | Date | null | undefined): string {
  const date = toDate(value);
  if (!date) return '—';
  return `${formatDate(date)} · ${formatTime(date)}`;
}

/** A calendar day from the database ("2026-12-14") -> "Dec 14". No time-zone shifting. */
export function formatIsoDay(isoDay: string): string {
  const [y, m, d] = isoDay.split('-').map(Number);
  if (!y || !m || !d) return '—';
  return `${MONTHS[m - 1]} ${d}`;
}

/** "2026-12-14" -> "Mon" */
export function weekdayOf(isoDay: string): string {
  const [y, m, d] = isoDay.split('-').map(Number);
  if (!y || !m || !d) return '—';
  return WEEKDAYS[new Date(Date.UTC(y, m - 1, d)).getUTCDay()]!;
}

/** Milliseconds ago -> "just now", "30 sec ago", "5 min ago", "3 h ago", "2 d ago" */
export function formatRelative(from: string | number | Date, now: number = Date.now()): string {
  const date = toDate(from);
  if (!date) return '—';
  const seconds = Math.max(0, Math.round((now - date.getTime()) / 1000));
  if (seconds < 10) return 'just now';
  if (seconds < 60) return `${seconds} sec ago`;
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} h ago`;
  return `${Math.round(hours / 24)} d ago`;
}

/** 45 -> "45 min", 65 -> "1 h 5 min", 120 -> "2 h" */
export function formatDuration(minutes: number): string {
  const total = Math.max(0, Math.round(minutes));
  if (total < 60) return `${total} min`;
  const h = Math.floor(total / 60);
  const m = total % 60;
  return m ? `${h} h ${m} min` : `${h} h`;
}
```

#### `src/core/index.ts`

```ts
export * from './auth/constants';
export * from './auth/domain';
export * from './auth/oauth-url';
export * from './errors';
export * from './format';
export * from './types';
```

#### `src/core/types/index.ts`

```ts
/**
 * Row types, mirroring the Supabase tables (see supabase/migrations).
 * Every value comes from the database: nothing here is sample data.
 */

export type AppRole = 'admin' | 'user';

/** How an account signs in: Google, or email + password (demo accounts only). */
export type SignInProvider = 'google' | 'email' | (string & {});

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  provider: SignInProvider;
  role: AppRole;
  is_demo: boolean;
  sign_in_count: number;
  created_at: string;
  last_sign_in_at: string | null;
}

/** One real sign-in, written by a database trigger. */
export interface SignInEvent {
  id: number;
  user_id: string;
  provider: SignInProvider;
  created_at: string;
  /** Present when an admin lists everyone's sign-ins. */
  profile?: Pick<Profile, 'full_name' | 'email' | 'avatar_url'> | null;
}

export interface DailyCount {
  /** YYYY-MM-DD in the time zone the stats were computed for. */
  date: string;
  count: number;
}

/** Team-wide numbers from the `workspace_stats` database function. */
export interface WorkspaceStats {
  members: number;
  admins: number;
  newMembers7d: number;
  activeToday: number;
  signInsToday: number;
  signIns7d: number;
  signInsPrev7d: number;
  daily: DailyCount[];
  timeZone: string;
  generatedAt: string;
}

export const PROFILE_COLUMNS =
  'id, email, full_name, avatar_url, provider, role, is_demo, sign_in_count, created_at, last_sign_in_at';
export const SIGN_IN_COLUMNS = 'id, user_id, provider, created_at';

export const ROLE_LABEL: Record<AppRole, string> = { admin: 'Admin', user: 'User' };

export function providerLabel(provider: SignInProvider | null | undefined): string {
  if (provider === 'google') return 'Google';
  if (provider === 'email') return 'Email';
  return provider ? provider.charAt(0).toUpperCase() + provider.slice(1) : '—';
}

export const isAdmin = (profile: Pick<Profile, 'role'> | null | undefined): boolean =>
  profile?.role === 'admin';

/** Name to show: the saved name, else the part of the email before "@". */
export function displayName(
  profile: Pick<Profile, 'full_name' | 'email'> | null | undefined,
): string {
  const name = profile?.full_name?.trim();
  if (name) return name;
  return profile?.email.split('@')[0] ?? '';
}

/** "Jane Doe" -> "Jane"; falls back to the email's local part. */
export function firstName(
  profile: Pick<Profile, 'full_name' | 'email'> | null | undefined,
): string {
  const name = profile?.full_name?.trim();
  if (name) return name.split(/\s+/)[0]!;
  return profile?.email.split('@')[0] ?? 'there';
}

/** "Jane Doe" -> "JD", "jane@hbplus.fit" -> "JA" */
export function initials(nameOrEmail: string | null | undefined): string {
  const value = (nameOrEmail ?? '').trim();
  if (!value) return '?';
  const words = value.split(/\s+/).filter(Boolean);
  if (words.length >= 2) return `${words[0]![0]}${words[1]![0]}`.toUpperCase();
  return value.slice(0, 2).toUpperCase();
}

export const FULL_NAME_MIN = 2;
export const FULL_NAME_MAX = 80;

/** Same limits as the CHECK constraint on public.profiles.full_name. */
export function validateFullName(value: string): string | undefined {
  const name = value.trim();
  if (name.length < FULL_NAME_MIN) return 'Enter your name (at least 2 characters).';
  if (name.length > FULL_NAME_MAX) return `Keep it under ${FULL_NAME_MAX} characters.`;
  return undefined;
}
```

**Check**

```bash
bun run typecheck
```

**Commit**

```bash
git add -A
git commit -m "feat(core): add domain rule, error model, formatters and types"
git push
```

### Step 3: `feat(core): add dashboard logic, navigation and theme tokens`

Adds the dashboard logic (percent change, greeting, chart scaling, member search, stats parsing), the navigation map and the colour and spacing tokens.

**Files in this step:**

- `src/core/activity/index.ts`
- `src/core/index.ts` _(updated)_
- `src/core/navigation/index.ts`
- `src/core/theme/index.ts`

#### `src/core/activity/index.ts`

```ts
/**
 * Pure helpers for the dashboard: turning database rows into what the
 * screens show. No React, no Supabase, so everything here is unit-tested.
 */
import { AppError } from '../errors';
import type { AppRole, DailyCount, Profile, WorkspaceStats } from '../types';

/** % change from `previous` to `current`; null when there is nothing to compare with. */
export function percentChange(current: number, previous: number): number | null {
  if (!Number.isFinite(current) || !Number.isFinite(previous) || previous <= 0) return null;
  return ((current - previous) / previous) * 100;
}

/** "Good morning" / "Good afternoon" / "Good evening", in the device's local time. */
export function greeting(date: Date = new Date()): string {
  const hour = date.getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

/**
 * Scales values to whole dot rows for the dot charts: the largest value
 * fills `rows`, any non-zero value shows at least one dot, zero shows none.
 */
export function scaleToLevels(values: readonly number[], rows: number): number[] {
  const max = Math.max(0, ...values);
  if (max === 0) return values.map(() => 0);
  return values.map((value) => (value <= 0 ? 0 : Math.max(1, Math.round((value / max) * rows))));
}

/** The day with the most sign-ins (the latest one on a tie), or null if there were none. */
export function busiestDay(daily: readonly DailyCount[]): DailyCount | null {
  let best: DailyCount | null = null;
  for (const day of daily) {
    if (day.count > 0 && (!best || day.count >= best.count)) best = day;
  }
  return best;
}

/** Time left on the current access token. `expiresAt` is in seconds (as Supabase gives it). */
export function sessionTimeLeft(
  expiresAt: number | null | undefined,
  now: number = Date.now(),
): { minutes: number; expired: boolean } {
  if (!expiresAt) return { minutes: 0, expired: true };
  const minutes = Math.floor((expiresAt * 1000 - now) / 60000);
  return { minutes: Math.max(0, minutes), expired: minutes <= 0 };
}

/** The device's IANA time zone (e.g. "Asia/Kolkata"), so "today" means the user's today. */
export function deviceTimeZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  } catch {
    return 'UTC';
  }
}

export type RoleFilter = 'all' | AppRole;

/** Users page: filter by role and by a search on name or email. Most recent sign-in first. */
export function filterMembers(
  members: readonly Profile[],
  query: string,
  role: RoleFilter = 'all',
): Profile[] {
  const q = query.trim().toLowerCase();
  return members
    .filter((m) => role === 'all' || m.role === role)
    .filter(
      (m) =>
        !q || m.email.toLowerCase().includes(q) || (m.full_name ?? '').toLowerCase().includes(q),
    )
    .sort((a, b) => (b.last_sign_in_at ?? '').localeCompare(a.last_sign_in_at ?? ''));
}

const toInt = (value: unknown): number => {
  const n = Number(value);
  return Number.isFinite(n) ? Math.max(0, Math.round(n)) : 0;
};

/** Validates the JSON from `workspace_stats` once, at the edge. */
export function parseWorkspaceStats(raw: unknown): WorkspaceStats {
  if (!raw || typeof raw !== 'object' || !Array.isArray((raw as { daily?: unknown }).daily)) {
    throw new AppError('UNKNOWN', { context: { op: 'parseWorkspaceStats' } });
  }
  const r = raw as Record<string, unknown> & { daily: unknown[] };
  return {
    members: toInt(r.members),
    admins: toInt(r.admins),
    newMembers7d: toInt(r.new_members_7d),
    activeToday: toInt(r.active_today),
    signInsToday: toInt(r.sign_ins_today),
    signIns7d: toInt(r.sign_ins_7d),
    signInsPrev7d: toInt(r.sign_ins_prev_7d),
    daily: r.daily
      .filter(
        (d): d is { date: string; count: unknown } =>
          typeof (d as { date?: unknown })?.date === 'string',
      )
      .map((d) => ({ date: d.date, count: toInt(d.count) })),
    timeZone: typeof r.timezone === 'string' ? r.timezone : 'UTC',
    generatedAt: typeof r.generated_at === 'string' ? r.generated_at : new Date().toISOString(),
  };
}
```

#### `src/core/index.ts` (updated)

```ts
/**
 * Platform-agnostic core: no React, no React Native, no Supabase.
 * Everything here is pure TypeScript and unit-tested with `bun test`.
 */
export * from './activity';
export * from './auth/constants';
export * from './auth/domain';
export * from './auth/oauth-url';
export * from './errors';
export * from './format';
export * from './navigation';
export * from './theme';
export * from './types';
```

#### `src/core/navigation/index.ts`

```ts
/**
 * The dashboard's sections, defined once. Web shows them in the sidebar;
 * iOS/Android show them as bottom tabs.
 */
export type NavId = 'overview' | 'users' | 'settings';

export type NavSection = 'main' | 'account';

export interface NavItem {
  id: NavId;
  label: string;
  description: string;
  section: NavSection;
  /** Route path (Expo Router). */
  path: '/dashboard' | '/users' | '/settings';
  adminOnly?: boolean;
}

export const NAV_ITEMS: readonly NavItem[] = [
  {
    id: 'overview',
    label: 'Overview',
    description: 'Your account and team activity',
    section: 'main',
    path: '/dashboard',
  },
  {
    id: 'users',
    label: 'Users',
    description: 'Members and roles',
    section: 'main',
    path: '/users',
    adminOnly: true,
  },
  {
    id: 'settings',
    label: 'Settings',
    description: 'Profile, appearance and log out',
    section: 'account',
    path: '/settings',
  },
];

export const NAV_SECTION_LABEL: Record<NavSection, string> = {
  main: 'Dashboard',
  account: 'Account',
};

export function navItemsFor(isAdmin: boolean): NavItem[] {
  return NAV_ITEMS.filter((item) => !item.adminOnly || isAdmin);
}
```

#### `src/core/theme/index.ts`

```ts
/**
 * Design tokens: shades of black, warm white and one vibrant blue.
 * Solid colours only (no gradients). Small radii for a crisp, minimal look.
 */
export const palette = {
  light: {
    background: '#FAF8F4',
    foreground: '#0B0B0C',
    card: '#FFFDF9',
    primary: '#1F6BFF',
    primaryForeground: '#FFFFFF',
    primarySoft: '#E8EFFF',
    secondary: '#F1EDE6',
    muted: '#F1EDE6',
    mutedForeground: '#6B665E',
    border: '#E6E0D6',
    dotEmpty: '#E6E0D6',
    overlay: 'rgba(11, 11, 12, 0.4)',
  },
  dark: {
    background: '#0A0A0A',
    foreground: '#F6F3EE',
    card: '#121212',
    primary: '#1F6BFF',
    primaryForeground: '#FFFFFF',
    primarySoft: '#14213D',
    secondary: '#1C1C1C',
    muted: '#1A1A1A',
    mutedForeground: '#A8A29A',
    border: '#262626',
    dotEmpty: '#2A2A2A',
    overlay: 'rgba(0, 0, 0, 0.6)',
  },
} as const;

export type ColorScheme = keyof typeof palette;
export type ThemeColors = { [K in keyof (typeof palette)['light']]: string };

/** Corner radii in px: a little curve, never pill-shaped. Buttons use `md`. */
export const radius = { sm: 4, md: 6, lg: 8, full: 999 } as const;

/** Breakpoints for responsive layouts (window width in px). */
export const breakpoints = { tablet: 768, desktop: 1024 } as const;

/** Manrope everywhere: one bundled file per weight (assets/fonts). */
export const fontFamily = {
  regular: 'Manrope-Regular',
  medium: 'Manrope-Medium',
  semibold: 'Manrope-SemiBold',
  bold: 'Manrope-Bold',
  extrabold: 'Manrope-ExtraBold',
} as const;

export type FontWeight = keyof typeof fontFamily;

export const fontSize = {
  xs: 12,
  sm: 14,
  base: 16,
  lg: 18,
  xl: 20,
  '2xl': 24,
  '3xl': 30,
  '4xl': 36,
  '5xl': 48,
} as const;
```

**Check**

```bash
bun run typecheck
```

**Commit**

```bash
git add -A
git commit -m "feat(core): add dashboard logic, navigation and theme tokens"
git push
```

### Step 4: `test(core): cover the domain rule, errors and dashboard logic`

Adds the unit tests for everything in `src/core`.

**Files in this step:**

- `tests/activity.test.ts`
- `tests/auth.test.ts`
- `tests/errors.test.ts`

#### `tests/activity.test.ts`

```ts
import { describe, expect, it } from 'bun:test';
import {
  AppError,
  busiestDay,
  displayName,
  filterMembers,
  firstName,
  formatChange,
  formatDate,
  formatDateTime,
  formatDuration,
  formatIsoDay,
  formatNumber,
  formatRelative,
  greeting,
  initials,
  navItemsFor,
  parseWorkspaceStats,
  percentChange,
  providerLabel,
  scaleToLevels,
  sessionTimeLeft,
  validateFullName,
  weekdayOf,
  type Profile,
} from '../src/core';

// Local-time output depends on the machine's time zone: pin it so the tests pass anywhere.
process.env.TZ = 'UTC';

const member = (over: Partial<Profile>): Profile => ({
  id: 'id',
  email: 'a@hbplus.fit',
  full_name: null,
  avatar_url: null,
  provider: 'google',
  role: 'user',
  is_demo: false,
  sign_in_count: 0,
  created_at: '2026-12-01T00:00:00Z',
  last_sign_in_at: null,
  ...over,
});

describe('percentChange', () => {
  it('compares with the previous period', () => {
    expect(percentChange(12, 10)).toBeCloseTo(20);
    expect(percentChange(5, 10)).toBeCloseTo(-50);
  });
  it('is null when there is nothing to compare with', () => {
    expect(percentChange(4, 0)).toBeNull();
    expect(percentChange(Number.NaN, 3)).toBeNull();
  });
});

describe('greeting', () => {
  it('follows the time of day', () => {
    expect(greeting(new Date('2026-12-19T08:00:00Z'))).toBe('Good morning');
    expect(greeting(new Date('2026-12-19T13:00:00Z'))).toBe('Good afternoon');
    expect(greeting(new Date('2026-12-19T20:00:00Z'))).toBe('Good evening');
  });
});

describe('scaleToLevels', () => {
  it('fills the rows for the largest value and keeps small values visible', () => {
    expect(scaleToLevels([0, 1, 5, 10], 8)).toEqual([0, 1, 4, 8]);
  });
  it('is all zero when there is no activity', () => {
    expect(scaleToLevels([0, 0, 0], 8)).toEqual([0, 0, 0]);
  });
});

describe('busiestDay', () => {
  it('returns the day with the most sign-ins', () => {
    const daily = [
      { date: '2026-12-17', count: 2 },
      { date: '2026-12-18', count: 5 },
      { date: '2026-12-19', count: 1 },
    ];
    expect(busiestDay(daily)?.date).toBe('2026-12-18');
  });
  it('is null without activity', () => {
    expect(busiestDay([{ date: '2026-12-19', count: 0 }])).toBeNull();
  });
});

describe('sessionTimeLeft', () => {
  const now = Date.parse('2026-12-19T10:00:00Z');
  it('counts minutes until the token expires', () => {
    expect(sessionTimeLeft(now / 1000 + 45 * 60, now)).toEqual({ minutes: 45, expired: false });
  });
  it('reports expired tokens', () => {
    expect(sessionTimeLeft(now / 1000 - 10, now).expired).toBe(true);
    expect(sessionTimeLeft(undefined, now).expired).toBe(true);
  });
});

describe('filterMembers', () => {
  const members = [
    member({
      id: '1',
      email: 'ada@hbplus.fit',
      full_name: 'Ada Admin',
      role: 'admin',
      last_sign_in_at: '2026-12-18T10:00:00Z',
    }),
    member({
      id: '2',
      email: 'uma@hbplus.fit',
      full_name: 'Uma User',
      last_sign_in_at: '2026-12-19T10:00:00Z',
    }),
    member({ id: '3', email: 'new@hbplus.fit' }),
  ];
  it('sorts by most recent sign-in', () => {
    expect(filterMembers(members, '').map((m) => m.id)).toEqual(['2', '1', '3']);
  });
  it('filters by role and search text', () => {
    expect(filterMembers(members, '', 'admin').map((m) => m.id)).toEqual(['1']);
    expect(filterMembers(members, 'UMA').map((m) => m.id)).toEqual(['2']);
    expect(filterMembers(members, 'new@').map((m) => m.id)).toEqual(['3']);
  });
});

describe('parseWorkspaceStats', () => {
  it('maps the database JSON', () => {
    const stats = parseWorkspaceStats({
      members: 3,
      admins: '1',
      new_members_7d: 2,
      active_today: 2,
      sign_ins_today: 4,
      sign_ins_7d: 9,
      sign_ins_prev_7d: 6,
      daily: [{ date: '2026-12-19', count: '4' }],
      timezone: 'Asia/Kolkata',
      generated_at: '2026-12-19T10:00:00Z',
    });
    expect(stats.admins).toBe(1);
    expect(stats.daily).toEqual([{ date: '2026-12-19', count: 4 }]);
    expect(stats.timeZone).toBe('Asia/Kolkata');
  });
  it('rejects anything else with an AppError', () => {
    expect(() => parseWorkspaceStats(null)).toThrow(AppError);
    expect(() => parseWorkspaceStats({ members: 1 })).toThrow(AppError);
  });
});

describe('profile helpers', () => {
  it('names people', () => {
    expect(displayName(member({ full_name: '  Jane Doe ' }))).toBe('Jane Doe');
    expect(displayName(member({ email: 'jane@hbplus.fit' }))).toBe('jane');
    expect(firstName(member({ full_name: 'Jane Doe' }))).toBe('Jane');
    expect(initials('Jane Doe')).toBe('JD');
    expect(initials('jane@hbplus.fit')).toBe('JA');
  });
  it('labels providers', () => {
    expect(providerLabel('google')).toBe('Google');
    expect(providerLabel('email')).toBe('Email');
    expect(providerLabel(null)).toBe('—');
  });
  it('validates names like the database does', () => {
    expect(validateFullName(' J ')).toBeDefined();
    expect(validateFullName('x'.repeat(81))).toBeDefined();
    expect(validateFullName('Jane')).toBeUndefined();
  });
  it('shows Users only to admins', () => {
    expect(navItemsFor(false).map((i) => i.id)).toEqual(['overview', 'settings']);
    expect(navItemsFor(true).map((i) => i.id)).toEqual(['overview', 'users', 'settings']);
  });
});

describe('formatters', () => {
  it('formats numbers and changes', () => {
    expect(formatNumber(41400)).toBe('41,400');
    expect(formatChange(4.0123)).toBe('+4.0%');
    expect(formatChange(-7.06)).toBe('-7.1%');
    expect(formatChange(null)).toBe('—');
  });
  it('formats dates and times', () => {
    expect(formatDate('2026-12-14T09:30:00Z')).toBe('Dec 14, 2026');
    expect(formatDateTime('2026-12-14T09:30:00Z')).toBe('Dec 14, 2026 · 09:30');
    expect(formatDate(null)).toBe('—');
    expect(formatIsoDay('2026-12-14')).toBe('Dec 14');
    expect(weekdayOf('2026-12-14')).toBe('Mon');
  });
  it('formats relative times and durations', () => {
    const now = Date.parse('2026-12-19T10:00:00Z');
    expect(formatRelative(now - 5_000, now)).toBe('just now');
    expect(formatRelative(now - 5 * 60_000, now)).toBe('5 min ago');
    expect(formatRelative('2026-12-17T10:00:00Z', now)).toBe('2 d ago');
    expect(formatDuration(45)).toBe('45 min');
    expect(formatDuration(65)).toBe('1 h 5 min');
    expect(formatDuration(120)).toBe('2 h');
  });
});
```

#### `tests/auth.test.ts`

```ts
import { describe, expect, it } from 'bun:test';
import {
  getEmailDomain,
  isAllowedEmail,
  parseAllowedDomains,
  readOAuthRedirect,
} from '../src/core';

describe('isAllowedEmail', () => {
  it('allows the official domain', () => {
    expect(isAllowedEmail('example@hbplus.fit')).toBe(true);
  });

  it('is case- and whitespace-insensitive', () => {
    expect(isAllowedEmail('  Example@HBPLUS.fit ')).toBe(true);
  });

  it('rejects other domains', () => {
    expect(isAllowedEmail('example@gmail.com')).toBe(false);
  });

  it('rejects look-alike domains that only end with the allowed text', () => {
    expect(isAllowedEmail('attacker@evilhbplus.fit')).toBe(false);
  });

  it('rejects subdomains unless listed', () => {
    expect(isAllowedEmail('a@mail.hbplus.fit')).toBe(false);
    expect(isAllowedEmail('a@mail.hbplus.fit', ['mail.hbplus.fit'])).toBe(true);
  });

  it('rejects malformed or empty input', () => {
    for (const bad of ['', 'hbplus.fit', '@hbplus.fit', 'a@b@hbplus.fit', null, undefined]) {
      expect(isAllowedEmail(bad)).toBe(false);
    }
  });

  it('extracts the lower-cased domain', () => {
    expect(getEmailDomain('A@HbPlus.Fit')).toBe('hbplus.fit');
  });
});

describe('parseAllowedDomains', () => {
  it('splits, trims and strips a leading @', () => {
    expect(parseAllowedDomains(' @hbplus.fit, Example.com ,')).toEqual([
      'hbplus.fit',
      'example.com',
    ]);
  });

  it('falls back to the default list', () => {
    expect(parseAllowedDomains(undefined)).toEqual(['hbplus.fit']);
  });
});

describe('readOAuthRedirect', () => {
  it('reads the code from the query string', () => {
    expect(readOAuthRedirect('hbplus://auth/callback?code=abc123').code).toBe('abc123');
  });

  it('reads and decodes errors from the query string', () => {
    const result = readOAuthRedirect(
      'https://app.example/auth/callback?error=server_error&error_description=Access+restricted.+Please+login',
    );
    expect(result.error).toBe('server_error');
    expect(result.errorDescription).toBe('Access restricted. Please login');
  });

  it('reads errors from the hash', () => {
    const result = readOAuthRedirect(
      'hbplus://auth/callback#error=access_denied&error_description=User%20cancelled',
    );
    expect(result.error).toBe('access_denied');
    expect(result.errorDescription).toBe('User cancelled');
  });

  it('returns nulls when nothing is present', () => {
    expect(readOAuthRedirect('https://app.example/auth/callback')).toEqual({
      code: null,
      error: null,
      errorDescription: null,
    });
  });
});
```

#### `tests/errors.test.ts`

```ts
import { describe, expect, it, mock } from 'bun:test';
import {
  AppError,
  DOMAIN_RESTRICTED_MESSAGE,
  classifyError,
  oauthRedirectError,
  reportError,
  setErrorReporter,
  toAppError,
  type ErrorCode,
} from '../src/core';

describe('AppError', () => {
  it('uses the default message and title for its code', () => {
    const error = new AppError('AUTH_DOMAIN_RESTRICTED');
    expect(error.message).toBe(DOMAIN_RESTRICTED_MESSAGE);
    expect(error.title).toBe('Access restricted');
    expect(error.retryable).toBe(false);
  });

  it('marks network errors as retryable', () => {
    expect(new AppError('NETWORK').retryable).toBe(true);
  });
});

describe('classifyError', () => {
  it.each([
    [new TypeError('Failed to fetch'), 'NETWORK'],
    [new TypeError('Network request failed'), 'NETWORK'],
    [{ code: '42501', message: 'permission denied for table orders' }, 'PERMISSION_DENIED'],
    [
      { code: 'PGRST116', message: 'JSON object requested, multiple (or no) rows returned' },
      'NOT_FOUND',
    ],
    [{ code: '23514', message: 'new row violates check constraint' }, 'VALIDATION'],
    [
      { name: 'AuthApiError', message: 'Invalid Refresh Token: Refresh Token Not Found' },
      'SESSION_EXPIRED',
    ],
    [{ name: 'AuthApiError', message: 'Unable to exchange external code' }, 'AUTH_FAILED'],
    [
      new Error('Access restricted. Please login using your official domain email.'),
      'AUTH_DOMAIN_RESTRICTED',
    ],
    ['something odd', 'UNKNOWN'],
  ])('%o -> %s', (input, expected) => {
    expect(classifyError(input)).toBe(expected as ErrorCode);
  });
});

describe('toAppError', () => {
  it('keeps the original error for logs but a safe message for users', () => {
    const raw = { code: '42501', message: 'permission denied for table orders' };
    const error = toAppError(raw, { screen: 'orders' });
    expect(error.code).toBe('PERMISSION_DENIED');
    expect(error.message).not.toContain('table');
    expect(error.original).toBe(raw);
    expect(error.context).toEqual({ screen: 'orders' });
  });

  it('passes AppErrors through unchanged', () => {
    const error = new AppError('NOT_FOUND');
    expect(toAppError(error)).toBe(error);
  });
});

describe('oauthRedirectError', () => {
  it('maps the database hook rejection to the required message', () => {
    const error = oauthRedirectError(
      'server_error',
      'Access restricted. Please login using your official domain email.',
    );
    expect(error?.code).toBe('AUTH_DOMAIN_RESTRICTED');
    expect(error?.message).toBe(DOMAIN_RESTRICTED_MESSAGE);
  });

  it('detects cancellation', () => {
    expect(oauthRedirectError('access_denied', null)?.code).toBe('AUTH_CANCELLED');
  });

  it('returns null without an error', () => {
    expect(oauthRedirectError(null, null)).toBeNull();
  });
});

describe('reportError', () => {
  it('sends unexpected errors to the reporter and skips expected ones', () => {
    const spy = mock(() => undefined);
    setErrorReporter(spy);
    reportError(new TypeError('Failed to fetch'));
    reportError(new AppError('AUTH_CANCELLED'));
    expect(spy).toHaveBeenCalledTimes(1);
    expect((spy.mock.calls[0] as unknown[])[0]).toMatchObject({ code: 'NETWORK' });
  });
});
```

**Check**

```bash
bun test   # 50 pass, 0 fail
```

**Commit**

```bash
git add -A
git commit -m "test(core): cover the domain rule, errors and dashboard logic"
git push
```

---

## Part 5: Backend (Supabase)

Steps 5–10 only **add files** (the database schema, security rules and tests). Right after Step 10 you'll create your Supabase project and send all of it there in one go (Setup A–E).

### Step 5: `chore(supabase): add Supabase project config`

Adds the Supabase project config. You don't need to run `supabase init`: just create these files.

**Files in this step:**

- `supabase/.env.example`
- `supabase/README.md`
- `supabase/config.jsonc`
- `supabase/seed.sql`

#### `supabase/.env.example`

```text
# Used by the Supabase CLI for local development (supabase start).
# Copy to supabase/.env and fill in. Never commit the real file.
# Create these in Google Cloud -> Google Auth Platform -> Clients (Web application).
SUPABASE_AUTH_EXTERNAL_GOOGLE_CLIENT_ID=your-web-client-id.apps.googleusercontent.com
SUPABASE_AUTH_EXTERNAL_GOOGLE_SECRET=your-web-client-secret
```

#### `supabase/README.md`

````markdown
# Supabase

This directory holds the local configuration for your Supabase project, along with the migrations, functions, and seed data you add over time. Commit it to version control, but leave out local CLI state such as `.temp/` and any file with secrets, like `functions/.env`.

Run `supabase --help` to see what the CLI can do, or read the [local development guide](https://supabase.com/docs/guides/local-development).

[Supabase](https://supabase.com) is an open source Postgres development platform.
````

#### `supabase/config.jsonc`

```jsonc
{
  "$schema": "https://supabase.com/schemas/config/v1.json",
  // For detailed configuration reference documentation, visit:
  // https://supabase.com/docs/guides/local-development/cli/config
  // A string used to distinguish different Supabase projects on the same host. Defaults to the
  // working directory name when running `supabase init`.
  "project_id": "hbplus-auth",

  "api": {
    "enabled": true,
    // Port to use for the API URL.
    "port": 54321,
    // Schemas to expose in your API. Tables, views and stored procedures in this schema will get API
    // endpoints. `public` and `graphql_public` schemas are included by default.
    "schemas": ["public", "graphql_public"],
    // Extra schemas to add to the search_path of every request.
    "extra_search_path": ["public", "extensions"],
    // The maximum number of rows returned from a view, table, or stored procedure. Limits payload size
    // for accidental or malicious requests.
    "max_rows": 1000,
    // The maximum number of connections in the local PostgREST database pool. Left unset, the default
    // pool size is unchanged.
    // "db_pool": 10,
    // Controls whether new tables, views, sequences and functions created in the `public` schema by
    // `postgres` are reachable through the Data API roles (`anon`, `authenticated`, `service_role`)
    // without explicit GRANTs, matching the cloud default. Set to `false` to require explicit GRANTs
    // instead. Left unset, a fresh project falls back to `true`.
    // "auto_expose_new_tables": true,

    "tls": {
      // Enable HTTPS endpoints locally using a self-signed certificate.
      "enabled": false,
      // Paths to self-signed certificate pair.
      // "cert_path": "../certs/my-cert.pem",
      // "key_path": "../certs/my-key.pem",
    }
  },

  "db": {
    // Port to use for the local database URL.
    "port": 54322,
    // Port used by db diff command to initialize the shadow database.
    "shadow_port": 54320,
    // Maximum amount of time to wait for health check when starting the local database.
    "health_timeout": "2m",
    // The database major version to use. This has to be the same as your remote database's. Run `SHOW
    // server_version;` on the remote database to check.
    "major_version": 17,
    // OrioleDB version to use as the Postgres storage engine. Leave empty to use the default engine.
    "orioledb_version": "",

    "pooler": {
      "enabled": false,
      // Port to use for the local connection pooler.
      "port": 54329,
      // Specifies when a server connection can be reused by other clients.
      // Configure one of the supported pooler modes: `transaction`, `session`.
      "pool_mode": "transaction",
      // How many server connections to allow per user/database pair.
      "default_pool_size": 20,
      // Maximum number of client connections allowed.
      "max_client_conn": 100
    },

    // "vault": {
    //   "secret_key": "env(SECRET_VALUE)"
    // },

    "migrations": {
      // If disabled, migrations will be skipped during a db push or reset.
      "enabled": true,
      // Specifies an ordered list of schema files, directories, or glob patterns that describe your database.
      // Supports paths relative to supabase directory: "./schemas/*.sql", "./database".
      "schema_paths": []
    },

    "seed": {
      // If enabled, seeds the database after migrations during a db reset.
      "enabled": true,
      // Specifies an ordered list of seed files to load during db reset.
      // Supports glob patterns relative to supabase directory: "./seeds/*.sql"
      "sql_paths": ["./seed.sql"]
    },

    "network_restrictions": {
      // Enable management of network restrictions.
      "enabled": false,
      // List of IPv4 CIDR blocks allowed to connect to the database.
      // Defaults to allow all IPv4 connections. Set empty array to block all IPs.
      "allowed_cidrs": ["0.0.0.0/0"],
      // List of IPv6 CIDR blocks allowed to connect to the database.
      // Defaults to allow all IPv6 connections. Set empty array to block all IPs.
      "allowed_cidrs_v6": ["::/0"]
    },

    // Uncomment to reject non-secure connections to the database.
    // "ssl_enforcement": {
    //   "enabled": true
    // },
  },

  "realtime": {
    "enabled": true,
    // Bind realtime via either IPv4 or IPv6. (default: IPv4)
    // "ip_version": "IPv6",
    // The maximum length in bytes of HTTP request headers. (default: 4096)
    // "max_header_length": 4096,
  },

  "studio": {
    "enabled": true,
    // Port to use for Supabase Studio.
    "port": 54323,
    // External URL of the API server that frontend connects to.
    "api_url": "http://127.0.0.1",
    // OpenAI API Key to use for Supabase AI in the Supabase Studio.
    "openai_api_key": "env(OPENAI_API_KEY)"
  },

  // Email testing server. Emails sent with the local dev setup are not actually sent - rather, they
  // are monitored, and you can view the emails that would have been sent from the web interface.
  "local_smtp": {
    "enabled": true,
    // Port to use for the email testing server web interface.
    "port": 54324,
    // Uncomment to expose additional ports for testing user applications that send emails.
    // "smtp_port": 54325,
    // "pop3_port": 54326,
    // "admin_email": "admin@email.com",
    // "sender_name": "Admin",
  },

  "storage": {
    "enabled": true,
    // The maximum file size allowed (e.g. "5MB", "500KB").
    "file_size_limit": "50MiB",

    // Uncomment to configure local storage buckets
    // "buckets": {
    //   "images": {
    //     "public": false,
    //     "file_size_limit": "50MiB",
    //     "allowed_mime_types": ["image/png", "image/jpeg"],
    //     "objects_path": "./images"
    //   }
    // },

    // Allow connections via S3 compatible clients
    "s3_protocol": {
      "enabled": true
    },

    // Image transformation API is available to Supabase Pro plan.
    // "image_transformation": {
    //   "enabled": true
    // },

    // Store analytical data in S3 for running ETL jobs over Iceberg Catalog
    // This feature is only available on the hosted platform.
    "analytics": {
      "enabled": false,
      "max_namespaces": 5,
      "max_tables": 10,
      "max_catalogs": 2,

      // Analytics Buckets is available to Supabase Pro plan.
      // "buckets": {
      //   "my-warehouse": {}
      // },
    },

    // Store vector embeddings in S3 for large and durable datasets
    "vector": {
      "enabled": true,
      "max_buckets": 10,
      "max_indexes": 5,

      // Vector Buckets is available to Supabase Pro plan.
      // "buckets": {
      //   "documents-openai": {}
      // },
    }
  },

  "auth": {
    "enabled": true,
    // The base URL of your website. Used as an allow-list for redirects and for constructing URLs used
    // in emails.
    "site_url": "http://localhost:8081",
    // The public URL that Auth serves on. Defaults to the API external URL with `/auth/v1` appended.
    // "external_url": "",
    // A list of *exact* URLs that auth providers are permitted to redirect to post authentication.
    // Web (Expo dev server) + mobile deep links (custom scheme `hbplus` in app.json, and Expo Go).
    // Add your Netlify URL in the hosted dashboard: Authentication -> URL Configuration.
    "additional_redirect_urls": [
      "http://localhost:8081/auth/callback",
      "hbplus://auth/callback",
      "exp://**"
    ],
    // How long tokens are valid for, in seconds. Defaults to 3600 (1 hour), maximum 604,800 (1 week).
    "jwt_expiry": 3600,
    // JWT issuer URL. If not set, defaults to auth.external_url.
    // "jwt_issuer": "",
    // Path to JWT signing key. DO NOT commit your signing keys file to git.
    // "signing_keys_path": "./signing_keys.json",
    // If disabled, the refresh token will never expire.
    "enable_refresh_token_rotation": true,
    // Allows refresh tokens to be reused after expiry, up to the specified interval in seconds.
    // Requires enable_refresh_token_rotation = true.
    "refresh_token_reuse_interval": 10,
    // Allow/disallow new user signups to your project. Existing users can still sign in.
    "enable_signup": true,
    // Allow/disallow anonymous sign-ins to your project.
    "enable_anonymous_sign_ins": false,
    // Allow/disallow testing manual linking of accounts
    "enable_manual_linking": false,
    // Passwords shorter than this value will be rejected as weak. Minimum 6, recommended 8 or more.
    "minimum_password_length": 10,
    // Passwords that do not meet the following requirements will be rejected as weak. Supported values
    // are: `letters_digits`, `lower_upper_letters_digits`, `lower_upper_letters_digits_symbols`
    "password_requirements": "lower_upper_letters_digits",

    // Configure passkey sign-ins.
    // "passkey": {
    //   "enabled": false
    // },

    // Configure WebAuthn relying party settings (required when passkey is enabled).
    // "webauthn": {
    //   "rp_display_name": "Supabase",
    //   "rp_id": "localhost",
    //   "rp_origins": ["http://127.0.0.1:3000"]
    // },

    "rate_limit": {
      // Number of emails that can be sent per hour. Requires auth.email.smtp to be enabled.
      "email_sent": 2,
      // Number of SMS messages that can be sent per hour. Requires auth.sms to be enabled.
      "sms_sent": 30,
      // Number of anonymous sign-ins that can be made per hour per IP address. Requires enable_anonymous_sign_ins = true.
      "anonymous_users": 30,
      // Number of sessions that can be refreshed in a 5 minute interval per IP address.
      "token_refresh": 150,
      // Number of sign up and sign-in requests that can be made in a 5 minute interval per IP address (excludes anonymous users).
      "sign_in_sign_ups": 30,
      // Number of OTP / Magic link verifications that can be made in a 5 minute interval per IP address.
      "token_verifications": 30,
      // Number of Web3 logins that can be made in a 5 minute interval per IP address.
      "web3": 30
    },

    // Configure one of the supported captcha providers: `hcaptcha`, `turnstile`.
    // "captcha": {
    //   "enabled": true,
    //   "provider": "hcaptcha",
    //   "secret": ""
    // },

    "email": {
      // Allow/disallow the email provider. When false, users can't sign up or sign in with email.
      // To block new signups only, set enable_signup = false under [auth] instead.
      "enabled": true,
      // If enabled, a user will be required to confirm any email change on both the old, and new email
      // addresses. If disabled, only the new email is required to confirm.
      "double_confirm_changes": true,
      // If enabled, users need to confirm their email address before signing in.
      // HBPLUS: email + password exists only for the demo accounts (created by `bun run demo:users`).
      // Confirmation stops anyone signing up with an @hbplus.fit address they don't own.
      "enable_confirmations": true,
      // If enabled, users will need to reauthenticate or have logged in recently to change their password.
      "secure_password_change": false,
      // If enabled, users will need to provide their current password to change their password, unless
      // they signed in with a one-time password, magic link, or recovery link.
      // "require_current_password": true,
      // Controls the minimum amount of time that must pass before sending another signup confirmation or password reset email.
      "max_frequency": "1s",
      // Number of characters used in the email OTP.
      "otp_length": 6,
      // Number of seconds before the email OTP expires (defaults to 1 hour).
      "otp_expiry": 3600,

      // Use a production-ready SMTP server
      // "smtp": {
      //   "enabled": true,
      //   "host": "smtp.sendgrid.net",
      //   "port": 587,
      //   "user": "apikey",
      //   "pass": "env(SENDGRID_API_KEY)",
      //   "admin_email": "admin@email.com",
      //   "sender_name": "Admin"
      // },

      // Uncomment to customize email template
      // "template": {
      //   "invite": {
      //     "subject": "You have been invited",
      //     "content_path": "./supabase/templates/invite.html"
      //   }
      // },

      // Uncomment to customize notification email template
      // "notification": {
      //   "password_changed": {
      //     "enabled": true,
      //     "subject": "Your password has been changed",
      //     "content_path": "./supabase/templates/password_changed_notification.html"
      //   }
      // },
    },

    "sms": {
      // Allow/disallow the phone provider. When false, users can't sign up or sign in with SMS.
      // To block new signups only, set enable_signup = false under [auth] instead.
      "enabled": false,
      // If enabled, users need to confirm their phone number before signing in.
      "enable_confirmations": false,
      // Template for sending OTP to users
      "template": "Your code is {{ .Code }}",
      // Controls the minimum amount of time that must pass before sending another sms otp.
      "max_frequency": "5s",

      // Use pre-defined map of phone number to OTP for testing.
      // Keys are the phone number with country code and without the + prefix.
      // "test_otp": {
      //   "14152127777": "123456"
      // },

      // Configure one of the supported SMS providers: `twilio`, `twilio_verify`, `messagebird`, `textlocal`, `vonage`.
      "twilio": {
        "enabled": false,
        "account_sid": "",
        "message_service_sid": "",
        // DO NOT commit your Twilio auth token to git. Use environment variable substitution instead:
        "auth_token": "env(SUPABASE_AUTH_SMS_TWILIO_AUTH_TOKEN)"
      }
    },

    // Configure logged in session timeouts.
    // "sessions": {
    //   // Force log out after the specified duration.
    //   "timebox": "24h",
    //   // Force log out if the user has been inactive longer than the specified duration.
    //   "inactivity_timeout": "8h"
    // },

    // This hook runs before a new user is created and allows developers to reject the request based on the incoming user object.
    // HBPLUS: rejects any sign-up whose email domain is not in public.allowed_domains.
    // On the hosted project, enable it in Authentication -> Hooks (same function).
    "hook": {
      "before_user_created": {
        "enabled": true,
        "uri": "pg-functions://postgres/public/hook_before_user_created"
      }
    },
    // "hook": {
    //   "before_user_created": {
    //     "enabled": true,
    //     "uri": "pg-functions://postgres/auth/before-user-created-hook"
    //   },
    //   // This hook runs before a token is issued and allows you to add additional claims based on the authentication method used.
    //   "custom_access_token": {
    //     "enabled": true,
    //     "uri": "pg-functions://<database>/<schema>/<hook_name>"
    //   }
    // },

    // Multi-factor-authentication is available to Supabase Pro plan.
    "mfa": {
      // Control how many MFA factors can be enrolled at once per user.
      "max_enrolled_factors": 10,

      // Control MFA via App Authenticator (TOTP)
      "totp": {
        "enroll_enabled": false,
        "verify_enabled": false
      },

      // Configure MFA via Phone Messaging
      "phone": {
        "enroll_enabled": false,
        "verify_enabled": false,
        "otp_length": 6,
        "template": "Your code is {{ .Code }}",
        "max_frequency": "5s"
      },

      // Configure MFA via WebAuthn
      // "web_authn": {
      //   "enroll_enabled": true,
      //   "verify_enabled": true
      // },
    },

    // Use an external OAuth provider. The full list of providers are: `apple`, `azure`, `bitbucket`,
    // `discord`, `facebook`, `github`, `gitlab`, `google`, `keycloak`, `linkedin_oidc`, `notion`, `twitch`,
    // `twitter`, `x`, `slack_oidc`, `spotify`, `workos`, `zoom`.
    "external": {
      "apple": {
        "enabled": false,
        "client_id": "",
        // DO NOT commit your OAuth provider secret to git. Use environment variable substitution instead:
        "secret": "env(SUPABASE_AUTH_EXTERNAL_APPLE_SECRET)",
        // Overrides the default auth callback URL derived from auth.external_url.
        "redirect_uri": "",
        // Overrides the default auth provider URL. Used to support self-hosted gitlab, single-tenant Azure,
        // or any other third-party OIDC providers.
        "url": "",
        // If enabled, the nonce check will be skipped. Required for local sign in with Google auth.
        "skip_nonce_check": false,
        // If enabled, it will allow the user to successfully authenticate when the provider does not return an email address.
        "email_optional": false
      },
      // HBPLUS: Google OAuth. Values come from supabase/.env (never commit secrets).
      "google": {
        "enabled": true,
        "client_id": "env(SUPABASE_AUTH_EXTERNAL_GOOGLE_CLIENT_ID)",
        "secret": "env(SUPABASE_AUTH_EXTERNAL_GOOGLE_SECRET)",
        "redirect_uri": "",
        "url": "",
        // Required for local sign in with Google auth.
        "skip_nonce_check": true,
        "email_optional": false
      }
    },

    // Allow Solana wallet holders to sign in to your project via the Sign in with Solana (SIWS) standard.
    // You can configure "web3" rate limit in the [auth.rate_limit] section and set up [auth.captcha] if self-hosting.
    "web3": {
      "solana": {
        "enabled": false
      },

      // Allow Ethereum wallet holders to sign in to your project via the Sign in with Ethereum (SIWE, EIP-4361) standard.
      // "ethereum": {
      //   "enabled": true
      // },
    },

    // Use Firebase Auth as a third-party provider alongside Supabase Auth.
    "third_party": {
      "firebase": {
        "enabled": false,
        // "project_id": "my-firebase-project",
      },

      // Use Auth0 as a third-party provider alongside Supabase Auth.
      "auth0": {
        "enabled": false,
        // "tenant": "my-auth0-tenant",
        // "tenant_region": "us",
      },

      // Use AWS Cognito (Amplify) as a third-party provider alongside Supabase Auth.
      "aws_cognito": {
        "enabled": false,
        // "user_pool_id": "my-user-pool-id",
        // "user_pool_region": "us-east-1",
      },

      // Use Clerk as a third-party provider alongside Supabase Auth.
      "clerk": {
        "enabled": false,
        // Obtain from https://clerk.com/setup/supabase
        // "domain": "example.clerk.accounts.dev",
      }
    },

    // OAuth server configuration
    "oauth_server": {
      // Enable OAuth server functionality
      "enabled": false,
      // Path for OAuth consent flow UI
      "authorization_url_path": "/oauth/consent",
      // Allow dynamic client registration
      "allow_dynamic_registration": false
    }
  },

  "edge_runtime": {
    "enabled": true,
    // Supported request policies: `oneshot`, `per_worker`.
    // `per_worker` (default) — enables hot reload during local development.
    // `oneshot` — fallback mode if hot reload causes issues (e.g. in large repos or with symlinks).
    "policy": "per_worker",
    // Port to attach the Chrome inspector for debugging edge functions.
    "inspector_port": 8083,
    // The Deno major version to use.
    "deno_version": 2,

    // "secrets": {
    //   "secret_key": "env(SECRET_VALUE)"
    // },
  },

  "analytics": {
    "enabled": true,
    "port": 54327,
    // Configure one of the supported backends: `postgres`, `bigquery`.
    "backend": "postgres"
  },

  // Experimental features may be deprecated any time
  "experimental": {
    // Configures S3 bucket URL, eg. <bucket_name>.s3-<region>.amazonaws.com
    "s3_host": "env(S3_HOST)",
    // Configures S3 bucket region, eg. us-east-1
    "s3_region": "env(S3_REGION)",
    // Configures AWS_ACCESS_KEY_ID for S3 bucket
    "s3_access_key": "env(S3_ACCESS_KEY)",
    // Configures AWS_SECRET_ACCESS_KEY for S3 bucket
    "s3_secret_key": "env(S3_SECRET_KEY)",

    // pg-delta is the schema diff engine for db diff / db pull.
    // Set enabled = false to fall back to the legacy migra engine.
    "pgdelta": {
      "enabled": true,
      // Directory under `supabase/` where declarative files are written.
      // "declarative_schema_path": "./schemas",
      // JSON string passed through to pg-delta SQL formatting. When omitted, SQL is
      // formatted with uppercase keywords, indent 2, max width 180, trailing commas,
      // and column/key alignment. Set to "null" to emit raw, unformatted SQL.
      // "format_options": "{\"keywordCase\":\"upper\",\"indent\":2,\"maxWidth\":180,\"commaStyle\":\"trailing\"}",
    }
  }
}
```

#### `supabase/seed.sql`

```sql
-- Runs after migrations on `supabase db reset` (local development only).
-- There is no sample data: every row comes from real sign-ins.
-- Demo accounts: run `bun run demo:users` (needs SUPABASE_SECRET_KEY in .env).
```

**Check**

_Nothing to run yet: SQL files are checked when you push them in Setup B._

**Commit**

```bash
git add -A
git commit -m "chore(supabase): add Supabase project config"
git push
```

### Step 6: `feat(supabase): reject non-hbplus.fit sign-ups with a before-user-created hook`

The real gate: a database hook that refuses to create any user outside `@hbplus.fit`.

**Files in this step:**

- `supabase/migrations/20261219000001_domain_restriction.sql`

#### `supabase/migrations/20261219000001_domain_restriction.sql`

```sql
-- =============================================================================
-- Domain restriction (server-side gate)
--
-- 1. public.allowed_domains     -> single source of truth for allowed domains
-- 2. public.is_allowed_email()  -> exact domain match, reused by RLS policies
-- 3. public.hook_before_user_created() -> Supabase Auth "Before User Created"
--    hook. Rejects the sign-up BEFORE the auth.users row is written, so a
--    gmail.com account is never created, whatever the client does.
-- =============================================================================

create table public.allowed_domains (
  domain     text primary key
             check (domain = lower(domain) and position('@' in domain) = 0),
  created_at timestamptz not null default now()
);

comment on table public.allowed_domains is
  'Email domains allowed to sign in. Managed with SQL only (no client access).';

-- RLS on, no policies, no grants: anon/authenticated users can neither read nor write it.
alter table public.allowed_domains enable row level security;
revoke all on public.allowed_domains from anon, authenticated;

insert into public.allowed_domains (domain)
values ('hbplus.fit')
on conflict (domain) do nothing;

-- -----------------------------------------------------------------------------
-- Exact match on the part after the single "@".
-- "user@evilhbplus.fit" and "user@mail.hbplus.fit" are rejected.
-- -----------------------------------------------------------------------------
create or replace function public.is_allowed_email(p_email text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    lower(trim(p_email)) ~ '^[^@[:space:]]+@[^@[:space:]]+$'
    and exists (
      select 1
      from public.allowed_domains d
      where d.domain = split_part(lower(trim(p_email)), '@', 2)
    ),
    false
  );
$$;

revoke execute on function public.is_allowed_email(text) from public, anon;
grant execute on function public.is_allowed_email(text) to authenticated, supabase_auth_admin;

-- -----------------------------------------------------------------------------
-- Auth hook: return {} to allow, or {"error": {...}} to reject the sign-up.
-- The message is shown to the user by the apps (it is passed back in the
-- OAuth redirect as error_description).
-- -----------------------------------------------------------------------------
create or replace function public.hook_before_user_created(event jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_email text := event -> 'user' ->> 'email';
begin
  if public.is_allowed_email(v_email) then
    return '{}'::jsonb;
  end if;

  return jsonb_build_object(
    'error', jsonb_build_object(
      'http_code', 403,
      'message', 'Access restricted. Please login using your official domain email.'
    )
  );
end;
$$;

-- Only the Supabase Auth server may call the hook.
grant usage on schema public to supabase_auth_admin;
grant execute on function public.hook_before_user_created(jsonb) to supabase_auth_admin;
revoke execute on function public.hook_before_user_created(jsonb) from public, anon, authenticated;

-- -----------------------------------------------------------------------------
-- Used by every RLS policy: is the signed-in caller's email on an allowed domain?
-- -----------------------------------------------------------------------------
create or replace function public.current_user_has_allowed_email()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.is_allowed_email((select auth.jwt()) ->> 'email');
$$;

revoke execute on function public.current_user_has_allowed_email() from public, anon;
grant execute on function public.current_user_has_allowed_email() to authenticated;
```

**Check**

_Nothing to run yet: SQL files are checked when you push them in Setup B._

**Commit**

```bash
git add -A
git commit -m "feat(supabase): reject non-hbplus.fit sign-ups with a before-user-created hook"
git push
```

### Step 7: `feat(supabase): add profiles, roles and row level security`

User profiles, filled from Google (name, picture, sign-in method), with Admin/User roles protected by Row Level Security.

**Files in this step:**

- `supabase/migrations/20261219000002_profiles_roles.sql`

#### `supabase/migrations/20261219000002_profiles_roles.sql`

```sql
-- =============================================================================
-- Profiles + Admin/User roles + Row Level Security
--
-- - Every new auth user gets a row in public.profiles (role = 'user'), filled
--   from what Google sends: name, picture, and the sign-in provider.
-- - Users read only their own profile; admins read all profiles.
-- - Every policy also re-checks the email domain (defence in depth).
-- - Users may update only full_name. `role` and `is_demo` cannot be changed by
--   a client; admins change roles through set_user_role().
-- =============================================================================

create type public.app_role as enum ('admin', 'user');

create table public.profiles (
  id              uuid primary key references auth.users (id) on delete cascade,
  email           text not null unique,
  full_name       text check (char_length(full_name) between 2 and 80),
  avatar_url      text,
  provider        text not null default 'email',
  role            public.app_role not null default 'user',
  is_demo         boolean not null default false,
  sign_in_count   integer not null default 0 check (sign_in_count >= 0),
  created_at      timestamptz not null default now(),
  last_sign_in_at timestamptz
);

comment on column public.profiles.provider is 'How the account signs in: google or email (demo accounts).';
comment on column public.profiles.is_demo is 'Demo accounts for reviewers. Their role cannot be changed from the app.';

alter table public.profiles enable row level security;

-- -----------------------------------------------------------------------------
-- Profile values taken from an auth.users row (used by the trigger and backfill).
-- -----------------------------------------------------------------------------
create or replace function public.profile_name_from(meta jsonb)
returns text
language sql
immutable
set search_path = ''
as $$
  select case
    when char_length(left(coalesce(meta ->> 'full_name', meta ->> 'name'), 80)) >= 2
    then left(coalesce(meta ->> 'full_name', meta ->> 'name'), 80)
  end;
$$;

-- -----------------------------------------------------------------------------
-- Create the profile when Supabase Auth creates the user.
-- -----------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url, provider, created_at)
  values (
    new.id,
    lower(new.email),
    public.profile_name_from(new.raw_user_meta_data),
    coalesce(new.raw_user_meta_data ->> 'avatar_url', new.raw_user_meta_data ->> 'picture'),
    coalesce(new.raw_app_meta_data ->> 'provider', 'email'),
    coalesce(new.created_at, now())
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Accounts that already existed before this migration get a profile too.
insert into public.profiles (id, email, full_name, avatar_url, provider, created_at, last_sign_in_at)
select
  u.id,
  lower(u.email),
  public.profile_name_from(u.raw_user_meta_data),
  coalesce(u.raw_user_meta_data ->> 'avatar_url', u.raw_user_meta_data ->> 'picture'),
  coalesce(u.raw_app_meta_data ->> 'provider', 'email'),
  coalesce(u.created_at, now()),
  u.last_sign_in_at
from auth.users u
where u.email is not null
on conflict (id) do nothing;

-- -----------------------------------------------------------------------------
-- is_admin(): SECURITY DEFINER avoids recursive RLS on profiles.
-- -----------------------------------------------------------------------------
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.role = 'admin'
  ) and public.current_user_has_allowed_email();
$$;

revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;
revoke execute on function public.profile_name_from(jsonb) from public, anon, authenticated;

-- -----------------------------------------------------------------------------
-- Privileges, then policies.
-- -----------------------------------------------------------------------------
revoke all on public.profiles from anon;
revoke insert, update, delete on public.profiles from authenticated;
grant select on public.profiles to authenticated;
grant update (full_name) on public.profiles to authenticated; -- NOT role / is_demo / counters

create policy "profiles: users read their own row"
  on public.profiles for select to authenticated
  using (id = (select auth.uid()) and public.current_user_has_allowed_email());

create policy "profiles: admins read all rows"
  on public.profiles for select to authenticated
  using (public.is_admin());

create policy "profiles: users update their own row"
  on public.profiles for update to authenticated
  using (id = (select auth.uid()) and public.current_user_has_allowed_email())
  with check (id = (select auth.uid()));

-- -----------------------------------------------------------------------------
-- Admin-only RPC to change a user's role.
-- -----------------------------------------------------------------------------
create or replace function public.set_user_role(target_user uuid, new_role public.app_role)
returns public.profiles
language plpgsql
security definer
set search_path = ''
as $$
declare
  target public.profiles;
  result public.profiles;
begin
  if not public.is_admin() then
    raise exception 'Only admins can change roles' using errcode = '42501';
  end if;

  select * into target from public.profiles where id = target_user;
  if target.id is null then
    raise exception 'User not found' using errcode = 'P0002';
  end if;
  if target.is_demo then
    raise exception 'Demo account roles are fixed' using errcode = '42501';
  end if;
  if target_user = (select auth.uid()) and new_role <> 'admin' then
    raise exception 'Admins cannot remove their own admin role' using errcode = '42501';
  end if;

  update public.profiles set role = new_role where id = target_user returning * into result;
  return result;
end;
$$;

revoke execute on function public.set_user_role(uuid, public.app_role) from public, anon;
grant execute on function public.set_user_role(uuid, public.app_role) to authenticated;
```

**Check**

_Nothing to run yet: SQL files are checked when you push them in Setup B._

**Commit**

```bash
git add -A
git commit -m "feat(supabase): add profiles, roles and row level security"
git push
```

### Step 8: `feat(supabase): record every real sign-in`

Records every real sign-in, written by the database itself, so activity can't be faked from the app.

**Files in this step:**

- `supabase/migrations/20261219000003_sign_in_activity.sql`

#### `supabase/migrations/20261219000003_sign_in_activity.sql`

```sql
-- =============================================================================
-- Sign-in activity: one row per real sign-in, written by the database.
--
-- Supabase Auth updates auth.users.last_sign_in_at each time someone signs in
-- (not on token refresh). A trigger on that column records the event and keeps
-- the profile's counters in sync, so the dashboard shows real activity only.
-- =============================================================================

create table public.sign_in_events (
  id          bigint generated always as identity primary key,
  user_id     uuid not null references public.profiles (id) on delete cascade,
  provider    text not null,
  created_at  timestamptz not null default now()
);

create index sign_in_events_user_created_idx on public.sign_in_events (user_id, created_at desc);
create index sign_in_events_created_idx on public.sign_in_events (created_at desc);

alter table public.sign_in_events enable row level security;

-- Clients only read. Rows are written by the trigger below.
revoke all on public.sign_in_events from anon;
revoke insert, update, delete on public.sign_in_events from authenticated;
grant select on public.sign_in_events to authenticated;

create policy "sign_in_events: users read their own"
  on public.sign_in_events for select to authenticated
  using (user_id = (select auth.uid()) and public.current_user_has_allowed_email());

create policy "sign_in_events: admins read all"
  on public.sign_in_events for select to authenticated
  using (public.is_admin());

-- -----------------------------------------------------------------------------
-- On every sign-in: log it, bump the counter, refresh the Google picture.
-- -----------------------------------------------------------------------------
create or replace function public.handle_user_signed_in()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_provider text := coalesce(new.raw_app_meta_data ->> 'provider', 'email');
begin
  update public.profiles
  set last_sign_in_at = new.last_sign_in_at,
      sign_in_count = sign_in_count + 1,
      avatar_url = coalesce(
        new.raw_user_meta_data ->> 'avatar_url',
        new.raw_user_meta_data ->> 'picture',
        avatar_url
      )
  where id = new.id;

  if found then
    insert into public.sign_in_events (user_id, provider, created_at)
    values (new.id, v_provider, new.last_sign_in_at);
  end if;
  return new;
end;
$$;

create trigger on_auth_user_signed_in
  after update of last_sign_in_at on auth.users
  for each row
  when (new.last_sign_in_at is not null and new.last_sign_in_at is distinct from old.last_sign_in_at)
  execute function public.handle_user_signed_in();
```

**Check**

_Nothing to run yet: SQL files are checked when you push them in Setup B._

**Commit**

```bash
git add -A
git commit -m "feat(supabase): record every real sign-in"
git push
```

### Step 9: `feat(supabase): add team stats and live updates`

Team numbers for the dashboard (counts only, no personal data) and live updates for profiles and sign-ins.

**Files in this step:**

- `supabase/migrations/20261219000004_workspace_stats.sql`
- `supabase/migrations/20261219000005_realtime.sql`

#### `supabase/migrations/20261219000004_workspace_stats.sql`

```sql
-- =============================================================================
-- Workspace stats for the dashboard: counts only, no personal data.
--
-- Every signed-in member sees the same team numbers (members, admins, activity
-- per day). Only admins can see who the members are (profiles RLS).
-- Days are counted in the caller's time zone, sent by the app.
-- =============================================================================

create or replace function public.workspace_stats(p_tz text default 'UTC', p_days integer default 14)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_tz    text := 'UTC';
  v_days  integer := least(greatest(coalesce(p_days, 14), 7), 60);
  v_today date;
  v_start timestamptz; -- midnight today, in the caller's time zone
  v_daily jsonb;
begin
  if not public.current_user_has_allowed_email() then
    raise exception 'Access restricted' using errcode = '42501';
  end if;

  if exists (select 1 from pg_catalog.pg_timezone_names where name = p_tz) then
    v_tz := p_tz;
  end if;
  v_today := (now() at time zone v_tz)::date;
  v_start := v_today::timestamp at time zone v_tz;

  select coalesce(jsonb_agg(jsonb_build_object('date', to_char(d.day, 'YYYY-MM-DD'), 'count', coalesce(c.n, 0))
                            order by d.day), '[]'::jsonb)
  into v_daily
  from generate_series(v_today - (v_days - 1), v_today, interval '1 day') as d(day)
  left join (
    select (e.created_at at time zone v_tz)::date as day, count(*)::int as n
    from public.sign_in_events e
    where e.created_at >= v_start - make_interval(days => v_days - 1)
    group by 1
  ) c on c.day = d.day::date;

  return jsonb_build_object(
    'members',          (select count(*) from public.profiles),
    'admins',           (select count(*) from public.profiles where role = 'admin'),
    'new_members_7d',   (select count(*) from public.profiles where created_at >= v_start - interval '6 days'),
    'active_today',     (select count(distinct user_id) from public.sign_in_events where created_at >= v_start),
    'sign_ins_today',   (select count(*) from public.sign_in_events where created_at >= v_start),
    'sign_ins_7d',      (select count(*) from public.sign_in_events where created_at >= v_start - interval '6 days'),
    'sign_ins_prev_7d', (select count(*) from public.sign_in_events
                          where created_at >= v_start - interval '13 days'
                            and created_at <  v_start - interval '6 days'),
    'daily',            v_daily,
    'timezone',         v_tz,
    'generated_at',     now()
  );
end;
$$;

revoke execute on function public.workspace_stats(text, integer) from public, anon;
grant execute on function public.workspace_stats(text, integer) to authenticated;
```

#### `supabase/migrations/20261219000005_realtime.sql`

```sql
-- =============================================================================
-- Live updates. Supabase Realtime streams changes to the tables in this
-- publication, and applies RLS to every event: users only receive their own
-- rows, admins receive everyone's.
-- =============================================================================

alter publication supabase_realtime add table public.profiles, public.sign_in_events;
```

**Check**

_Nothing to run yet: SQL files are checked when you push them in Setup B._

**Commit**

```bash
git add -A
git commit -m "feat(supabase): add team stats and live updates"
git push
```

### Step 10: `test(supabase): add database security checks`

Adds 38 database security checks (they run automatically in CI in Step 21).

**Files in this step:**

- `supabase/tests/security_checks.sql`
- `supabase/tests/supabase_stub.sql`

#### `supabase/tests/security_checks.sql`

```sql
-- =============================================================================
-- Security checks: domain hook, profiles, roles, sign-in activity, stats,
-- realtime. Every check raises an exception on failure.
-- Runs in a transaction and rolls back, so it leaves no data behind.
--
-- Local Supabase:      psql "$DB_URL" -f supabase/tests/security_checks.sql
-- CI (plain Postgres): loads supabase/tests/supabase_stub.sql first (see ci.yml)
-- =============================================================================
\set ON_ERROR_STOP on
\set QUIET on
\pset tuples_only on
\pset format unaligned
begin;

create function pg_temp.check(ok boolean, label text) returns void language plpgsql as $$
begin
  if not coalesce(ok, false) then raise exception 'FAILED: %', label; end if;
  raise notice 'ok - %', label;
end $$;

-- 1. Before-user-created hook -------------------------------------------------
select pg_temp.check(public.hook_before_user_created('{"user":{"email":"example@gmail.com"}}') ? 'error',
  'hook rejects example@gmail.com');
select pg_temp.check(
  public.hook_before_user_created('{"user":{"email":"example@gmail.com"}}') #>> '{error,message}'
    = 'Access restricted. Please login using your official domain email.',
  'hook returns the exact required message');
select pg_temp.check(public.hook_before_user_created('{"user":{"email":"example@hbplus.fit"}}') = '{}'::jsonb,
  'hook allows example@hbplus.fit');
select pg_temp.check(public.hook_before_user_created('{"user":{"email":"Example@HBPLUS.fit"}}') = '{}'::jsonb,
  'hook is case-insensitive');
select pg_temp.check(public.hook_before_user_created('{"user":{"email":"a@evilhbplus.fit"}}') ? 'error',
  'hook rejects look-alike domain');
select pg_temp.check(public.hook_before_user_created('{"user":{"email":"a@mail.hbplus.fit"}}') ? 'error',
  'hook rejects unlisted subdomain');
select pg_temp.check(public.hook_before_user_created('{"user":{"email":"a@gmail.com@hbplus.fit"}}') ? 'error',
  'hook rejects malformed email');

-- 2. Profiles come from the auth user (what Google sends) ----------------------
insert into auth.users (id, email, raw_user_meta_data, raw_app_meta_data) values
  ('00000000-0000-0000-0000-00000000000a', 'admin@hbplus.fit', '{"full_name":"Ada Admin"}', '{"provider":"google"}'),
  ('00000000-0000-0000-0000-00000000000b', 'user@hbplus.fit',
   '{"name":"Uma User","picture":"https://lh3.googleusercontent.com/u.png"}', '{"provider":"google"}'),
  ('00000000-0000-0000-0000-00000000000d', 'demo.user@hbplus.fit', '{}', '{"provider":"email"}');
update public.profiles set role = 'admin' where email = 'admin@hbplus.fit';
update public.profiles set is_demo = true where email = 'demo.user@hbplus.fit';

select pg_temp.check((select count(*) from public.profiles) = 3, 'trigger creates one profile per user');
select pg_temp.check(
  (select full_name = 'Uma User' and avatar_url like 'https://lh3.%' and provider = 'google' and role = 'user'
   from public.profiles where email = 'user@hbplus.fit'),
  'profile takes name, picture and provider from Google; role defaults to user');
select pg_temp.check((select full_name is null and provider = 'email' from public.profiles where email = 'demo.user@hbplus.fit'),
  'email account without a name gets an empty name');
select pg_temp.check((select count(*) from public.sign_in_events) = 0, 'creating a user is not a sign-in');

-- 3. Real sign-ins are recorded ---------------------------------------------------
update auth.users set last_sign_in_at = now() - interval '1 day' where email = 'user@hbplus.fit';
update auth.users set last_sign_in_at = now() where email = 'user@hbplus.fit';
update auth.users set last_sign_in_at = now() where email = 'admin@hbplus.fit';
update auth.users set raw_user_meta_data = raw_user_meta_data where email = 'admin@hbplus.fit'; -- not a sign-in

select pg_temp.check((select count(*) from public.sign_in_events) = 3, 'each sign-in writes one event (other updates do not)');
select pg_temp.check(
  (select sign_in_count = 2 and last_sign_in_at is not null from public.profiles where email = 'user@hbplus.fit'),
  'sign-in count and last sign-in are kept on the profile');
select pg_temp.check((select provider from public.sign_in_events order by id limit 1) = 'google',
  'event stores the provider');

-- 4. A normal user --------------------------------------------------------------
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000b","email":"user@hbplus.fit"}';

select pg_temp.check((select count(*) from public.profiles) = 1, 'user sees only their own profile');
select pg_temp.check((select count(*) from public.sign_in_events) = 2, 'user sees only their own sign-ins');

update public.profiles set full_name = 'Uma U.' where id = auth.uid();
select pg_temp.check((select full_name = 'Uma U.' from public.profiles where id = auth.uid()),
  'user can update their own name');

do $$ begin
  update public.profiles set full_name = repeat('x', 81) where id = auth.uid();
  raise exception 'FAILED: an 81-character name was accepted';
exception when check_violation then raise notice 'ok - name length is enforced by the database'; end $$;

do $$ begin
  update public.profiles set role = 'admin' where id = auth.uid();
  raise exception 'FAILED: user changed their own role';
exception when insufficient_privilege then raise notice 'ok - user cannot change their own role'; end $$;

do $$ begin
  update public.profiles set sign_in_count = 999 where id = auth.uid();
  raise exception 'FAILED: user changed their sign-in count';
exception when insufficient_privilege then raise notice 'ok - user cannot change counters or is_demo'; end $$;

do $$ begin
  insert into public.sign_in_events (user_id, provider) values (auth.uid(), 'google');
  raise exception 'FAILED: user wrote a sign-in event';
exception when insufficient_privilege then raise notice 'ok - user cannot fake sign-in events'; end $$;

do $$ begin
  perform public.set_user_role('00000000-0000-0000-0000-00000000000b', 'admin');
  raise exception 'FAILED: user called set_user_role';
exception when insufficient_privilege then raise notice 'ok - user cannot call set_user_role'; end $$;

do $$ begin
  perform 1 from public.allowed_domains;
  raise exception 'FAILED: user can read allowed_domains';
exception when insufficient_privilege then raise notice 'ok - user cannot read allowed_domains'; end $$;

do $$ begin
  perform public.hook_before_user_created('{}');
  raise exception 'FAILED: user can call the auth hook';
exception when insufficient_privilege then raise notice 'ok - user cannot call the auth hook'; end $$;

select pg_temp.check(
  (select (s ->> 'members')::int = 3 and (s ->> 'admins')::int = 1 and (s ->> 'active_today')::int = 2
          and (s ->> 'sign_ins_7d')::int = 3 and (s ->> 'sign_ins_prev_7d')::int = 0
          and jsonb_array_length(s -> 'daily') = 14
   from public.workspace_stats('Asia/Kolkata', 14) as s),
  'user gets team counts (no personal data) from workspace_stats');
select pg_temp.check((public.workspace_stats('Not/AZone', 3) ->> 'timezone') = 'UTC'
                     and jsonb_array_length(public.workspace_stats('Not/AZone', 3) -> 'daily') = 7,
  'workspace_stats falls back to UTC and clamps the day range');

-- 5. A token whose email is not on an allowed domain sees nothing -------------
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000b","email":"user@gmail.com"}';
select pg_temp.check((select count(*) from public.profiles) = 0 and (select count(*) from public.sign_in_events) = 0,
  'non-domain token reads no rows');
do $$ begin
  perform public.workspace_stats();
  raise exception 'FAILED: non-domain token read workspace stats';
exception when insufficient_privilege then raise notice 'ok - non-domain token cannot read stats'; end $$;

-- 6. An admin -------------------------------------------------------------------
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000a","email":"admin@hbplus.fit"}';
select pg_temp.check((select count(*) from public.profiles) = 3, 'admin sees all profiles');
select pg_temp.check((select count(*) from public.sign_in_events) = 3, 'admin sees all sign-ins');
select pg_temp.check((public.set_user_role('00000000-0000-0000-0000-00000000000b', 'admin')).role = 'admin',
  'admin can promote a user');

update public.profiles set full_name = 'Hacked' where email = 'user@hbplus.fit';
select pg_temp.check((select full_name from public.profiles where email = 'user@hbplus.fit') = 'Uma U.',
  'admin cannot edit someone else''s name');

do $$ begin
  perform public.set_user_role('00000000-0000-0000-0000-00000000000d', 'admin');
  raise exception 'FAILED: admin changed a demo account role';
exception when insufficient_privilege then raise notice 'ok - demo account roles are fixed'; end $$;

do $$ begin
  perform public.set_user_role('00000000-0000-0000-0000-00000000000a', 'user');
  raise exception 'FAILED: admin demoted themselves';
exception when insufficient_privilege then raise notice 'ok - admin cannot demote themselves'; end $$;

-- 7. Anonymous visitors ---------------------------------------------------------
reset role;
set local role anon;
do $$ begin
  perform 1 from public.profiles;
  raise exception 'FAILED: anon can read profiles';
exception when insufficient_privilege then raise notice 'ok - anon cannot read profiles'; end $$;
do $$ begin
  perform 1 from public.sign_in_events;
  raise exception 'FAILED: anon can read sign-ins';
exception when insufficient_privilege then raise notice 'ok - anon cannot read sign-ins'; end $$;
do $$ begin
  perform public.workspace_stats();
  raise exception 'FAILED: anon can read stats';
exception when insufficient_privilege then raise notice 'ok - anon cannot read stats'; end $$;

-- 8. Realtime (as the database owner) ---------------------------------------------
reset role;
select pg_temp.check(
  (select array_agg(tablename::text order by tablename) from pg_publication_tables
   where pubname = 'supabase_realtime' and schemaname = 'public') = array['profiles', 'sign_in_events'],
  'realtime streams profiles and sign_in_events');

rollback;
```

#### `supabase/tests/supabase_stub.sql`

```sql
-- =============================================================================
-- CI ONLY. A tiny stand-in for what a Supabase database already has
-- (roles, auth schema, auth.uid()/auth.jwt()), so the migrations and
-- security_checks.sql can run on plain Postgres. Never run this on Supabase.
-- =============================================================================
create role anon nologin;
create role authenticated nologin;
create role service_role nologin bypassrls;
create role supabase_auth_admin nologin;

-- Supabase grants these by default; the migrations must lock things down themselves.
grant usage on schema public to anon, authenticated, service_role;
alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
alter default privileges in schema public grant all on functions to anon, authenticated, service_role;

create schema auth;
grant usage on schema auth to anon, authenticated, supabase_auth_admin;

create table auth.users (
  id                 uuid primary key default gen_random_uuid(),
  email              text,
  raw_user_meta_data jsonb default '{}'::jsonb,
  raw_app_meta_data  jsonb default '{}'::jsonb,
  created_at         timestamptz default now(),
  last_sign_in_at    timestamptz
);

create function auth.uid() returns uuid language sql stable as $$
  select nullif(current_setting('request.jwt.claims', true)::jsonb ->> 'sub', '')::uuid
$$;

create function auth.jwt() returns jsonb language sql stable as $$
  select coalesce(current_setting('request.jwt.claims', true)::jsonb, '{}'::jsonb)
$$;

grant execute on function auth.uid(), auth.jwt() to anon, authenticated;
create publication supabase_realtime; -- Supabase creates this; Realtime streams the tables added to it
```

**Check**

_Nothing to run yet: SQL files are checked when you push them in Setup B._

**Commit**

```bash
git add -A
git commit -m "test(supabase): add database security checks"
git push
```

### Setup A: Create the Supabase project

1. [supabase.com/dashboard](https://supabase.com/dashboard) → **New project**.
2. Name: `hbplus-auth`. **Database password:** generate one and **save it** (you need it in Setup B). Region: the one closest to you (for India: Mumbai). → **Create new project** and wait about 2 minutes.
3. Note these two values (you'll need them in Setup F):
   - **Project URL:** *Project Settings → Data API* (looks like `https://abcdxyz.supabase.co`). The part before `.supabase.co` is your **project ref**.
   - **Publishable key:** *Project Settings → API Keys* (starts with `sb_publishable_`). If you only see a *Create new API keys* button, click it first.

### Setup B: Send the database to Supabase

1. Log in and link the CLI (the login opens your browser; `link` asks for the database password from Setup A):

   ```bash
   bunx supabase login
   bunx supabase link --project-ref <your-project-ref>
   ```

2. Push the 5 migrations to **your hosted project**. The `--remote` flag matters: without it the CLI tries a local Docker database.

   ```bash
   bunx supabase db push --remote        # type Y to confirm
   ```

3. **Check:** *Table Editor* shows three tables: `allowed_domains`, `profiles` and `sign_in_events`. They are empty for now: rows appear when people sign in.

### Setup C: Turn on the domain hook (the real gate)

*Authentication → Auth Hooks* (called *Hooks* in some dashboards) → **Add hook** → **Before User Created** → type **Postgres** → schema `public` → function `hook_before_user_created` → **Create**.

From now on Supabase refuses to create any account that isn't `@hbplus.fit`.

### Setup D: Create the Google sign-in keys

1. In Supabase: *Authentication → Sign In / Providers → Google*. Copy the **Callback URL** shown there (`https://<ref>.supabase.co/auth/v1/callback`). Keep this tab open.
2. In [Google Cloud](https://console.cloud.google.com): create a project called `hbplus-auth` (project picker at the top → **New project**).
3. Open **Google Auth Platform** (search for it at the top) → **Get started**:
   - App name `HBPLUS`, your email as support email → **Next**
   - Audience: **External** → **Next**
   - Contact email: yours → **Next** → agree → **Create**
4. **Clients → Create client** → type **Web application** → name `hbplus-web` → under **Authorized redirect URIs** click **Add URI** and paste the Supabase **Callback URL** → **Create**. Copy the **Client ID** and **Client secret**.
5. **Audience → Publish app → Confirm.** Status should say **In production**. (The app only asks for name, email and picture, so Google doesn't need to review it. In *Testing* mode, only test users you list could sign in.)

### Setup E: Connect Google to Supabase

1. Back in Supabase, on the **Google** provider: turn it **on**, paste the **Client ID** and **Client secret** → **Save**.
2. *Authentication → URL Configuration*:
   - **Site URL:** `http://localhost:8081` (you'll change this to the Netlify URL in Setup I)
   - **Redirect URLs** → **Add URL** for each of these:
     - `http://localhost:8081/auth/callback` (web on your computer)
     - `hbplus://auth/callback` (the mobile app's own link)
     - `exp://**` (the mobile app inside Expo Go)
3. *Authentication → Sign In / Providers → Email*: keep it **on** and keep **Confirm email** on. Optional: set the minimum password length to 10 and require lowercase, uppercase and digits (it matches `supabase/config.jsonc`).

---

## Part 6: The app

Steps 11–18 build the screens. First, give the app your Supabase keys.

### Setup F: Create your `.env` file

1. Copy the example file:

   ```bash
   cp .env.example .env        # Mac / Linux
   copy .env.example .env      # Windows
   ```

2. Open `.env` and fill in the first two values (from Setup A):
   - `EXPO_PUBLIC_SUPABASE_URL` = your **Project URL**
   - `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` = your **publishable key** (`sb_publishable_…`)
3. Leave the rest for now. `.env` is ignored by git, so it never gets committed.

> **Good to know (Steps 15–17):** the dashboard routes are only created in Step 18. If you run the dev server before then, Expo saves a list of the routes that exist so far in `.expo/types`, and `bun run typecheck` may complain that `"/dashboard"` isn't a valid route. Your code is fine: delete that list and check again with `rm -rf .expo/types` (Mac/Linux) or `Remove-Item -Recurse -Force .expo\types` (Windows). After Step 18 it never happens again.

### Step 11: `feat(app): add theme, Manrope font, device storage and UI kit`

Adds light/dark theme, the Manrope font, device storage (Keychain/Keystore on phones, localStorage on web), the UI kit and the safe-area layout hook.

Copy the folder `assets/fonts` (5 Manrope `.ttf` files and `OFL.txt`) from the reference copy into `assets/fonts` at the project root (next to `src`, not inside it). You can also download Manrope from [Google Fonts](https://fonts.google.com/specimen/Manrope) (use the files in its `static` folder).

**Files in this step:**

- `assets/fonts/Manrope-Bold.ttf`
- `assets/fonts/Manrope-ExtraBold.ttf`
- `assets/fonts/Manrope-Medium.ttf`
- `assets/fonts/Manrope-Regular.ttf`
- `assets/fonts/Manrope-SemiBold.ttf`
- `assets/fonts/OFL.txt`
- `src/components/layout/Logo.tsx`
- `src/components/layout/Screen.tsx`
- `src/components/ui/Avatar.tsx`
- `src/components/ui/Badge.tsx`
- `src/components/ui/Button.tsx`
- `src/components/ui/Card.tsx`
- `src/components/ui/Icon.tsx`
- `src/components/ui/Input.tsx`
- `src/components/ui/LiveBadge.tsx`
- `src/components/ui/Segmented.tsx`
- `src/components/ui/Skeleton.tsx`
- `src/components/ui/Table.tsx`
- `src/components/ui/Text.tsx`
- `src/hooks/useNow.ts`
- `src/hooks/useResponsiveLayout.ts`
- `src/lib/storage.ts`
- `src/lib/storage.web.ts`
- `src/theme/ThemeControls.tsx`
- `src/theme/ThemeProvider.tsx`
- `src/theme/fonts.ts`
- `src/theme/theme-context.ts`

#### `assets/fonts/Manrope-Bold.ttf`

_Manrope font file: copy it from the reference copy._

#### `assets/fonts/Manrope-ExtraBold.ttf`

_Manrope font file: copy it from the reference copy._

#### `assets/fonts/Manrope-Medium.ttf`

_Manrope font file: copy it from the reference copy._

#### `assets/fonts/Manrope-Regular.ttf`

_Manrope font file: copy it from the reference copy._

#### `assets/fonts/Manrope-SemiBold.ttf`

_Manrope font file: copy it from the reference copy._

#### `assets/fonts/OFL.txt`

_The font licence that ships with Manrope: copy it from the reference copy._

#### `src/components/layout/Logo.tsx`

```tsx
import { View } from 'react-native';
import { radius } from '@/core';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme/theme-context';

/** Logo mark: black/warm-white tile with a blue dot (same as web). */
export function Logo({ size = 32, showName = true }: { size?: number; showName?: boolean }) {
  const { colors } = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
      <View
        style={{
          width: size,
          height: size,
          borderRadius: radius.md,
          backgroundColor: colors.foreground,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Text
          weight="extrabold"
          tone="inverse"
          style={{ fontSize: size * 0.44, lineHeight: size * 0.6 }}
        >
          H
        </Text>
        <View
          style={{
            position: 'absolute',
            top: -2,
            right: -2,
            width: size * 0.32,
            height: size * 0.32,
            borderRadius: size,
            backgroundColor: colors.primary,
            borderWidth: 2,
            borderColor: colors.background,
          }}
        />
      </View>
      {showName && (
        <Text size="lg" weight="bold">
          HBPLUS
        </Text>
      )}
    </View>
  );
}
```

#### `src/components/layout/Screen.tsx`

```tsx
import type { ReactNode } from 'react';
import { RefreshControl, ScrollView, View } from 'react-native';
import { useResponsiveLayout } from '@/hooks/useResponsiveLayout';
import { useTheme } from '@/theme/theme-context';

interface ScreenProps {
  children: ReactNode;
  /** Fixed content above the scroll area (inside the top safe area). */
  header?: ReactNode;
  /** Bottom tabs already reserve the home-indicator area. */
  insideTabs?: boolean;
  /** Vertically centre short content (login, onboarding). */
  centered?: boolean;
  refreshing?: boolean;
  onRefresh?: () => void;
}

/**
 * Base for every screen. Uses useSafeAreaInsets (via useResponsiveLayout) to
 * pad around the notch, status bar, home indicator and landscape cut-outs,
 * and caps the content width on tablets.
 */
export function Screen({
  children,
  header,
  insideTabs = false,
  centered = false,
  refreshing,
  onRefresh,
}: ScreenProps) {
  const { colors } = useTheme();
  const { insets, gutter, contentMaxWidth } = useResponsiveLayout();

  return (
    <View style={{ flex: 1, backgroundColor: colors.background, paddingTop: insets.top }}>
      {header}
      <ScrollView
        style={{ flex: 1 }}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          flexGrow: 1,
          justifyContent: centered ? 'center' : 'flex-start',
          paddingTop: 8,
          paddingBottom: (insideTabs ? 0 : insets.bottom) + 24,
          paddingLeft: insets.left + gutter,
          paddingRight: insets.right + gutter,
        }}
        refreshControl={
          onRefresh ? (
            <RefreshControl
              refreshing={!!refreshing}
              onRefresh={onRefresh}
              tintColor={colors.primary}
              colors={[colors.primary]}
            />
          ) : undefined
        }
      >
        <View style={{ width: '100%', maxWidth: contentMaxWidth, alignSelf: 'center', gap: 16 }}>
          {children}
        </View>
      </ScrollView>
    </View>
  );
}
```

#### `src/components/ui/Avatar.tsx`

```tsx
import { useState } from 'react';
import { Image, View } from 'react-native';
import { initials } from '@/core';
import { useTheme } from '@/theme/theme-context';
import { Text } from './Text';

/** Profile picture with an initials fallback. */
export function Avatar({
  uri,
  name,
  size = 36,
}: {
  uri?: string | null;
  name?: string | null;
  size?: number;
}) {
  const { colors } = useTheme();
  const [failed, setFailed] = useState(false);
  return (
    <View
      accessibilityRole="image"
      accessibilityLabel={name ?? 'Avatar'}
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        borderWidth: 1,
        borderColor: colors.border,
        backgroundColor: colors.muted,
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
      }}
    >
      {uri && !failed ? (
        <Image
          source={{ uri }}
          style={{ width: size, height: size }}
          onError={() => setFailed(true)}
        />
      ) : (
        <Text
          weight="semibold"
          style={{ fontSize: Math.round(size * 0.34), lineHeight: Math.round(size * 0.5) }}
        >
          {initials(name)}
        </Text>
      )}
    </View>
  );
}
```

#### `src/components/ui/Badge.tsx`

```tsx
import { StyleSheet, View } from 'react-native';
import { radius } from '@/core';
import { useTheme } from '@/theme/theme-context';
import { Text } from './Text';

type Variant = 'default' | 'soft' | 'secondary' | 'outline' | 'muted';

/** Same variants as the web Badge. `dot` adds a small status dot. */
export function Badge({
  label,
  variant = 'default',
  dot,
}: {
  label: string;
  variant?: Variant;
  dot?: string;
}) {
  const { colors } = useTheme();
  const look = {
    default: { bg: colors.primary, fg: colors.primaryForeground, border: 'transparent' },
    soft: { bg: colors.primarySoft, fg: colors.primary, border: 'transparent' },
    secondary: { bg: colors.secondary, fg: colors.foreground, border: 'transparent' },
    outline: { bg: 'transparent', fg: colors.foreground, border: colors.border },
    muted: { bg: colors.muted, fg: colors.mutedForeground, border: 'transparent' },
  }[variant];

  return (
    <View style={[styles.badge, { backgroundColor: look.bg, borderColor: look.border }]}>
      {dot && <View style={[styles.dot, { backgroundColor: dot }]} />}
      <Text size="xs" weight="semibold" style={{ color: look.fg, lineHeight: 16 }}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 5,
    borderRadius: radius.sm,
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  dot: { width: 6, height: 6, borderRadius: 3 },
});
```

#### `src/components/ui/Button.tsx`

```tsx
import type { ReactNode } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  type PressableStateCallbackType,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { radius } from '@/core';
import { useTheme } from '@/theme/theme-context';
import { Icon, type IconName } from './Icon';
import { Text } from './Text';

type Variant = 'default' | 'secondary' | 'outline' | 'ghost';
type Size = 'sm' | 'md' | 'lg' | 'icon';

interface ButtonProps {
  label?: string;
  onPress?: () => void;
  variant?: Variant;
  size?: Size;
  icon?: IconName;
  iconRight?: IconName;
  loading?: boolean;
  disabled?: boolean;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}

const HEIGHT: Record<Size, number> = { sm: 32, md: 40, lg: 46, icon: 38 };

/** shadcn-style button: default / secondary / outline / ghost, 6 px corners. */
export function Button({
  label,
  onPress,
  variant = 'default',
  size = 'md',
  icon,
  iconRight,
  loading = false,
  disabled = false,
  accessibilityLabel,
  style,
  children,
}: ButtonProps) {
  const { colors } = useTheme();
  const inactive = disabled || loading;

  const background = {
    default: colors.primary,
    secondary: colors.secondary,
    outline: colors.card,
    ghost: 'transparent',
  }[variant];
  // Web: a subtle hover tint (React Native Web passes `hovered`).
  const hoverBackground = variant === 'default' ? colors.primary : colors.secondary;
  const tone = variant === 'default' ? 'onPrimary' : 'default';
  const iconTone = variant === 'default' ? 'onPrimary' : 'default';

  return (
    <Pressable
      onPress={onPress}
      disabled={inactive}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: inactive, busy: loading }}
      style={({ pressed, hovered }: PressableStateCallbackType & { hovered?: boolean }) => [
        styles.base,
        {
          height: HEIGHT[size],
          paddingHorizontal: size === 'icon' ? 0 : size === 'sm' ? 12 : 16,
          width: size === 'icon' ? HEIGHT.icon : undefined,
          backgroundColor: hovered && !inactive ? hoverBackground : background,
          borderColor: variant === 'outline' ? colors.border : 'transparent',
          opacity: inactive ? 0.5 : pressed ? 0.85 : hovered && variant === 'default' ? 0.92 : 1,
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={variant === 'default' ? colors.primaryForeground : colors.foreground}
        />
      ) : (
        icon && <Icon name={icon} size={size === 'sm' ? 15 : 18} tone={iconTone} />
      )}
      {label && (
        <Text
          size={size === 'sm' ? 'xs' : size === 'lg' ? 'base' : 'sm'}
          weight="semibold"
          tone={tone}
        >
          {label}
        </Text>
      )}
      {children}
      {iconRight && !loading && <Icon name={iconRight} size={16} tone={iconTone} />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: radius.md,
    borderWidth: 1,
  },
});
```

#### `src/components/ui/Card.tsx`

```tsx
import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { radius } from '@/core';
import { useTheme } from '@/theme/theme-context';
import { Text } from './Text';

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const { colors } = useTheme();
  return (
    <View
      style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }, style]}
    >
      {children}
    </View>
  );
}

/** Title row with optional description and a right-side action. */
export function CardHeader({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <View style={styles.header}>
      <View style={{ flex: 1, gap: 2 }}>
        <Text weight="semibold" size="base">
          {title}
        </Text>
        {description && (
          <Text size="sm" tone="muted">
            {description}
          </Text>
        )}
      </View>
      {action}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: radius.lg, borderWidth: 1, padding: 16, gap: 14 },
  header: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
});
```

#### `src/components/ui/Icon.tsx`

```tsx
import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { useTheme } from '@/theme/theme-context';

export type IconName = ComponentProps<typeof Ionicons>['name'];

interface IconProps {
  name: IconName;
  size?: number;
  color?: ComponentProps<typeof Ionicons>['color'];
  tone?: 'default' | 'muted' | 'primary' | 'onPrimary';
}

/** Vector icons from @expo/vector-icons (Ionicons set), coloured from the theme. */
export function Icon({ name, size = 18, color, tone = 'default' }: IconProps) {
  const { colors } = useTheme();
  const toneColor = {
    default: colors.foreground,
    muted: colors.mutedForeground,
    primary: colors.primary,
    onPrimary: colors.primaryForeground,
  }[tone];
  return <Ionicons name={name} size={size} color={color ?? toneColor} />;
}
```

#### `src/components/ui/Input.tsx`

```tsx
import { useState } from 'react';
import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';
import { fontFamily, radius } from '@/core';
import { useTheme } from '@/theme/theme-context';
import { Icon, type IconName } from './Icon';
import { Text } from './Text';

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  icon?: IconName;
}

export function Input({ label, error, icon, style, onFocus, onBlur, ...props }: InputProps) {
  const { colors } = useTheme();
  const [focused, setFocused] = useState(false);
  return (
    <View style={{ gap: 6 }}>
      {label && (
        <Text size="sm" weight="semibold">
          {label}
        </Text>
      )}
      <View
        style={[
          styles.field,
          {
            backgroundColor: colors.card,
            borderColor: error ? colors.foreground : focused ? colors.primary : colors.border,
          },
        ]}
      >
        {icon && <Icon name={icon} size={16} tone="muted" />}
        <TextInput
          placeholderTextColor={colors.mutedForeground}
          onFocus={(event) => {
            setFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            onBlur?.(event);
          }}
          style={[styles.input, { color: colors.foreground }, style]}
          {...props}
        />
      </View>
      {error && (
        <Text size="xs" weight="medium">
          {error}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: 44,
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: 12,
  },
  input: { flex: 1, height: '100%', fontFamily: fontFamily.medium, fontSize: 15 },
});
```

#### `src/components/ui/LiveBadge.tsx`

```tsx
import { View } from 'react-native';
import { radius } from '@/core';
import { useTheme } from '@/theme/theme-context';
import { Text } from './Text';

/** "Live" when the Realtime channel is connected, "Offline" otherwise. */
export function LiveBadge({ live }: { live: boolean }) {
  const { colors } = useTheme();
  return (
    <View
      accessibilityLabel={live ? 'Live updates on' : 'Live updates offline'}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        height: 30,
        paddingHorizontal: 10,
        borderRadius: radius.md,
        borderWidth: 1,
        borderColor: colors.border,
        backgroundColor: colors.card,
      }}
    >
      <View
        style={{
          width: 7,
          height: 7,
          borderRadius: 4,
          backgroundColor: live ? colors.primary : colors.mutedForeground,
        }}
      />
      <Text size="xs" weight="semibold" tone={live ? 'default' : 'muted'}>
        {live ? 'Live' : 'Offline'}
      </Text>
    </View>
  );
}
```

#### `src/components/ui/Segmented.tsx`

```tsx
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { radius } from '@/core';
import { useTheme } from '@/theme/theme-context';
import { Text } from './Text';

interface SegmentedProps<T extends string | number> {
  value: T;
  options: readonly { value: T; label: string }[];
  onChange: (value: T) => void;
  label: string;
}

/** Same toggle group as the web app (periods, status filters). Scrolls if it overflows. */
export function Segmented<T extends string | number>({
  value,
  options,
  onChange,
  label,
}: SegmentedProps<T>) {
  const { colors } = useTheme();
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0 }}>
      <View
        accessibilityRole="radiogroup"
        accessibilityLabel={label}
        style={[styles.group, { backgroundColor: colors.card, borderColor: colors.border }]}
      >
        {options.map((option) => {
          const active = option.value === value;
          return (
            <Pressable
              key={String(option.value)}
              accessibilityRole="radio"
              accessibilityState={{ checked: active }}
              onPress={() => onChange(option.value)}
              style={[styles.item, active && { backgroundColor: colors.secondary }]}
            >
              <Text size="xs" weight="semibold" tone={active ? 'default' : 'muted'}>
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  group: { flexDirection: 'row', borderWidth: 1, borderRadius: radius.md, padding: 3, gap: 2 },
  item: { height: 30, paddingHorizontal: 12, borderRadius: radius.sm, justifyContent: 'center' },
});
```

#### `src/components/ui/Skeleton.tsx`

```tsx
import { useEffect, useRef } from 'react';
import { Animated, View, type StyleProp, type ViewStyle } from 'react-native';
import { radius } from '@/core';
import { useTheme } from '@/theme/theme-context';

/** Pulsing placeholder while data loads. */
export function Skeleton({ style }: { style?: StyleProp<ViewStyle> }) {
  const { colors } = useTheme();
  const opacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 0.45, duration: 700, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 1, duration: 700, useNativeDriver: true }),
      ]),
    );
    pulse.start();
    return () => pulse.stop();
  }, [opacity]);

  return (
    <Animated.View
      style={[{ backgroundColor: colors.muted, borderRadius: radius.lg, opacity }, style]}
    />
  );
}

export function Separator() {
  const { colors } = useTheme();
  return <View style={{ height: 1, backgroundColor: colors.border }} />;
}
```

#### `src/components/ui/Table.tsx`

```tsx
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useTheme } from '@/theme/theme-context';
import { Text } from './Text';

export interface Column<T> {
  key: string;
  title: string;
  /** Relative width. Defaults to 1. */
  flex?: number;
  align?: 'left' | 'right';
  render: (row: T) => ReactNode;
}

interface TableProps<T> {
  columns: readonly Column<T>[];
  rows: readonly T[];
  rowKey: (row: T) => string | number;
  /** Below this width the table scrolls sideways instead of squashing. */
  minWidth?: number;
}

/** Data table for wide screens (tablets, desktop web). Phones use list rows. */
export function Table<T>({ columns, rows, rowKey, minWidth = 720 }: TableProps<T>) {
  const { colors } = useTheme();
  const cell = (column: Column<T>) => ({
    flex: column.flex ?? 1,
    alignItems: column.align === 'right' ? ('flex-end' as const) : ('flex-start' as const),
  });

  return (
    <ScrollView
      horizontal
      contentContainerStyle={{ flexGrow: 1, minWidth }}
      showsHorizontalScrollIndicator={false}
    >
      <View style={{ flex: 1 }} accessibilityRole="list">
        <View
          style={[
            styles.row,
            styles.head,
            { backgroundColor: colors.muted, borderColor: colors.border },
          ]}
        >
          {columns.map((column) => (
            <View key={column.key} style={cell(column)}>
              <Text size="xs" weight="semibold" tone="muted">
                {column.title}
              </Text>
            </View>
          ))}
        </View>
        {rows.map((row) => (
          <View key={rowKey(row)} style={[styles.row, { borderColor: colors.border }]}>
            {columns.map((column) => (
              <View key={column.key} style={cell(column)}>
                {column.render(row)}
              </View>
            ))}
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

/** Plain cell text with the table's type size. */
export function Cell({
  children,
  tone = 'default',
  weight = 'regular',
}: {
  children: ReactNode;
  tone?: 'default' | 'muted';
  weight?: 'regular' | 'medium' | 'semibold' | 'bold';
}) {
  return (
    <Text size="sm" tone={tone} weight={weight} numberOfLines={1}>
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  head: { paddingVertical: 10 },
});
```

#### `src/components/ui/Text.tsx`

```tsx
import { Text as RNText, type TextProps as RNTextProps } from 'react-native';
import { fontFamily, fontSize, type FontWeight } from '@/core';
import { useTheme } from '@/theme/theme-context';

type Tone = 'default' | 'muted' | 'primary' | 'inverse' | 'onPrimary';

export interface TextProps extends RNTextProps {
  size?: keyof typeof fontSize;
  weight?: FontWeight;
  tone?: Tone;
}

/** All text in the app goes through here, so Manrope and theme colours apply everywhere. */
export function Text({
  size = 'base',
  weight = 'regular',
  tone = 'default',
  style,
  ...props
}: TextProps) {
  const { colors } = useTheme();
  const color = {
    default: colors.foreground,
    muted: colors.mutedForeground,
    primary: colors.primary,
    inverse: colors.background,
    onPrimary: colors.primaryForeground,
  }[tone];

  return (
    <RNText
      style={[
        {
          fontFamily: fontFamily[weight],
          fontSize: fontSize[size],
          lineHeight: Math.round(fontSize[size] * 1.4),
          color,
        },
        style,
      ]}
      {...props}
    />
  );
}
```

#### `src/hooks/useNow.ts`

```ts
import { useEffect, useState } from 'react';

/** Current time, re-rendering every `intervalMs` (for "updated 30 sec ago" labels). */
export function useNow(intervalMs = 15_000): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
  return now;
}
```

#### `src/hooks/useResponsiveLayout.ts`

```ts
import { Platform, useWindowDimensions } from 'react-native';
import { breakpoints } from '@/core';
import { useSafeAreaInsets, type EdgeInsets } from 'react-native-safe-area-context';

export interface ResponsiveLayout {
  insets: EdgeInsets;
  /** Window size minus notch, status bar, home indicator and side cut-outs. */
  safeWidth: number;
  safeHeight: number;
  isLandscape: boolean;
  isTablet: boolean;
  isCompact: boolean;
  /** Wide enough for tables and multi-column grids (tablets, desktop browsers). */
  isWide: boolean;
  /** Web with a desktop-width window: fixed sidebar instead of a drawer. */
  isDesktopWeb: boolean;
  /** Horizontal padding for screen content. */
  gutter: number;
  /** Max width for the main content column (centred on tablets). */
  contentMaxWidth: number;
}

/**
 * Combines useSafeAreaInsets with the window size, so every screen sizes
 * itself from the area that is actually visible and tappable, on phones,
 * tablets and browsers alike.
 */
export function useResponsiveLayout(): ResponsiveLayout {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();

  const safeWidth = width - insets.left - insets.right;
  const safeHeight = height - insets.top - insets.bottom;
  const isTablet = Math.min(width, height) >= 600;
  const isCompact = safeWidth < 360;
  const isWide = safeWidth >= breakpoints.tablet;
  const isDesktopWeb = Platform.OS === 'web' && width >= breakpoints.desktop;

  return {
    insets,
    safeWidth,
    safeHeight,
    isLandscape: width > height,
    isTablet,
    isCompact,
    isWide,
    isDesktopWeb,
    gutter: isCompact ? 16 : isWide ? 32 : 20,
    // Dashboards use the width on big screens; forms and lists stay readable.
    contentMaxWidth: isWide ? 1200 : 560,
  };
}
```

#### `src/lib/storage.ts`

```ts
import * as SecureStore from 'expo-secure-store';

/**
 * NATIVE storage (iOS Keychain / Android Keystore). The web version is storage.web.ts.
 * Used for the Supabase session and small preferences (theme, welcome seen).
 *
 * Why not AsyncStorage? It is unencrypted, so tokens would sit in plain text.
 * Why chunks? SecureStore warns above ~2 KB per value and a Supabase session
 * (access + refresh token + user JSON) is larger, so values are split into
 * numbered chunks: `<key>.count`, `<key>.0`, `<key>.1`, ...
 */
const CHUNK_SIZE = 1800;

const countKey = (key: string) => `${key}.count`;
const chunkKey = (key: string, index: number) => `${key}.${index}`;

async function readCount(key: string): Promise<number> {
  const raw = await SecureStore.getItemAsync(countKey(key));
  const count = raw ? Number.parseInt(raw, 10) : 0;
  return Number.isFinite(count) ? count : 0;
}

async function removeItem(key: string): Promise<void> {
  const count = await readCount(key);
  await Promise.all(
    Array.from({ length: count }, (_, i) => SecureStore.deleteItemAsync(chunkKey(key, i))),
  );
  await SecureStore.deleteItemAsync(countKey(key));
}

async function getItem(key: string): Promise<string | null> {
  const count = await readCount(key);
  if (count === 0) return null;
  const chunks = await Promise.all(
    Array.from({ length: count }, (_, i) => SecureStore.getItemAsync(chunkKey(key, i))),
  );
  if (chunks.some((chunk) => chunk === null)) {
    await removeItem(key); // corrupted entry: start clean rather than crash
    return null;
  }
  return chunks.join('');
}

async function setItem(key: string, value: string): Promise<void> {
  await removeItem(key);
  const count = Math.ceil(value.length / CHUNK_SIZE);
  await Promise.all(
    Array.from({ length: count }, (_, i) =>
      SecureStore.setItemAsync(chunkKey(key, i), value.slice(i * CHUNK_SIZE, (i + 1) * CHUNK_SIZE)),
    ),
  );
  await SecureStore.setItemAsync(countKey(key), String(count));
}

export const storage = { getItem, setItem, removeItem };
```

#### `src/lib/storage.web.ts`

```ts
/**
 * WEB storage: the browser's localStorage behind the same async API as the
 * native Keychain/Keystore adapter (storage.ts). Metro picks this file on web.
 * Access is wrapped because storage can be blocked (private mode, embeds).
 */
async function getItem(key: string): Promise<string | null> {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

async function setItem(key: string, value: string): Promise<void> {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // ignore: the value only lives for this visit
  }
}

async function removeItem(key: string): Promise<void> {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // ignore
  }
}

export const storage = { getItem, setItem, removeItem };
```

#### `src/theme/ThemeControls.tsx`

```tsx
import { Pressable, StyleSheet, View } from 'react-native';
import { radius } from '@/core';
import { Button } from '@/components/ui/Button';
import { Icon, type IconName } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { useTheme, type ThemePreference } from './theme-context';

/** Sun/moon button used in headers. */
export function ThemeToggle() {
  const { scheme, toggle } = useTheme();
  return (
    <Button
      variant="outline"
      size="icon"
      icon={scheme === 'dark' ? 'sunny-outline' : 'moon-outline'}
      accessibilityLabel={scheme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
      onPress={toggle}
    />
  );
}

const OPTIONS: { value: ThemePreference; label: string; icon: IconName }[] = [
  { value: 'light', label: 'Light', icon: 'sunny-outline' },
  { value: 'dark', label: 'Dark', icon: 'moon-outline' },
  { value: 'system', label: 'System', icon: 'phone-portrait-outline' },
];

/** Three selectable cards (onboarding and settings), same as web. */
export function ThemePicker() {
  const { preference, setPreference, colors } = useTheme();
  return (
    <View accessibilityRole="radiogroup" style={styles.row}>
      {OPTIONS.map((option) => {
        const active = preference === option.value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="radio"
            accessibilityState={{ checked: active }}
            onPress={() => setPreference(option.value)}
            style={[
              styles.option,
              {
                backgroundColor: colors.card,
                borderColor: active ? colors.primary : colors.border,
                borderWidth: active ? 2 : 1,
              },
            ]}
          >
            <Icon name={option.icon} size={20} tone={active ? 'primary' : 'default'} />
            <Text size="sm" weight="semibold">
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 10 },
  option: { flex: 1, alignItems: 'center', gap: 8, paddingVertical: 16, borderRadius: radius.lg },
});
```

#### `src/theme/ThemeProvider.tsx`

```tsx
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Platform, useColorScheme } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { palette, type ColorScheme } from '@/core';
import { storage } from '@/lib/storage';
import { ThemeContext, type ThemeContextValue, type ThemePreference } from './theme-context';

const STORAGE_KEY = 'hbplus-theme';

/**
 * Light / dark / system theme on every platform. The choice is saved with the
 * platform storage (Keychain/Keystore on mobile, localStorage on web).
 */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const system = useColorScheme();
  const [preference, setPreferenceState] = useState<ThemePreference>('system');

  useEffect(() => {
    storage
      .getItem(STORAGE_KEY)
      .then((saved) => {
        if (saved === 'light' || saved === 'dark' || saved === 'system') setPreferenceState(saved);
      })
      .catch(() => undefined);
  }, []);

  const scheme: ColorScheme =
    preference === 'system' ? (system === 'dark' ? 'dark' : 'light') : preference;

  const setPreference = useCallback((next: ThemePreference) => {
    setPreferenceState(next);
    void storage.setItem(STORAGE_KEY, next);
  }, []);

  // Web: keep the page behind the app (overscroll, browser UI) in the same colours.
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    document.documentElement.style.colorScheme = scheme;
    document.body.style.backgroundColor = palette[scheme].background;
  }, [scheme]);

  const toggle = useCallback(() => {
    setPreference(scheme === 'dark' ? 'light' : 'dark');
  }, [scheme, setPreference]);

  const value = useMemo<ThemeContextValue>(
    () => ({ preference, scheme, colors: palette[scheme], setPreference, toggle }),
    [preference, scheme, setPreference, toggle],
  );

  return (
    <ThemeContext.Provider value={value}>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      {children}
    </ThemeContext.Provider>
  );
}
```

#### `src/theme/fonts.ts`

```ts
import { fontFamily } from '@/core';

/** Manrope files bundled with the app (SIL Open Font License, see assets/fonts/OFL.txt). */
export const FONT_ASSETS = {
  [fontFamily.regular]: require('../../assets/fonts/Manrope-Regular.ttf'),
  [fontFamily.medium]: require('../../assets/fonts/Manrope-Medium.ttf'),
  [fontFamily.semibold]: require('../../assets/fonts/Manrope-SemiBold.ttf'),
  [fontFamily.bold]: require('../../assets/fonts/Manrope-Bold.ttf'),
  [fontFamily.extrabold]: require('../../assets/fonts/Manrope-ExtraBold.ttf'),
};
```

#### `src/theme/theme-context.ts`

```ts
import { createContext, useContext } from 'react';
import { palette, type ColorScheme, type ThemeColors } from '@/core';

export type ThemePreference = 'light' | 'dark' | 'system';

export interface ThemeContextValue {
  preference: ThemePreference;
  scheme: ColorScheme;
  colors: ThemeColors;
  setPreference: (preference: ThemePreference) => void;
  toggle: () => void;
}

export const ThemeContext = createContext<ThemeContextValue | null>(null);

/** Used outside the provider (e.g. the root error boundary): plain light theme. */
const FALLBACK: ThemeContextValue = {
  preference: 'light',
  scheme: 'light',
  colors: palette.light,
  setPreference: () => undefined,
  toggle: () => undefined,
};

export function useTheme(): ThemeContextValue {
  return useContext(ThemeContext) ?? FALLBACK;
}
```

**Check**

```bash
bun run typecheck
```

**Commit**

```bash
git add -A
git commit -m "feat(app): add theme, Manrope font, device storage and UI kit"
git push
```

### Step 12: `feat(app): add error handling and feedback components`

Adds the error screens, empty states, toasts, the loading screen and the crash boundary.

**Files in this step:**

- `src/components/feedback/ErrorState.tsx`
- `src/components/feedback/FullScreenLoader.tsx`
- `src/components/feedback/RootErrorBoundary.tsx`
- `src/components/feedback/toast.tsx`

#### `src/components/feedback/ErrorState.tsx`

```tsx
import { StyleSheet, View } from 'react-native';
import type { AppError, ErrorCode } from '@/core';
import { Button } from '@/components/ui/Button';
import { Icon, type IconName } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme/theme-context';

const ICONS: Partial<Record<ErrorCode, IconName>> = {
  NETWORK: 'cloud-offline-outline',
  PERMISSION_DENIED: 'lock-closed-outline',
  AUTH_DOMAIN_RESTRICTED: 'lock-closed-outline',
};

/** The one way screens display an error: icon, title, safe message, optional retry. */
export function ErrorState({
  error,
  onRetry,
  fill = false,
  alwaysRetry = false,
}: {
  error: AppError;
  onRetry?: () => void;
  fill?: boolean;
  /** Offer "Try again" even for non-retryable codes (root boundary). */
  alwaysRetry?: boolean;
}) {
  const { colors } = useTheme();
  return (
    <View accessibilityRole="alert" style={[styles.wrap, fill && { flex: 1 }]}>
      <View style={[styles.icon, { backgroundColor: colors.muted }]}>
        <Icon name={ICONS[error.code] ?? 'alert-circle-outline'} size={20} />
      </View>
      <Text weight="semibold">{error.title}</Text>
      <Text size="sm" tone="muted" style={{ textAlign: 'center', maxWidth: 300 }}>
        {error.message}
      </Text>
      {onRetry && (error.retryable || alwaysRetry) && (
        <Button
          label="Try again"
          icon="refresh"
          variant="outline"
          size="sm"
          onPress={onRetry}
          style={{ marginTop: 6 }}
        />
      )}
    </View>
  );
}

export function EmptyState({
  title,
  description,
  icon = 'file-tray-outline',
}: {
  title: string;
  description?: string;
  icon?: IconName;
}) {
  const { colors } = useTheme();
  return (
    <View style={styles.wrap}>
      <View style={[styles.icon, { backgroundColor: colors.muted }]}>
        <Icon name={icon} size={20} tone="muted" />
      </View>
      <Text weight="semibold">{title}</Text>
      {description && (
        <Text size="sm" tone="muted" style={{ textAlign: 'center' }}>
          {description}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 36,
    paddingHorizontal: 20,
  },
  icon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
});
```

#### `src/components/feedback/FullScreenLoader.tsx`

```tsx
import { ActivityIndicator, View } from 'react-native';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme/theme-context';

/** Shown while the stored session is restored, so protected screens never flash. */
export function FullScreenLoader({ label = 'Loading…' }: { label?: string }) {
  const { colors } = useTheme();
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      style={{
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 12,
        backgroundColor: colors.background,
      }}
    >
      <ActivityIndicator color={colors.primary} />
      <Text size="sm" tone="muted">
        {label}
      </Text>
    </View>
  );
}
```

#### `src/components/feedback/RootErrorBoundary.tsx`

```tsx
import { useMemo } from 'react';
import { View } from 'react-native';
import type { ErrorBoundaryProps } from 'expo-router';
import { palette, reportError } from '@/core';
import { ErrorState } from './ErrorState';

/**
 * Expo Router renders this when a screen throws (exported from the root
 * layout as `ErrorBoundary`). The error is reported once and shown calmly.
 * Uses the light palette directly: the theme provider may be what failed.
 */
export function RootErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  const appError = useMemo(() => reportError(error, { boundary: 'root' }), [error]);
  return (
    <View style={{ flex: 1, backgroundColor: palette.light.background, justifyContent: 'center' }}>
      <ErrorState error={appError} alwaysRetry onRetry={() => void retry()} />
    </View>
  );
}
```

#### `src/components/feedback/toast.tsx`

```tsx
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { radius, toAppError } from '@/core';
import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme/theme-context';

type Tone = 'success' | 'error' | 'info';

interface Toast {
  id: number;
  tone: Tone;
  title: string;
  description?: string;
}

interface ToastApi {
  success: (title: string, description?: string) => void;
  info: (title: string, description?: string) => void;
  /** Accepts anything thrown; shows the AppError's safe title and message. */
  error: (error: unknown) => void;
}

const ToastContext = createContext<ToastApi | null>(null);

const ICONS = {
  success: 'checkmark-circle-outline',
  error: 'alert-circle-outline',
  info: 'information-circle-outline',
} as const;

/** Small toast system (no dependency) for results of user actions. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const [toasts, setToasts] = useState<Toast[]>([]);
  const nextId = useRef(1);

  const dismiss = useCallback(
    (id: number) => setToasts((list) => list.filter((t) => t.id !== id)),
    [],
  );

  const push = useCallback(
    (toast: Omit<Toast, 'id'>) => {
      const id = nextId.current++;
      setToasts((list) => [...list.slice(-1), { ...toast, id }]);
      setTimeout(() => dismiss(id), 4000);
    },
    [dismiss],
  );

  const api = useMemo<ToastApi>(
    () => ({
      success: (title, description) => push({ tone: 'success', title, description }),
      info: (title, description) => push({ tone: 'info', title, description }),
      error: (error) => {
        const appError = toAppError(error);
        push({ tone: 'error', title: appError.title, description: appError.message });
      },
    }),
    [push],
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      <View pointerEvents="box-none" style={[styles.host, { top: insets.top + 8 }]}>
        {toasts.map((toast) => (
          <Pressable
            key={toast.id}
            onPress={() => dismiss(toast.id)}
            accessibilityRole="alert"
            style={[styles.toast, { backgroundColor: colors.card, borderColor: colors.border }]}
          >
            <Icon
              name={ICONS[toast.tone]}
              size={20}
              tone={toast.tone === 'success' ? 'primary' : 'default'}
            />
            <View style={{ flex: 1 }}>
              <Text size="sm" weight="semibold">
                {toast.title}
              </Text>
              {toast.description && (
                <Text size="sm" tone="muted">
                  {toast.description}
                </Text>
              )}
            </View>
          </Pressable>
        ))}
      </View>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastApi {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast must be used inside <ToastProvider>');
  return context;
}

const styles = StyleSheet.create({
  host: { position: 'absolute', left: 16, right: 16, gap: 8 },
  toast: {
    flexDirection: 'row',
    gap: 12,
    padding: 14,
    borderRadius: radius.lg,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
});
```

**Check**

```bash
bun run typecheck
```

**Commit**

```bash
git add -A
git commit -m "feat(app): add error handling and feedback components"
git push
```

### Step 13: `feat(app): add Supabase client and Realtime helper`

Connects the app to Supabase (reads your `.env`) and adds the live-updates helper.

**Files in this step:**

- `src/config/env.ts`
- `src/lib/polyfills.ts`
- `src/lib/polyfills.web.ts`
- `src/lib/realtime.ts`
- `src/lib/supabase.ts`

#### `src/config/env.ts`

```ts
import { AppError, parseAllowedDomains } from '@/core';

/**
 * Expo inlines EXPO_PUBLIC_* variables at build time, so each one is read
 * with its full literal name (no dynamic process.env[name]).
 *
 * A missing value does not crash the bundle: `configError` is set and the
 * root layout shows a clear "App not configured" screen instead.
 */
const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL ?? '';
const supabaseKey = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? '';

const missing = [
  !supabaseUrl && 'EXPO_PUBLIC_SUPABASE_URL',
  !supabaseKey && 'EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY',
].filter(Boolean);

export const configError: AppError | null =
  missing.length > 0
    ? new AppError('CONFIG', {
        message: `Missing ${missing.join(' and ')}. Copy .env.example to .env and fill it in.`,
      })
    : null;

export const env = {
  // A syntactically valid placeholder keeps the client constructible; nothing is called while configError is set.
  supabaseUrl: supabaseUrl || 'https://not-configured.invalid',
  supabaseKey: supabaseKey || 'not-configured',
  allowedDomains: parseAllowedDomains(process.env.EXPO_PUBLIC_ALLOWED_DOMAINS),
} as const;
```

#### `src/lib/polyfills.ts`

```ts
/**
 * Imported first by the root layout.
 * - URL / URLSearchParams: React Native's built-ins are incomplete; Supabase
 *   and the shared OAuth error parser need the full WHATWG versions.
 * - crypto.getRandomValues: lets Supabase create a strong random PKCE verifier.
 */
import 'react-native-url-polyfill/auto';
import { getRandomValues } from 'expo-crypto';

type CryptoLike = { getRandomValues?: typeof getRandomValues };
const globalWithCrypto = globalThis as unknown as { crypto?: CryptoLike };

if (!globalWithCrypto.crypto) {
  globalWithCrypto.crypto = {};
}
if (typeof globalWithCrypto.crypto.getRandomValues !== 'function') {
  globalWithCrypto.crypto.getRandomValues = getRandomValues;
}
```

#### `src/lib/polyfills.web.ts`

```ts
// Browsers already provide URL, URLSearchParams and crypto.getRandomValues.
export {};
```

#### `src/lib/realtime.ts`

```ts
import { supabase } from './supabase';

export type LiveTable = 'profiles' | 'sign_in_events';

interface SubscribeOptions {
  /** Unique channel name per subscriber. */
  channel: string;
  tables: readonly LiveTable[];
  /** Called with the table that changed (any insert, update or delete). */
  onChange: (table: LiveTable, payload: { new: Record<string, unknown> }) => void;
  /** Connected / disconnected, for the "Live" indicator. */
  onStatus?: (connected: boolean) => void;
  /** Optional row filter, e.g. `id=eq.<uuid>`. */
  filter?: string;
}

/**
 * Subscribes to Postgres changes through Supabase Realtime and returns an
 * unsubscribe function. Realtime applies RLS, so only rows the user may read
 * are delivered.
 */
export function subscribeToTables({
  channel,
  tables,
  onChange,
  onStatus,
  filter,
}: SubscribeOptions): () => void {
  const realtime = supabase.channel(channel);
  for (const table of tables) {
    realtime.on(
      'postgres_changes',
      { event: '*', schema: 'public', table, ...(filter ? { filter } : {}) },
      (payload) => onChange(table, { new: (payload.new ?? {}) as Record<string, unknown> }),
    );
  }
  realtime.subscribe((status) => onStatus?.(status === 'SUBSCRIBED'));
  return () => {
    void supabase.removeChannel(realtime);
  };
}
```

#### `src/lib/supabase.ts`

```ts
import { AppState, Platform } from 'react-native';
import { createClient } from '@supabase/supabase-js';
import { env } from '@/config/env';
import { storage } from './storage';

const isWeb = Platform.OS === 'web';

/**
 * The URL the web page was opened with, captured before the Supabase client
 * initialises, so the OAuth callback can read errors such as the
 * domain-restriction message returned by the database hook.
 */
export const INITIAL_URL: string | null = isWeb ? window.location.href : null;

/**
 * One Supabase client for every platform.
 * - storage: Keychain/Keystore on iOS/Android, localStorage on web (lib/storage*.ts).
 * - flowType 'pkce': the browser returns a one-time code; tokens never travel in the URL.
 * - detectSessionInUrl: web exchanges the code automatically on /auth/callback;
 *   native exchanges it itself after the browser sheet closes.
 */
export const supabase = createClient(env.supabaseUrl, env.supabaseKey, {
  auth: {
    storage,
    storageKey: 'hbplus-auth',
    flowType: 'pkce',
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: isWeb,
  },
});

/**
 * On iOS/Android, refresh tokens only while the app is in the foreground
 * (Supabase's recommendation): timers are unreliable in the background.
 */
if (!isWeb) {
  AppState.addEventListener('change', (state) => {
    if (state === 'active') void supabase.auth.startAutoRefresh();
    else void supabase.auth.stopAutoRefresh();
  });
}
```

**Check**

```bash
bun run typecheck
```

**Commit**

```bash
git add -A
git commit -m "feat(app): add Supabase client and Realtime helper"
git push
```

### Step 14: `feat(auth): add Google sign-in for web and mobile, demo email sign-in and route guards`

Google sign-in for web and phones, the demo email sign-in, the auth state and the route guards.

**Files in this step:**

- `src/features/auth/AuthProvider.tsx`
- `src/features/auth/RequireAuth.tsx`
- `src/features/auth/auth-context.ts`
- `src/features/auth/auth.service.ts`
- `src/features/auth/auth.service.web.ts`
- `src/features/auth/session.ts`
- `src/features/auth/useAuth.ts`
- `src/features/profile/profile.service.ts`

#### `src/features/auth/AuthProvider.tsx`

```tsx
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { Session } from '@supabase/supabase-js';
import { AppError, isAllowedEmail, toAppError, type Profile } from '@/core';
import { env } from '@/config/env';
import { supabase } from '@/lib/supabase';
import { fetchMyProfile, subscribeToProfile } from '@/features/profile/profile.service';
import { AuthContext, type AuthContextValue, type AuthStatus } from './auth-context';
import { endSession, signInWithEmail as emailSignIn, startGoogleSignIn } from './auth.service';

interface AuthState {
  status: AuthStatus;
  session: Session | null;
  profile: Profile | null;
}

const SIGNED_OUT: AuthState = { status: 'unauthenticated', session: null, profile: null };

/**
 * Single source of truth for auth state, on every platform. Each session
 * Supabase reports passes three checks before the app treats the user as
 * signed in:
 *   1. the email domain is allowed (core rule),
 *   2. the profile row is readable (RLS re-checks the domain on the server),
 *   3. otherwise the session is ended immediately and an AppError is shown.
 * While signed in, the user's own profile is kept live via Realtime (e.g. an
 * admin promoting them shows the Users section without a reload).
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({
    status: 'loading',
    session: null,
    profile: null,
  });
  const [error, setError] = useState<AppError | null>(null);
  const [pending, setPending] = useState<AuthContextValue['pending']>(null);
  const [isSigningOut, setIsSigningOut] = useState(false);

  const stateRef = useRef(state);
  useEffect(() => {
    stateRef.current = state;
  }, [state]);
  const runId = useRef(0);

  const rejectSession = useCallback(async (reason: AppError) => {
    setError(reason);
    setState(SIGNED_OUT);
    await endSession().catch(() => undefined); // local state is already cleared
  }, []);

  const handleSession = useCallback(
    async (session: Session | null) => {
      const run = ++runId.current;
      if (!session) {
        setState(SIGNED_OUT);
        return;
      }

      // Same user, new tokens (refresh or duplicate event): keep the profile.
      const current = stateRef.current;
      if (current.status === 'authenticated' && current.profile?.id === session.user.id) {
        setState({ ...current, session });
        return;
      }

      if (!isAllowedEmail(session.user.email, env.allowedDomains)) {
        await rejectSession(new AppError('AUTH_DOMAIN_RESTRICTED'));
        return;
      }

      setState((prev) => ({ ...prev, status: 'loading' }));
      try {
        const profile = await fetchMyProfile(session.user.id);
        if (run !== runId.current) return; // a newer event took over
        if (!profile) {
          await rejectSession(new AppError('AUTH_DOMAIN_RESTRICTED'));
          return;
        }
        setState({ status: 'authenticated', session, profile });
      } catch (err) {
        if (run !== runId.current) return;
        await rejectSession(toAppError(err));
      }
    },
    [rejectSession],
  );

  useEffect(() => {
    let active = true;
    // INITIAL_SESSION (restored from storage, or after the web OAuth code
    // exchange), then SIGNED_IN / SIGNED_OUT / TOKEN_REFRESHED as they happen.
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      // Defer: calling Supabase inside this callback can deadlock the client.
      setTimeout(() => {
        if (active) void handleSession(session);
      }, 0);
    });
    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, [handleSession]);

  // Live updates to the signed-in user's own profile (role, name, sign-in count).
  const profileId = state.status === 'authenticated' ? state.profile?.id : undefined;
  useEffect(() => {
    if (!profileId) return;
    return subscribeToProfile(profileId, (profile) =>
      setState((prev) => (prev.status === 'authenticated' ? { ...prev, profile } : prev)),
    );
  }, [profileId]);

  const signInWithGoogle = useCallback(async () => {
    setError(null);
    setPending('google');
    try {
      const result = await startGoogleSignIn();
      if (result === 'redirecting') return; // web: the page is leaving for Google
    } catch (err) {
      setError(toAppError(err));
    }
    setPending(null);
  }, []);

  const signInWithEmail = useCallback(async (email: string, password: string) => {
    setError(null);
    setPending('email');
    try {
      await emailSignIn(email, password); // onAuthStateChange takes it from here
    } catch (err) {
      setError(toAppError(err));
    } finally {
      setPending(null);
    }
  }, []);

  const signOut = useCallback(async () => {
    setIsSigningOut(true);
    try {
      await endSession();
    } catch {
      // Even if the network call fails, local state is cleared below.
    } finally {
      setState(SIGNED_OUT);
      setIsSigningOut(false);
    }
  }, []);

  const setProfile = useCallback((profile: Profile) => {
    setState((prev) => (prev.status === 'authenticated' ? { ...prev, profile } : prev));
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      status: state.status,
      session: state.session,
      user: state.session?.user ?? null,
      profile: state.profile,
      error,
      pending,
      isSigningOut,
      signInWithGoogle,
      signInWithEmail,
      signOut,
      setError,
      setProfile,
    }),
    [state, error, pending, isSigningOut, signInWithGoogle, signInWithEmail, signOut, setProfile],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
```

#### `src/features/auth/RequireAuth.tsx`

```tsx
import type { ReactNode } from 'react';
import { Redirect } from 'expo-router';
import { FullScreenLoader } from '@/components/feedback/FullScreenLoader';
import { useAuth } from './useAuth';

/**
 * Route guard for every signed-in screen, on every platform. Typing
 * /dashboard into the browser while signed out lands on /login, and nothing
 * protected renders while the session is being restored.
 * (UI only: the data itself is protected by RLS in the database.)
 */
export function RequireAuth({ children }: { children: ReactNode }) {
  const { status } = useAuth();
  if (status === 'loading') return <FullScreenLoader label="Checking your session…" />;
  if (status === 'unauthenticated') return <Redirect href="/login" />;
  return <>{children}</>;
}

/** Login is for signed-out users only. */
export function RequireGuest({ children }: { children: ReactNode }) {
  const { status } = useAuth();
  if (status === 'loading') return <FullScreenLoader />;
  if (status === 'authenticated') return <Redirect href="/dashboard" />;
  return <>{children}</>;
}

/** "/" : send people where they belong once the session is known. */
export function AuthRedirect() {
  const { status } = useAuth();
  if (status === 'loading') return <FullScreenLoader label="Checking your session…" />;
  return <Redirect href={status === 'authenticated' ? '/dashboard' : '/login'} />;
}
```

#### `src/features/auth/auth-context.ts`

```ts
import { createContext } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import type { AppError, Profile } from '@/core';

export type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated';

export interface AuthContextValue {
  status: AuthStatus;
  session: Session | null;
  user: User | null;
  profile: Profile | null;
  /** Error from the last sign-in attempt, shown on the login screen. */
  error: AppError | null;
  /** Which sign-in is running, for per-button loading states. */
  pending: 'google' | 'email' | null;
  isSigningOut: boolean;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  setError: (error: AppError | null) => void;
  /** Replace the cached profile after a successful update. */
  setProfile: (profile: Profile) => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
```

#### `src/features/auth/auth.service.ts`

```ts
/**
 * NATIVE (iOS/Android) Google sign-in. The web version is auth.service.web.ts.
 */
import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import {
  AUTH_CALLBACK_PATH,
  AppError,
  oauthRedirectError,
  readOAuthRedirect,
  reportError,
} from '@/core';
import { env } from '@/config/env';
import { supabase } from '@/lib/supabase';

WebBrowser.maybeCompleteAuthSession();

/**
 * Where Google/Supabase send the user back to:
 *   development or store build -> hbplus://auth/callback   (scheme in app.json)
 *   Expo Go                    -> exp://<lan-ip>:8081/--/auth/callback
 * Each must be listed in Supabase -> Authentication -> URL Configuration.
 */
export const REDIRECT_URL = Linking.createURL(AUTH_CALLBACK_PATH);

export type GoogleSignInResult = 'success' | 'cancelled' | 'redirecting';

/**
 * Native OAuth with PKCE:
 *  1. Ask Supabase for the Google URL (without opening it).
 *  2. Open it in a secure system browser sheet (ASWebAuthenticationSession / Custom Tabs).
 *  3. The sheet closes on the deep link; read `code` or `error` from it.
 *  4. Exchange the code (plus the verifier stored on this device) for a session.
 * Throws AppError; resolves to 'cancelled' if the user closes the sheet.
 */
export async function startGoogleSignIn(): Promise<GoogleSignInResult> {
  const queryParams: Record<string, string> = { prompt: 'select_account' };
  // `hd` only pre-filters Google's account picker. It is a hint, not security.
  if (env.allowedDomains.length === 1) queryParams.hd = env.allowedDomains[0]!;

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: REDIRECT_URL, skipBrowserRedirect: true, queryParams },
  });
  if (error || !data.url)
    throw reportError(error ?? new AppError('AUTH_FAILED'), { op: 'auth.start' });

  const result = await WebBrowser.openAuthSessionAsync(data.url, REDIRECT_URL);
  if (result.type !== 'success') return 'cancelled';

  const params = readOAuthRedirect(result.url);
  const redirectError = oauthRedirectError(params.error, params.errorDescription);
  if (redirectError) throw redirectError; // e.g. the database hook rejected a gmail.com account
  if (!params.code) throw new AppError('AUTH_FAILED');

  const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(params.code);
  if (exchangeError) throw reportError(exchangeError, { op: 'auth.exchange' });
  return 'success';
}

export { endSession, signInWithEmail } from './session';
```

#### `src/features/auth/auth.service.web.ts`

```ts
/**
 * WEB Google sign-in. Metro picks this file on web; native uses auth.service.ts.
 * The tab leaves for Google and comes back to /auth/callback, where the
 * Supabase client exchanges the one-time PKCE code automatically.
 */
import { AUTH_CALLBACK_PATH, AppError } from '@/core';
import { env } from '@/config/env';
import { supabase } from '@/lib/supabase';

export const REDIRECT_URL = `${window.location.origin}/${AUTH_CALLBACK_PATH}`;

export type GoogleSignInResult = 'success' | 'cancelled' | 'redirecting';

export async function startGoogleSignIn(): Promise<GoogleSignInResult> {
  const queryParams: Record<string, string> = { prompt: 'select_account' };
  // `hd` only pre-filters Google's account picker. It is a hint, not security.
  if (env.allowedDomains.length === 1) queryParams.hd = env.allowedDomains[0]!;

  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: REDIRECT_URL, queryParams },
  });
  if (error) throw new AppError('AUTH_FAILED', { cause: error });
  return 'redirecting';
}

export { endSession, signInWithEmail } from './session';
```

#### `src/features/auth/session.ts`

```ts
import { AppError, isAllowedEmail, reportError } from '@/core';
import { env } from '@/config/env';
import { supabase } from '@/lib/supabase';

/**
 * Email + password sign-in, used only by the demo accounts in the README.
 * The same domain rule applies before anything is sent.
 */
export async function signInWithEmail(email: string, password: string): Promise<void> {
  const normalized = email.trim().toLowerCase();
  if (!isAllowedEmail(normalized, env.allowedDomains)) throw new AppError('AUTH_DOMAIN_RESTRICTED');
  if (!password) throw new AppError('VALIDATION', { message: 'Enter your password.' });

  const { error } = await supabase.auth.signInWithPassword({ email: normalized, password });
  if (!error) return;
  if (error.message.toLowerCase().includes('invalid login credentials')) {
    throw new AppError('AUTH_FAILED', { message: 'Email or password is incorrect.', cause: error });
  }
  throw reportError(error, { op: 'auth.signInWithEmail' });
}

/** Revokes this device's refresh token on the server and clears stored tokens. */
export async function endSession(): Promise<void> {
  const { error } = await supabase.auth.signOut({ scope: 'local' });
  if (error) throw reportError(error, { op: 'auth.signOut' });
}
```

#### `src/features/auth/useAuth.ts`

```ts
import { useContext } from 'react';
import { AuthContext } from './auth-context';

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside <AuthProvider>');
  return context;
}
```

#### `src/features/profile/profile.service.ts`

```ts
import { PROFILE_COLUMNS, reportError, type AppRole, type Profile } from '@/core';
import { subscribeToTables } from '@/lib/realtime';
import { supabase } from '@/lib/supabase';

/**
 * All profile reads/writes in one place. Failures become AppErrors here,
 * so screens never see raw Supabase errors.
 */

/** Own profile, or null when RLS hides it (e.g. the email domain is not allowed). */
export async function fetchMyProfile(userId: string): Promise<Profile | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select(PROFILE_COLUMNS)
    .eq('id', userId)
    .maybeSingle<Profile>();
  if (error) throw reportError(error, { op: 'profile.fetchMine' });
  return data;
}

/** Admins get every row; RLS gives other users only their own. */
export async function listProfiles(): Promise<Profile[]> {
  const { data, error } = await supabase
    .from('profiles')
    .select(PROFILE_COLUMNS)
    .order('created_at', { ascending: true })
    .returns<Profile[]>();
  if (error) throw reportError(error, { op: 'profile.list' });
  return data ?? [];
}

/** Only full_name is updatable (column-level GRANT). */
export async function updateMyProfile(
  userId: string,
  changes: { full_name: string },
): Promise<Profile> {
  const { data, error } = await supabase
    .from('profiles')
    .update(changes)
    .eq('id', userId)
    .select(PROFILE_COLUMNS)
    .single<Profile>();
  if (error) throw reportError(error, { op: 'profile.update' });
  return data;
}

/** Admin only: the database function checks the caller's role. */
export async function setUserRole(userId: string, role: AppRole): Promise<Profile> {
  const { data, error } = await supabase
    .rpc('set_user_role', { target_user: userId, new_role: role })
    .single<Profile>();
  if (error) throw reportError(error, { op: 'profile.setRole' });
  return data;
}

/** Live updates to one profile (the signed-in user's own row). */
export function subscribeToProfile(
  userId: string,
  onUpdate: (profile: Profile) => void,
): () => void {
  return subscribeToTables({
    channel: `profile-${userId}`,
    tables: ['profiles'],
    filter: `id=eq.${userId}`,
    onChange: (_table, payload) => {
      if (payload.new.id === userId) onUpdate(payload.new as unknown as Profile);
    },
  });
}
```

**Check**

```bash
bun run typecheck
```

**Commit**

```bash
git add -A
git commit -m "feat(auth): add Google sign-in for web and mobile, demo email sign-in and route guards"
git push
```

### Step 15: `feat(auth): add login and OAuth callback screens`

The Login page, the OAuth callback page, the real root layout and the `/` redirect.

**Files in this step:**

- `src/app/(auth)/_layout.tsx`
- `src/app/(auth)/login.tsx`
- `src/app/_layout.tsx` _(updated)_
- `src/app/auth/callback.tsx`
- `src/app/index.tsx` _(updated)_
- `src/features/auth/screens/AuthCallbackScreen.tsx`
- `src/features/auth/screens/LoginScreen.tsx`

#### `src/app/(auth)/_layout.tsx`

```tsx
import { Slot } from 'expo-router';
import { RequireGuest } from '@/features/auth/RequireAuth';

/** Screens for signed-out users. Signed-in users are sent to the dashboard. */
export default function AuthLayout() {
  return (
    <RequireGuest>
      <Slot />
    </RequireGuest>
  );
}
```

#### `src/app/(auth)/login.tsx`

```tsx
export { LoginScreen as default } from '@/features/auth/screens/LoginScreen';
```

#### `src/app/_layout.tsx` (updated)

```tsx
import '@/lib/polyfills'; // must stay first (empty on web)

import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ErrorState } from '@/components/feedback/ErrorState';
import { ToastProvider } from '@/components/feedback/toast';
import { configError } from '@/config/env';
import { AuthProvider } from '@/features/auth/AuthProvider';
import { FONT_ASSETS } from '@/theme/fonts';
import { ThemeProvider } from '@/theme/ThemeProvider';
import { useTheme } from '@/theme/theme-context';

// Any error thrown while rendering a screen lands in this boundary.
export { RootErrorBoundary as ErrorBoundary } from '@/components/feedback/RootErrorBoundary';

function RootStack() {
  const { colors } = useTheme();
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: 'fade',
        contentStyle: { backgroundColor: colors.background },
      }}
    />
  );
}

/**
 * Root of the app on iOS, Android and web. Route protection lives in the
 * group layouts: (auth) is for signed-out users, (app) for signed-in users.
 */
export default function RootLayout() {
  // Manrope is bundled in assets/fonts; render nothing until it is ready (splash stays up).
  const [fontsLoaded, fontError] = useFonts(FONT_ASSETS);
  if (!fontsLoaded && !fontError) return null;

  if (configError) {
    return (
      <SafeAreaProvider>
        <ThemeProvider>
          <ErrorState error={configError} fill />
        </ThemeProvider>
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <ToastProvider>
          <AuthProvider>
            <RootStack />
          </AuthProvider>
        </ToastProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
```

#### `src/app/auth/callback.tsx`

```tsx
export { AuthCallbackScreen as default } from '@/features/auth/screens/AuthCallbackScreen';
```

#### `src/app/index.tsx` (updated)

```tsx
// "/" → the dashboard when signed in, otherwise the login page.
export { AuthRedirect as default } from '@/features/auth/RequireAuth';
```

#### `src/features/auth/screens/AuthCallbackScreen.tsx`

```tsx
import { useEffect } from 'react';
import { Platform } from 'react-native';
import { Redirect } from 'expo-router';
import { oauthRedirectError, readOAuthRedirect } from '@/core';
import { FullScreenLoader } from '@/components/feedback/FullScreenLoader';
import { INITIAL_URL } from '@/lib/supabase';
import { useAuth } from '../useAuth';

/**
 * Google returns here.
 * - Web: ?code=… is exchanged by the Supabase client; ?error=… (for example
 *   the database hook rejecting a gmail.com account) is shown on /login.
 * - iOS/Android: the deep link also opens this route; the auth service has
 *   already read the URL from the browser sheet, so this screen only waits.
 */
export function AuthCallbackScreen() {
  const { status, pending, setError } = useAuth();

  useEffect(() => {
    if (Platform.OS !== 'web') return;
    for (const url of [window.location.href, INITIAL_URL]) {
      if (!url) continue;
      const { error, errorDescription } = readOAuthRedirect(url);
      const appError = oauthRedirectError(error, errorDescription);
      if (appError) {
        setError(appError);
        return;
      }
    }
  }, [setError]);

  if (status === 'loading' || pending === 'google')
    return <FullScreenLoader label="Verifying your account…" />;
  return <Redirect href={status === 'authenticated' ? '/dashboard' : '/login'} />;
}
```

#### `src/features/auth/screens/LoginScreen.tsx`

```tsx
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { radius } from '@/core';
import { Logo } from '@/components/layout/Logo';
import { Screen } from '@/components/layout/Screen';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Icon } from '@/components/ui/Icon';
import { Input } from '@/components/ui/Input';
import { Text } from '@/components/ui/Text';
import { env } from '@/config/env';
import { useResponsiveLayout } from '@/hooks/useResponsiveLayout';
import { ThemeToggle } from '@/theme/ThemeControls';
import { useTheme } from '@/theme/theme-context';
import { useAuth } from '../useAuth';

export function LoginScreen() {
  const { signInWithGoogle, signInWithEmail, pending, error } = useAuth();
  const { colors } = useTheme();
  const { insets, gutter } = useResponsiveLayout();
  const [showEmail, setShowEmail] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const domains = env.allowedDomains.map((d) => `@${d}`).join(', ');

  const header = (
    <View
      style={{
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 8,
        paddingLeft: insets.left + gutter,
        paddingRight: insets.right + gutter,
      }}
    >
      <Logo size={28} />
      <ThemeToggle />
    </View>
  );

  return (
    <Screen header={header} centered>
      <View style={{ width: '100%', maxWidth: 400, alignSelf: 'center', gap: 20 }}>
        <View style={{ alignItems: 'center', gap: 16 }}>
          <View style={{ alignItems: 'center', gap: 6 }}>
            <Text size="2xl" weight="bold">
              Sign in to HBPLUS
            </Text>
            <Text size="sm" tone="muted" style={{ textAlign: 'center' }}>
              Use your official Google account to continue.
            </Text>
          </View>
        </View>

        <Card>
          {error && (
            <View
              accessibilityRole="alert"
              style={{
                flexDirection: 'row',
                gap: 10,
                padding: 12,
                borderRadius: radius.md,
                borderWidth: 1,
                borderColor: colors.border,
                backgroundColor: colors.muted,
              }}
            >
              <Icon name="alert-circle-outline" size={20} />
              <View style={{ flex: 1 }}>
                <Text size="sm" weight="semibold">
                  {error.title}
                </Text>
                <Text size="sm" tone="muted">
                  {error.message}
                </Text>
              </View>
            </View>
          )}

          <Button
            size="lg"
            icon="log-in-outline"
            label={pending === 'google' ? 'Waiting for Google…' : 'Login with Google'}
            loading={pending === 'google'}
            disabled={pending !== null}
            onPress={() => void signInWithGoogle()}
          />

          <View
            style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 }}
          >
            <Icon name="shield-checkmark-outline" size={14} tone="primary" />
            <Text size="xs" tone="muted">
              Only {domains} accounts can access this app.
            </Text>
          </View>

          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <View style={{ flex: 1, height: 1, backgroundColor: colors.border }} />
            <Pressable
              accessibilityRole="button"
              onPress={() => setShowEmail((v) => !v)}
              hitSlop={8}
            >
              <Text size="xs" weight="semibold" tone="muted">
                {showEmail ? 'Hide email sign-in' : 'Sign in with email'}
              </Text>
            </Pressable>
            <View style={{ flex: 1, height: 1, backgroundColor: colors.border }} />
          </View>

          {showEmail && (
            <View style={{ gap: 12 }}>
              <Input
                label="Email"
                value={email}
                onChangeText={setEmail}
                placeholder={`name${domains.split(',')[0]}`}
                autoCapitalize="none"
                autoComplete="email"
                keyboardType="email-address"
                textContentType="username"
              />
              <Input
                label="Password"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                autoComplete="password"
                textContentType="password"
                onSubmitEditing={() => void signInWithEmail(email, password)}
              />
              <Button
                variant="secondary"
                label="Sign in"
                loading={pending === 'email'}
                disabled={pending !== null || !email || !password}
                onPress={() => void signInWithEmail(email, password)}
              />
              <Text size="xs" tone="muted" style={{ textAlign: 'center' }}>
                For the demo accounts listed in the README.
              </Text>
            </View>
          )}
        </Card>
      </View>
    </Screen>
  );
}
```

**Check**

```bash
bun run typecheck
```

**Commit**

```bash
git add -A
git commit -m "feat(auth): add login and OAuth callback screens"
git push
```

### Test locally #1: the login page and the domain rule

```bash
bun run web
```

Your browser opens `http://localhost:8081` and shows the login page:
- Click **Login with Google** and choose a `@gmail.com` account → you're sent back with **"Access restricted. Please login using your official domain email."** ✅
- In Supabase → *Authentication → Users*, nothing was created for that Gmail account.
- The dashboard comes in Step 18, so an allowed account would land on a "not found" page for now. That's expected.

Stop the server with `Ctrl + C`. (See the note under Setup F if typecheck then complains about `"/dashboard"`.)

### Step 16: `feat(dashboard): add live data, profile, session and activity cards`

The dashboard: live data, profile card, session & security, team numbers, sign-ins chart and recent sign-ins.

**Files in this step:**

- `src/components/charts/DotColumns.tsx`
- `src/components/layout/PageHeader.tsx`
- `src/features/activity/activity.service.ts`
- `src/features/dashboard/components/ActivityCard.tsx`
- `src/features/dashboard/components/ChangeText.tsx`
- `src/features/dashboard/components/DashboardData.tsx`
- `src/features/dashboard/components/DashboardScreen.tsx`
- `src/features/dashboard/components/ProfileCard.tsx`
- `src/features/dashboard/components/RecentSignIns.tsx`
- `src/features/dashboard/components/SessionCard.tsx`
- `src/features/dashboard/components/StatCard.tsx`
- `src/features/dashboard/nav-icons.ts`
- `src/features/dashboard/screens/OverviewScreen.tsx`
- `src/features/dashboard/state/LiveDataProvider.tsx`
- `src/features/dashboard/state/dashboard-context.ts`
- `src/features/shell/shell-context.ts`

#### `src/components/charts/DotColumns.tsx`

```tsx
import { useState } from 'react';
import { View } from 'react-native';
import { useTheme } from '@/theme/theme-context';

export interface DotColumn {
  level: number;
  tone?: 'solid' | 'faint';
}

interface DotColumnsProps {
  columns: readonly DotColumn[];
  rows?: number;
  /** Max dot size; dots shrink to fit the available width. */
  dot?: number;
  gap?: number;
  /** Fill the parent's width (otherwise size to `dot`). */
  fluid?: boolean;
  /** Dots side by side per column: wider bars when there are few columns. */
  lanes?: number;
  accessibilityLabel: string;
}

/** Dot-matrix bar chart: Views and solid colours only (no chart library, no gradients). */
export function DotColumns({
  columns,
  rows = 8,
  dot = 5,
  gap = 3,
  fluid = false,
  lanes = 1,
  accessibilityLabel,
}: DotColumnsProps) {
  const { colors } = useTheme();
  const [width, setWidth] = useState(0);

  const count = (columns.length || 1) * lanes;
  const columnGap = lanes > 1 ? gap * 3 : gap;
  const size =
    fluid && width > 0
      ? Math.min(
          dot,
          (width - gap * (count - columns.length) - columnGap * (columns.length - 1)) / count,
        )
      : dot;

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={accessibilityLabel}
      onLayout={fluid ? (event) => setWidth(event.nativeEvent.layout.width) : undefined}
      style={{
        flexDirection: 'row',
        alignItems: 'flex-end',
        justifyContent: fluid ? 'space-between' : 'flex-start',
        gap: fluid ? 0 : columnGap,
        alignSelf: fluid ? 'stretch' : 'auto',
      }}
    >
      {columns.map((column, index) => (
        <View key={index} style={{ flexDirection: 'row', gap }}>
          {Array.from({ length: lanes }, (_, lane) => (
            <View key={lane} style={{ flexDirection: 'column-reverse', gap }}>
              {Array.from({ length: rows }, (_, row) => {
                const filled = row < column.level;
                return (
                  <View
                    key={row}
                    style={{
                      width: size,
                      height: size,
                      borderRadius: size / 2,
                      backgroundColor: filled ? colors.primary : colors.dotEmpty,
                      opacity: filled && column.tone === 'faint' ? 0.3 : 1,
                    }}
                  />
                );
              })}
            </View>
          ))}
        </View>
      ))}
    </View>
  );
}
```

#### `src/components/layout/PageHeader.tsx`

```tsx
import type { ReactNode } from 'react';
import { View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { Text } from '@/components/ui/Text';
import { useShell } from '@/features/shell/shell-context';
import { useResponsiveLayout } from '@/hooks/useResponsiveLayout';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
}

/** Page title + subtitle + actions, on every platform. */
export function PageHeader({ title, subtitle, actions }: PageHeaderProps) {
  const { insets, gutter, isWide } = useResponsiveLayout();
  const { openMenu } = useShell();

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 10,
        paddingTop: isWide ? 24 : 8,
        paddingBottom: 12,
        paddingLeft: insets.left + gutter,
        paddingRight: insets.right + gutter,
      }}
    >
      {openMenu && (
        <Button
          variant="outline"
          size="icon"
          icon="menu"
          accessibilityLabel="Open menu"
          onPress={openMenu}
        />
      )}
      <View style={{ flex: 1, minWidth: 140 }}>
        <Text
          size={isWide ? '3xl' : '2xl'}
          weight="bold"
          numberOfLines={isWide ? 1 : 2}
          style={{ letterSpacing: -0.5 }}
        >
          {title}
        </Text>
        {subtitle && (
          <Text size="sm" tone="muted" numberOfLines={1}>
            {subtitle}
          </Text>
        )}
      </View>
      {actions && (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>{actions}</View>
      )}
    </View>
  );
}
```

#### `src/features/activity/activity.service.ts`

```ts
import {
  SIGN_IN_COLUMNS,
  parseWorkspaceStats,
  reportError,
  type SignInEvent,
  type WorkspaceStats,
} from '@/core';
import { supabase } from '@/lib/supabase';

/**
 * Reads for the dashboard. Every number comes from the database:
 * sign-ins are written by a trigger when someone actually signs in.
 */

/** Team counts (no personal data), with days counted in `timeZone`. */
export async function fetchWorkspaceStats(timeZone: string, days = 14): Promise<WorkspaceStats> {
  const { data, error } = await supabase.rpc('workspace_stats', { p_tz: timeZone, p_days: days });
  if (error) throw reportError(error, { op: 'activity.stats' });
  return parseWorkspaceStats(data);
}

/**
 * Latest sign-ins. RLS decides what comes back: users get their own,
 * admins get everyone's (with the member's name and picture).
 */
export async function listRecentSignIns(limit = 8): Promise<SignInEvent[]> {
  const { data, error } = await supabase
    .from('sign_in_events')
    .select(`${SIGN_IN_COLUMNS}, profile:profiles(full_name, email, avatar_url)`)
    .order('created_at', { ascending: false })
    .limit(limit)
    .returns<SignInEvent[]>();
  if (error) throw reportError(error, { op: 'activity.recent' });
  return data ?? [];
}
```

#### `src/features/dashboard/components/ActivityCard.tsx`

```tsx
import { View } from 'react-native';
import { busiestDay, formatIsoDay, formatNumber, scaleToLevels, type WorkspaceStats } from '@/core';
import { DotColumns } from '@/components/charts/DotColumns';
import { Card, CardHeader } from '@/components/ui/Card';
import { Separator } from '@/components/ui/Skeleton';
import { Text } from '@/components/ui/Text';

const ROWS = 8;

function Figure({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ flex: 1, gap: 2 }}>
      <Text size="xs" tone="muted">
        {label}
      </Text>
      <Text size="xl" weight="bold">
        {value}
      </Text>
    </View>
  );
}

/** Team sign-ins per day (from `workspace_stats`), as a dot chart. */
export function ActivityCard({ stats }: { stats: WorkspaceStats }) {
  const { daily } = stats;
  const levels = scaleToLevels(
    daily.map((d) => d.count),
    ROWS,
  );
  const total = daily.reduce((sum, d) => sum + d.count, 0);
  const average = daily.length ? total / daily.length : 0;
  const busiest = busiestDay(daily);
  const first = daily[0];

  return (
    <Card style={{ flexGrow: 1 }}>
      <CardHeader
        title="Team sign-ins"
        description={`Last ${daily.length} days · ${formatNumber(total)} in total`}
      />
      <DotColumns
        fluid
        rows={ROWS}
        dot={12}
        gap={4}
        columns={levels.map((level) => ({ level }))}
        accessibilityLabel={daily.map((d) => `${formatIsoDay(d.date)}: ${d.count}`).join(', ')}
      />
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Text size="xs" tone="muted">
          {first ? formatIsoDay(first.date) : ''}
        </Text>
        <Text size="xs" tone="muted">
          Today
        </Text>
      </View>
      <Separator />
      <View style={{ flexDirection: 'row', gap: 12 }}>
        <Figure label="Today" value={formatNumber(stats.signInsToday)} />
        <Figure label="Last 7 days" value={formatNumber(stats.signIns7d)} />
        <Figure label="Daily average" value={average.toFixed(1)} />
      </View>
      <Text size="sm" tone="muted">
        {busiest
          ? `Busiest day: ${formatIsoDay(busiest.date)} with ${busiest.count} sign-in${busiest.count === 1 ? '' : 's'}.`
          : 'No sign-ins yet in this period.'}
      </Text>
    </Card>
  );
}
```

#### `src/features/dashboard/components/ChangeText.tsx`

```tsx
import { View } from 'react-native';
import { formatChange } from '@/core';
import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';

/** "+20.0% vs previous 7 days". Up = blue, down = foreground. */
export function ChangeText({ change }: { change: number | null }) {
  if (change === null) {
    return (
      <Text size="xs" tone="muted">
        No activity the week before
      </Text>
    );
  }
  const up = change >= 0;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, flexWrap: 'wrap' }}>
      <Icon name={up ? 'arrow-up' : 'arrow-down'} size={12} tone={up ? 'primary' : 'default'} />
      <Text size="xs" weight="semibold" tone={up ? 'primary' : 'default'}>
        {formatChange(change)}
      </Text>
      <Text size="xs" tone="muted">
        vs previous 7 days
      </Text>
    </View>
  );
}
```

#### `src/features/dashboard/components/DashboardData.tsx`

```tsx
import type { ReactNode } from 'react';
import { ErrorState } from '@/components/feedback/ErrorState';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { useLiveData } from '../state/dashboard-context';

/** Skeleton on first load, retryable ErrorState on failure, otherwise the screen. */
export function DashboardData({ children }: { children: ReactNode }) {
  const { stats, loading, error, reload } = useLiveData();

  if (error && !stats) {
    return (
      <Card>
        <ErrorState error={error} onRetry={reload} />
      </Card>
    );
  }
  if (loading && !stats) {
    return (
      <>
        <Skeleton style={{ height: 180 }} />
        <Skeleton style={{ height: 110 }} />
        <Skeleton style={{ height: 240 }} />
      </>
    );
  }
  return <>{children}</>;
}
```

#### `src/features/dashboard/components/DashboardScreen.tsx`

```tsx
import type { ReactNode } from 'react';
import { Platform } from 'react-native';
import { PageHeader } from '@/components/layout/PageHeader';
import { Screen } from '@/components/layout/Screen';
import { LiveBadge } from '@/components/ui/LiveBadge';
import { ThemeToggle } from '@/theme/ThemeControls';
import { useLiveData } from '../state/dashboard-context';
import { DashboardData } from './DashboardData';

interface DashboardScreenProps {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  /** Skip the dashboard loading/error gate (screens that need only the profile). */
  ungated?: boolean;
  children: ReactNode;
}

/** Shell for every signed-in screen: header, live status, theme, pull-to-refresh, data states. */
export function DashboardScreen({
  title,
  subtitle,
  actions,
  ungated,
  children,
}: DashboardScreenProps) {
  const { loading, reload, isLive } = useLiveData();
  return (
    <Screen
      insideTabs={Platform.OS !== 'web'}
      header={
        <PageHeader
          title={title}
          subtitle={subtitle}
          actions={
            <>
              {actions}
              <LiveBadge live={isLive} />
              <ThemeToggle />
            </>
          }
        />
      }
      refreshing={loading}
      onRefresh={reload}
    >
      {ungated ? children : <DashboardData>{children}</DashboardData>}
    </Screen>
  );
}
```

#### `src/features/dashboard/components/ProfileCard.tsx`

```tsx
import type { ReactNode } from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import {
  ROLE_LABEL,
  displayName,
  formatDate,
  formatRelative,
  getEmailDomain,
  providerLabel,
} from '@/core';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Icon, type IconName } from '@/components/ui/Icon';
import { Separator } from '@/components/ui/Skeleton';
import { Text } from '@/components/ui/Text';
import { useAuth } from '@/features/auth/useAuth';
import { useNow } from '@/hooks/useNow';

function Detail({ icon, label, children }: { icon: IconName; label: string; children: ReactNode }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 9 }}>
      <Icon name={icon} size={16} tone="muted" />
      <Text size="sm" tone="muted" style={{ flex: 1 }}>
        {label}
      </Text>
      <Text size="sm" weight="semibold" numberOfLines={1} style={{ flexShrink: 1 }}>
        {children}
      </Text>
    </View>
  );
}

/** The signed-in user, exactly as stored in `profiles` (name and picture come from Google). */
export function ProfileCard() {
  const { profile, signOut, isSigningOut } = useAuth();
  const now = useNow(30_000);
  if (!profile) return null;

  return (
    <Card style={{ flexGrow: 1, gap: 12 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <Avatar uri={profile.avatar_url} name={displayName(profile)} size={56} />
        <View style={{ flex: 1, gap: 2 }}>
          <Text size="lg" weight="bold" numberOfLines={1}>
            {displayName(profile)}
          </Text>
          <Text size="sm" tone="muted" numberOfLines={1}>
            {profile.email}
          </Text>
          <View style={{ flexDirection: 'row', gap: 6, marginTop: 6, flexWrap: 'wrap' }}>
            <Badge
              label={ROLE_LABEL[profile.role]}
              variant={profile.role === 'admin' ? 'soft' : 'secondary'}
            />
            <Badge label={providerLabel(profile.provider)} variant="outline" />
            {profile.is_demo && <Badge label="Demo" variant="muted" />}
          </View>
        </View>
      </View>

      <View>
        <Detail icon="shield-checkmark-outline" label="Domain">
          @{getEmailDomain(profile.email)} verified
        </Detail>
        <Separator />
        <Detail icon="time-outline" label="Last sign-in">
          {profile.last_sign_in_at ? formatRelative(profile.last_sign_in_at, now) : '—'}
        </Detail>
        <Separator />
        <Detail icon="calendar-outline" label="Member since">
          {formatDate(profile.created_at)}
        </Detail>
      </View>

      <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
        <Button
          variant="outline"
          size="sm"
          icon="create-outline"
          label="Edit profile"
          onPress={() => router.navigate('/settings')}
        />
        <Button
          variant="ghost"
          size="sm"
          icon="log-out-outline"
          label="Log out"
          loading={isSigningOut}
          onPress={() => void signOut()}
        />
      </View>
    </Card>
  );
}
```

#### `src/features/dashboard/components/RecentSignIns.tsx`

```tsx
import { View } from 'react-native';
import { displayName, formatRelative, formatTime, providerLabel, type SignInEvent } from '@/core';
import { EmptyState } from '@/components/feedback/ErrorState';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Card, CardHeader } from '@/components/ui/Card';
import { Separator } from '@/components/ui/Skeleton';
import { Text } from '@/components/ui/Text';
import { useAuth } from '@/features/auth/useAuth';
import { useNow } from '@/hooks/useNow';

/** Latest real sign-ins: the user's own, or everyone's for admins (RLS decides). */
export function RecentSignIns({ events, team }: { events: readonly SignInEvent[]; team: boolean }) {
  const { profile } = useAuth();
  const now = useNow(30_000);

  return (
    <Card style={{ flexGrow: 1, gap: 8 }}>
      <CardHeader
        title={team ? 'Recent sign-ins' : 'Your recent sign-ins'}
        description={team ? 'Everyone in the workspace. Updates live.' : 'Each time you signed in.'}
      />
      {events.length === 0 ? (
        <EmptyState
          icon="log-in-outline"
          title="No sign-ins yet"
          description="They appear here the moment someone signs in."
        />
      ) : (
        events.map((event, index) => {
          const who = event.profile ?? profile;
          const isMe = event.user_id === profile?.id;
          return (
            <View key={event.id}>
              {index > 0 && <Separator />}
              <View
                style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8 }}
              >
                <Avatar uri={who?.avatar_url} name={who ? displayName(who) : '?'} size={32} />
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text size="sm" weight="semibold" numberOfLines={1}>
                    {team && who ? displayName(who) : 'You'}
                    {team && isMe ? ' (you)' : ''}
                  </Text>
                  <Text size="xs" tone="muted" numberOfLines={1}>
                    {formatRelative(event.created_at, now)} · {formatTime(event.created_at)}
                  </Text>
                </View>
                <Badge label={providerLabel(event.provider)} variant="outline" />
              </View>
            </View>
          );
        })
      )}
    </Card>
  );
}
```

#### `src/features/dashboard/components/SessionCard.tsx`

```tsx
import { Platform, View } from 'react-native';
import { formatDuration, providerLabel, radius, sessionTimeLeft } from '@/core';
import { Card, CardHeader } from '@/components/ui/Card';
import { Icon, type IconName } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { useAuth } from '@/features/auth/useAuth';
import { useNow } from '@/hooks/useNow';
import { useTheme } from '@/theme/theme-context';

function Item({ icon, title, detail }: { icon: IconName; title: string; detail: string }) {
  const { colors } = useTheme();
  return (
    <View style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start' }}>
      <View
        style={{
          width: 30,
          height: 30,
          borderRadius: radius.md,
          backgroundColor: colors.muted,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Icon name={icon} size={16} />
      </View>
      <View style={{ flex: 1, gap: 1 }}>
        <Text size="sm" weight="semibold">
          {title}
        </Text>
        <Text size="xs" tone="muted">
          {detail}
        </Text>
      </View>
    </View>
  );
}

const STORAGE_DETAIL =
  Platform.OS === 'web'
    ? 'Kept in this browser, protected by a strict Content Security Policy.'
    : 'Kept in the encrypted Keychain (iOS) / Keystore (Android).';

/** How this session is protected, from the live session object. */
export function SessionCard() {
  const { session, profile } = useAuth();
  const now = useNow(30_000);
  const left = sessionTimeLeft(session?.expires_at, now);

  return (
    <Card style={{ flexGrow: 1 }}>
      <CardHeader title="Session & security" description="How your sign-in is protected." />
      <Item
        icon="key-outline"
        title={`Signed in with ${providerLabel(profile?.provider)}`}
        detail="OAuth 2.0 with PKCE: the one-time code is useless without this device's secret."
      />
      <Item icon="lock-closed-outline" title="Tokens stored securely" detail={STORAGE_DETAIL} />
      <Item
        icon="refresh-outline"
        title={
          left.expired
            ? 'Renewing access token…'
            : `Access token renews in ${formatDuration(left.minutes)}`
        }
        detail="Short-lived tokens refresh automatically while you use the app."
      />
      <Item
        icon="server-outline"
        title="Checked by the database too"
        detail="Row Level Security re-checks your domain and role on every request."
      />
    </Card>
  );
}
```

#### `src/features/dashboard/components/StatCard.tsx`

```tsx
import type { ReactNode } from 'react';
import { View } from 'react-native';
import { radius } from '@/core';
import { Card } from '@/components/ui/Card';
import { Icon, type IconName } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme/theme-context';

interface StatCardProps {
  label: string;
  value: string;
  icon: IconName;
  /** A line under the number: a hint, or a <ChangeText />. */
  footer?: ReactNode;
}

/** One key number from the database, with an icon and a short footer. */
export function StatCard({ label, value, icon, footer }: StatCardProps) {
  const { colors } = useTheme();
  return (
    <Card style={{ flexGrow: 1, gap: 10 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <View
          style={{
            width: 28,
            height: 28,
            borderRadius: radius.sm,
            backgroundColor: colors.primarySoft,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Icon name={icon} size={15} tone="primary" />
        </View>
        <Text size="sm" weight="semibold" numberOfLines={2} style={{ flex: 1 }}>
          {label}
        </Text>
      </View>
      <Text
        size="3xl"
        weight="bold"
        style={{ letterSpacing: -0.6 }}
        accessibilityLabel={`${label}: ${value}`}
      >
        {value}
      </Text>
      {typeof footer === 'string' ? (
        <Text size="xs" tone="muted" numberOfLines={2}>
          {footer}
        </Text>
      ) : (
        footer
      )}
    </Card>
  );
}
```

#### `src/features/dashboard/nav-icons.ts`

```ts
import type { NavId } from '@/core';
import type { IconName } from '@/components/ui/Icon';

/** Vector icons (Ionicons) for each dashboard section, used by the sidebar and the tabs. */
export const NAV_ICONS: Record<NavId, { outline: IconName; filled: IconName }> = {
  overview: { outline: 'grid-outline', filled: 'grid' },
  users: { outline: 'people-outline', filled: 'people' },
  settings: { outline: 'settings-outline', filled: 'settings' },
};
```

#### `src/features/dashboard/screens/OverviewScreen.tsx`

```tsx
import { Children, type ReactNode } from 'react';
import { View } from 'react-native';
import { firstName, formatNumber, formatRelative, greeting, isAdmin, percentChange } from '@/core';
import { useAuth } from '@/features/auth/useAuth';
import { useResponsiveLayout } from '@/hooks/useResponsiveLayout';
import { useNow } from '@/hooks/useNow';
import { ActivityCard } from '../components/ActivityCard';
import { ChangeText } from '../components/ChangeText';
import { DashboardScreen } from '../components/DashboardScreen';
import { ProfileCard } from '../components/ProfileCard';
import { RecentSignIns } from '../components/RecentSignIns';
import { SessionCard } from '../components/SessionCard';
import { StatCard } from '../components/StatCard';
import { useLiveData } from '../state/dashboard-context';

/**
 * Side by side on wide screens (each child gets a share of the width),
 * stacked on phones. Cards inside use flexGrow so a row's cards match heights.
 */
function Row({
  wide,
  weights = [],
  children,
}: {
  wide: boolean;
  weights?: number[];
  children: ReactNode;
}) {
  return (
    <View style={{ flexDirection: wide ? 'row' : 'column', gap: 12 }}>
      {Children.toArray(children).map((child, index) => (
        <View key={index} style={wide ? { flex: weights[index] ?? 1, minWidth: 0 } : undefined}>
          {child}
        </View>
      ))}
    </View>
  );
}

const plural = (n: number, word: string) => `${formatNumber(n)} ${word}${n === 1 ? '' : 's'}`;

/** The protected dashboard: your account, team numbers and activity. All from Supabase, live. */
export function OverviewScreen() {
  const { profile } = useAuth();
  const { stats, recent, updatedAt } = useLiveData();
  const { isWide } = useResponsiveLayout();
  const now = useNow(15_000);

  return (
    <DashboardScreen
      title={`${greeting(new Date(now))}, ${firstName(profile)}`}
      subtitle={
        updatedAt ? `Updated ${formatRelative(updatedAt, now)}` : 'Your account and team activity'
      }
    >
      {stats && (
        <>
          <Row wide={isWide} weights={[1.1, 1]}>
            <ProfileCard />
            <SessionCard />
          </Row>

          <Row wide={isWide}>
            <Row wide>
              <StatCard
                label="Team members"
                icon="people-outline"
                value={formatNumber(stats.members)}
                footer={`${plural(stats.admins, 'admin')} · ${formatNumber(stats.newMembers7d)} new this week`}
              />
              <StatCard
                label="Active today"
                icon="pulse-outline"
                value={formatNumber(stats.activeToday)}
                footer={`${plural(stats.signInsToday, 'sign-in')} today`}
              />
            </Row>
            <Row wide>
              <StatCard
                label="Sign-ins, 7 days"
                icon="log-in-outline"
                value={formatNumber(stats.signIns7d)}
                footer={<ChangeText change={percentChange(stats.signIns7d, stats.signInsPrev7d)} />}
              />
              <StatCard
                label="Your sign-ins"
                icon="person-outline"
                value={formatNumber(profile?.sign_in_count ?? 0)}
                footer="Since you joined"
              />
            </Row>
          </Row>

          <Row wide={isWide} weights={[1.4, 1]}>
            <ActivityCard stats={stats} />
            <RecentSignIns events={recent} team={isAdmin(profile)} />
          </Row>
        </>
      )}
    </DashboardScreen>
  );
}
```

#### `src/features/dashboard/state/LiveDataProvider.tsx`

```tsx
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AppState } from 'react-native';
import {
  deviceTimeZone,
  isAdmin,
  reportError,
  type AppError,
  type Profile,
  type SignInEvent,
  type WorkspaceStats,
} from '@/core';
import { fetchWorkspaceStats, listRecentSignIns } from '@/features/activity/activity.service';
import { useAuth } from '@/features/auth/useAuth';
import { listProfiles } from '@/features/profile/profile.service';
import { subscribeToTables } from '@/lib/realtime';
import { LiveDataContext, type LiveData } from './dashboard-context';

/** Team counts include other people's sign-ins, which Realtime only sends to admins. */
const REFRESH_EVERY_MS = 30_000;

/**
 * Loads the dashboard data from Supabase and keeps it current:
 *  - Realtime: any change to profiles or sign-ins you can see reloads at once
 *    (debounced), so a new sign-in or role change shows up live;
 *  - every 30 s and whenever the app comes back to the foreground, for the
 *    team-wide counts.
 * Nothing on the dashboard is hard-coded or sample data.
 */
export function LiveDataProvider({ children }: { children: ReactNode }) {
  const { profile } = useAuth();
  const admin = isAdmin(profile);
  const [stats, setStats] = useState<WorkspaceStats | null>(null);
  const [recent, setRecent] = useState<SignInEvent[]>([]);
  const [members, setMembers] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<AppError | null>(null);
  const [updatedAt, setUpdatedAt] = useState<number | null>(null);
  const [isLive, setIsLive] = useState(false);
  const debounce = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const load = useCallback(async () => {
    try {
      const [nextStats, nextRecent, nextMembers] = await Promise.all([
        fetchWorkspaceStats(deviceTimeZone()),
        listRecentSignIns(6),
        admin ? listProfiles() : Promise.resolve<Profile[]>([]),
      ]);
      setStats(nextStats);
      setRecent(nextRecent);
      setMembers(nextMembers);
      setError(null);
      setUpdatedAt(Date.now());
    } catch (err) {
      setError(reportError(err, { op: 'liveData.load' }));
    } finally {
      setLoading(false);
    }
  }, [admin]);

  useEffect(() => {
    void load();
    const unsubscribe = subscribeToTables({
      channel: `dashboard-live-${admin ? 'admin' : 'user'}`,
      tables: ['profiles', 'sign_in_events'],
      onStatus: setIsLive,
      onChange: () => {
        clearTimeout(debounce.current);
        debounce.current = setTimeout(() => void load(), 400);
      },
    });
    const interval = setInterval(() => void load(), REFRESH_EVERY_MS);
    const appState = AppState.addEventListener('change', (state) => {
      if (state === 'active') void load();
    });
    return () => {
      unsubscribe();
      clearInterval(interval);
      clearTimeout(debounce.current);
      appState.remove();
    };
  }, [load, admin]);

  const reload = useCallback(() => {
    void load();
  }, [load]);

  const value = useMemo<LiveData>(
    () => ({ stats, recent, members, loading, error, updatedAt, isLive, reload }),
    [stats, recent, members, loading, error, updatedAt, isLive, reload],
  );

  return <LiveDataContext.Provider value={value}>{children}</LiveDataContext.Provider>;
}
```

#### `src/features/dashboard/state/dashboard-context.ts`

```ts
import { createContext, useContext } from 'react';
import type { AppError, Profile, SignInEvent, WorkspaceStats } from '@/core';

export interface LiveData {
  /** Team counts from the database (null until the first load). */
  stats: WorkspaceStats | null;
  /** Latest sign-ins: your own, or everyone's for admins. */
  recent: SignInEvent[];
  /** Every member, for admins. Empty for users (RLS would hide them anyway). */
  members: Profile[];
  /** True until the first load finishes. */
  loading: boolean;
  /** Set when the latest load failed (data from the previous load stays visible). */
  error: AppError | null;
  /** Time of the last successful load (ms). */
  updatedAt: number | null;
  /** Realtime channel connected. */
  isLive: boolean;
  reload: () => void;
}

export const LiveDataContext = createContext<LiveData | null>(null);

export function useLiveData(): LiveData {
  const context = useContext(LiveDataContext);
  if (!context) throw new Error('useLiveData must be used inside <LiveDataProvider>');
  return context;
}
```

#### `src/features/shell/shell-context.ts`

```ts
import { createContext, useContext } from 'react';

/** Lets page headers open the web drawer on narrow windows. Null on native. */
export interface ShellContextValue {
  openMenu: (() => void) | null;
}

export const ShellContext = createContext<ShellContextValue>({ openMenu: null });

export const useShell = () => useContext(ShellContext);
```

**Check**

```bash
bun run typecheck
```

**Commit**

```bash
git add -A
git commit -m "feat(dashboard): add live data, profile, session and activity cards"
git push
```

### Step 17: `feat(dashboard): add the admin Users page and Settings`

The admin-only Users page (search, filter, change roles) and Settings (name, theme, account, log out).

**Files in this step:**

- `src/features/settings/screens/SettingsScreen.tsx`
- `src/features/users/screens/UsersScreen.tsx`

#### `src/features/settings/screens/SettingsScreen.tsx`

```tsx
import { useEffect, useState, type ReactNode } from 'react';
import { View } from 'react-native';
import {
  ROLE_LABEL,
  formatDateTime,
  formatNumber,
  formatDate,
  providerLabel,
  validateFullName,
} from '@/core';
import { useToast } from '@/components/feedback/toast';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Separator } from '@/components/ui/Skeleton';
import { Text } from '@/components/ui/Text';
import { useAuth } from '@/features/auth/useAuth';
import { DashboardScreen } from '@/features/dashboard/components/DashboardScreen';
import { updateMyProfile } from '@/features/profile/profile.service';
import { useResponsiveLayout } from '@/hooks/useResponsiveLayout';
import { ThemePicker } from '@/theme/ThemeControls';

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <View
      style={{
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 10,
        gap: 12,
      }}
    >
      <Text size="sm" tone="muted">
        {label}
      </Text>
      {typeof children === 'string' ? (
        <Text size="sm" weight="semibold" numberOfLines={1} style={{ flexShrink: 1 }}>
          {children}
        </Text>
      ) : (
        children
      )}
    </View>
  );
}

export function SettingsScreen() {
  const { profile, setProfile, signOut, isSigningOut } = useAuth();
  const toast = useToast();
  const { isWide } = useResponsiveLayout();
  const [fullName, setFullName] = useState(profile?.full_name ?? '');
  const [error, setError] = useState<string>();
  const [saving, setSaving] = useState(false);

  // Keep the field in step with live profile updates (e.g. saved on another device).
  const savedName = profile?.full_name ?? '';
  useEffect(() => setFullName(savedName), [savedName]);

  if (!profile) return null;
  const dirty = fullName.trim() !== savedName;

  const save = async () => {
    const problem = validateFullName(fullName);
    setError(problem);
    if (problem) return;
    setSaving(true);
    try {
      setProfile(await updateMyProfile(profile.id, { full_name: fullName.trim() }));
      toast.success('Profile saved');
    } catch (err) {
      toast.error(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardScreen title="Settings" subtitle="Profile, appearance and account" ungated>
      <View style={{ flexDirection: isWide ? 'row' : 'column', gap: 12, alignItems: 'flex-start' }}>
        <View style={{ flex: isWide ? 1 : undefined, width: isWide ? undefined : '100%', gap: 12 }}>
          <Card>
            <CardHeader
              title="Profile"
              description="Your name comes from Google. Change how it shows here."
            />
            <Input
              label="Full name"
              value={fullName}
              autoComplete="name"
              textContentType="name"
              error={error}
              onChangeText={setFullName}
              onSubmitEditing={() => void save()}
            />
            <Button
              label="Save changes"
              loading={saving}
              disabled={!dirty}
              onPress={() => void save()}
              style={{ alignSelf: 'flex-start' }}
            />
          </Card>
          <Card>
            <CardHeader title="Appearance" description="Light, dark, or follow your device." />
            <ThemePicker />
          </Card>
        </View>
        <View style={{ flex: isWide ? 1 : undefined, width: isWide ? undefined : '100%' }}>
          <Card style={{ gap: 0 }}>
            <CardHeader title="Account" />
            <Row label="Email">{profile.email}</Row>
            <Separator />
            <Row label="Role">
              <View style={{ flexDirection: 'row', gap: 6 }}>
                {profile.is_demo && <Badge label="Demo" variant="muted" />}
                <Badge
                  label={ROLE_LABEL[profile.role]}
                  variant={profile.role === 'admin' ? 'soft' : 'secondary'}
                />
              </View>
            </Row>
            <Separator />
            <Row label="Signs in with">{providerLabel(profile.provider)}</Row>
            <Separator />
            <Row label="Sign-ins">{formatNumber(profile.sign_in_count)}</Row>
            <Separator />
            <Row label="Last sign-in">{formatDateTime(profile.last_sign_in_at)}</Row>
            <Separator />
            <Row label="Member since">{formatDate(profile.created_at)}</Row>
            <Button
              variant="outline"
              icon="log-out-outline"
              label="Log out"
              loading={isSigningOut}
              onPress={() => void signOut()}
              style={{ marginTop: 12, alignSelf: 'flex-start' }}
            />
          </Card>
        </View>
      </View>
    </DashboardScreen>
  );
}
```

#### `src/features/users/screens/UsersScreen.tsx`

```tsx
import { useMemo, useState } from 'react';
import { View } from 'react-native';
import { Redirect } from 'expo-router';
import {
  ROLE_LABEL,
  displayName,
  filterMembers,
  formatNumber,
  formatRelative,
  isAdmin,
  providerLabel,
  type AppRole,
  type Profile,
  type RoleFilter,
} from '@/core';
import { EmptyState } from '@/components/feedback/ErrorState';
import { useToast } from '@/components/feedback/toast';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Segmented } from '@/components/ui/Segmented';
import { Separator } from '@/components/ui/Skeleton';
import { Cell, Table, type Column } from '@/components/ui/Table';
import { Text } from '@/components/ui/Text';
import { useAuth } from '@/features/auth/useAuth';
import { DashboardScreen } from '@/features/dashboard/components/DashboardScreen';
import { useLiveData } from '@/features/dashboard/state/dashboard-context';
import { setUserRole } from '@/features/profile/profile.service';
import { useNow } from '@/hooks/useNow';
import { useResponsiveLayout } from '@/hooks/useResponsiveLayout';

const FILTERS: { value: RoleFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'admin', label: 'Admins' },
  { value: 'user', label: 'Users' },
];

/** Admin only: guarded here (UI) and by RLS + set_user_role() (data). */
export function UsersScreen() {
  const { profile } = useAuth();
  if (!isAdmin(profile)) return <Redirect href="/dashboard" />;
  return <Users />;
}

function RoleButton({
  member,
  meId,
  busyId,
  onChange,
}: {
  member: Profile;
  meId?: string;
  busyId: string | null;
  onChange: (member: Profile, role: AppRole) => void;
}) {
  const next: AppRole = member.role === 'admin' ? 'user' : 'admin';
  const locked = member.id === meId || member.is_demo;
  return (
    <Button
      variant="outline"
      size="sm"
      label={member.is_demo ? 'Demo (fixed)' : member.id === meId ? 'You' : `Make ${next}`}
      loading={busyId === member.id}
      disabled={locked || busyId !== null}
      onPress={() => onChange(member, next)}
    />
  );
}

const roleBadge = (m: Profile) => (
  <Badge label={ROLE_LABEL[m.role]} variant={m.role === 'admin' ? 'soft' : 'secondary'} />
);

function Users() {
  const { profile: me } = useAuth();
  const { members } = useLiveData();
  const toast = useToast();
  const { isWide } = useResponsiveLayout();
  const now = useNow(30_000);
  const [query, setQuery] = useState('');
  const [role, setRole] = useState<RoleFilter>('all');
  const [busyId, setBusyId] = useState<string | null>(null);

  const rows = useMemo(() => filterMembers(members, query, role), [members, query, role]);
  const admins = members.filter((m) => m.role === 'admin').length;
  const lastSeen = (m: Profile) =>
    m.last_sign_in_at ? formatRelative(m.last_sign_in_at, now) : 'Never';

  // The list itself updates through Realtime when the role change lands.
  const changeRole = async (member: Profile, next: AppRole) => {
    setBusyId(member.id);
    try {
      const updated = await setUserRole(member.id, next);
      toast.success(
        'Role updated',
        `${displayName(updated)} is now ${next === 'admin' ? 'an admin' : 'a user'}.`,
      );
    } catch (err) {
      toast.error(err);
    } finally {
      setBusyId(null);
    }
  };

  const columns: Column<Profile>[] = [
    {
      key: 'member',
      title: 'Member',
      flex: 2.2,
      render: (m) => (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, minWidth: 0 }}>
          <Avatar uri={m.avatar_url} name={displayName(m)} size={30} />
          <View style={{ flexShrink: 1 }}>
            <Cell weight="semibold">
              {displayName(m)}
              {m.id === me?.id ? ' (you)' : ''}
            </Cell>
            <Text size="xs" tone="muted" numberOfLines={1}>
              {m.email}
            </Text>
          </View>
        </View>
      ),
    },
    {
      key: 'provider',
      title: 'Signs in with',
      flex: 1,
      render: (m) => <Cell>{providerLabel(m.provider)}</Cell>,
    },
    { key: 'role', title: 'Role', flex: 0.8, render: roleBadge },
    {
      key: 'count',
      title: 'Sign-ins',
      flex: 0.8,
      render: (m) => <Cell>{formatNumber(m.sign_in_count)}</Cell>,
    },
    {
      key: 'seen',
      title: 'Last sign-in',
      flex: 1,
      render: (m) => <Cell tone="muted">{lastSeen(m)}</Cell>,
    },
    {
      key: 'action',
      title: '',
      flex: 1.1,
      align: 'right',
      render: (m) => (
        <RoleButton
          member={m}
          meId={me?.id}
          busyId={busyId}
          onChange={(x, r) => void changeRole(x, r)}
        />
      ),
    },
  ];

  return (
    <DashboardScreen
      title="Users"
      subtitle={`${formatNumber(members.length)} members · ${formatNumber(admins)} admin${admins === 1 ? '' : 's'}`}
    >
      <View
        style={{
          flexDirection: isWide ? 'row' : 'column',
          gap: 12,
          alignItems: isWide ? 'flex-end' : 'stretch',
        }}
      >
        <View style={{ flex: isWide ? 1 : undefined }}>
          <Input
            label="Search"
            icon="search-outline"
            value={query}
            onChangeText={setQuery}
            placeholder="Name or email"
            autoCapitalize="none"
            autoCorrect={false}
          />
        </View>
        <Segmented label="Filter by role" value={role} options={FILTERS} onChange={setRole} />
      </View>

      <Card style={{ gap: 0, padding: 0, overflow: 'hidden' }}>
        {rows.length === 0 ? (
          <EmptyState
            icon="people-outline"
            title={members.length === 0 ? 'No members yet' : 'No matches'}
            description={
              members.length === 0
                ? 'People appear here after their first sign-in.'
                : 'Try another name, email or role.'
            }
          />
        ) : isWide ? (
          <Table columns={columns} rows={rows} rowKey={(m) => m.id} minWidth={760} />
        ) : (
          <View style={{ paddingHorizontal: 16 }}>
            {rows.map((member, index) => (
              <View key={member.id}>
                {index > 0 && <Separator />}
                <View style={{ gap: 10, paddingVertical: 12 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                    <Avatar uri={member.avatar_url} name={displayName(member)} />
                    <View style={{ flex: 1, minWidth: 0 }}>
                      <Text size="sm" weight="semibold" numberOfLines={1}>
                        {displayName(member)}
                        {member.id === me?.id ? ' (you)' : ''}
                      </Text>
                      <Text size="xs" tone="muted" numberOfLines={1}>
                        {member.email}
                      </Text>
                      <Text size="xs" tone="muted" numberOfLines={1}>
                        {providerLabel(member.provider)} · {formatNumber(member.sign_in_count)}{' '}
                        sign-ins · {lastSeen(member)}
                      </Text>
                    </View>
                  </View>
                  <View
                    style={{
                      flexDirection: 'row',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    {roleBadge(member)}
                    <RoleButton
                      member={member}
                      meId={me?.id}
                      busyId={busyId}
                      onChange={(x, r) => void changeRole(x, r)}
                    />
                  </View>
                </View>
              </View>
            ))}
          </View>
        )}
      </Card>
    </DashboardScreen>
  );
}
```

**Check**

```bash
bun run typecheck
```

**Commit**

```bash
git add -A
git commit -m "feat(dashboard): add the admin Users page and Settings"
git push
```

### Step 18: `feat(navigation): add bottom tabs (mobile) and sidebar (web) with protected routes`

Bottom tabs on phones, the sidebar on web, and the protection for every dashboard route.

**Files in this step:**

- `src/app/(app)/_layout.tsx`
- `src/app/(app)/_layout.web.tsx`
- `src/app/(app)/dashboard.tsx`
- `src/app/(app)/settings.tsx`
- `src/app/(app)/users.tsx`
- `src/features/shell/Sidebar.tsx`
- `src/features/shell/WebShell.tsx`

#### `src/app/(app)/_layout.tsx`

```tsx
import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fontFamily, isAdmin, NAV_ITEMS } from '@/core';
import { Icon } from '@/components/ui/Icon';
import { RequireAuth } from '@/features/auth/RequireAuth';
import { useAuth } from '@/features/auth/useAuth';
import { NAV_ICONS } from '@/features/dashboard/nav-icons';
import { LiveDataProvider } from '@/features/dashboard/state/LiveDataProvider';
import { useTheme } from '@/theme/theme-context';

/** React Navigation hands tab icons a ColorValue; Ionicons wants a string. */
const asColor = (value: unknown) => (typeof value === 'string' ? value : undefined);

function AppTabs() {
  const { colors } = useTheme();
  const { profile } = useAuth();
  const insets = useSafeAreaInsets();
  const admin = isAdmin(profile);
  return (
    <Tabs
      backBehavior="history"
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.mutedForeground,
        tabBarStyle: {
          backgroundColor: colors.card,
          borderTopColor: colors.border,
          height: 64 + insets.bottom,
          paddingTop: 4,
          paddingBottom: insets.bottom + 4,
        },
        tabBarLabelStyle: { fontFamily: fontFamily.semibold, fontSize: 11, lineHeight: 14 },
        sceneStyle: { backgroundColor: colors.background },
      }}
    >
      {NAV_ITEMS.map((item) => (
        <Tabs.Screen
          key={item.id}
          name={item.path.slice(1)}
          options={{
            title: item.label,
            href: item.adminOnly && !admin ? null : undefined, // Users tab: admins only
            tabBarIcon: ({ color, focused }) => (
              <Icon
                name={focused ? NAV_ICONS[item.id].filled : NAV_ICONS[item.id].outline}
                size={22}
                color={asColor(color)}
              />
            ),
          }}
        />
      ))}
    </Tabs>
  );
}

/** iOS/Android signed-in area: bottom tabs. Web uses _layout.web.tsx (sidebar). */
export default function AppLayout() {
  return (
    <RequireAuth>
      <LiveDataProvider>
        <AppTabs />
      </LiveDataProvider>
    </RequireAuth>
  );
}
```

#### `src/app/(app)/_layout.web.tsx`

```tsx
import { Slot } from 'expo-router';
import { RequireAuth } from '@/features/auth/RequireAuth';
import { LiveDataProvider } from '@/features/dashboard/state/LiveDataProvider';
import { WebShell } from '@/features/shell/WebShell';

/** Web signed-in area: sidebar (desktop) or drawer (narrow) around the page. */
export default function AppLayout() {
  return (
    <RequireAuth>
      <LiveDataProvider>
        <WebShell>
          <Slot />
        </WebShell>
      </LiveDataProvider>
    </RequireAuth>
  );
}
```

#### `src/app/(app)/dashboard.tsx`

```tsx
export { OverviewScreen as default } from '@/features/dashboard/screens/OverviewScreen';
```

#### `src/app/(app)/settings.tsx`

```tsx
export { SettingsScreen as default } from '@/features/settings/screens/SettingsScreen';
```

#### `src/app/(app)/users.tsx`

```tsx
export { UsersScreen as default } from '@/features/users/screens/UsersScreen';
```

#### `src/features/shell/Sidebar.tsx`

```tsx
import {
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  type PressableStateCallbackType,
} from 'react-native';
import { router, usePathname } from 'expo-router';
import {
  NAV_SECTION_LABEL,
  ROLE_LABEL,
  displayName,
  isAdmin,
  navItemsFor,
  radius,
  type NavSection,
} from '@/core';
import { Logo } from '@/components/layout/Logo';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { env } from '@/config/env';
import { useAuth } from '@/features/auth/useAuth';
import { NAV_ICONS } from '@/features/dashboard/nav-icons';
import { useTheme } from '@/theme/theme-context';

const SECTIONS: NavSection[] = ['main', 'account'];

/** Web sidebar: workspace, the sections from the shared nav map, user card with log out. */
export function Sidebar({
  onNavigate,
  onClose,
}: {
  onNavigate?: () => void;
  onClose?: () => void;
}) {
  const { colors } = useTheme();
  const { profile, signOut, isSigningOut } = useAuth();
  const pathname = usePathname();
  const items = navItemsFor(isAdmin(profile));

  return (
    <View
      style={[styles.root, { backgroundColor: colors.background, borderRightColor: colors.border }]}
    >
      <View style={styles.top}>
        <Logo />
        {onClose && (
          <Button
            variant="ghost"
            size="icon"
            icon="close"
            accessibilityLabel="Close menu"
            onPress={onClose}
          />
        )}
      </View>

      <View
        style={[styles.workspace, { backgroundColor: colors.card, borderColor: colors.border }]}
      >
        <View style={[styles.workspaceMark, { backgroundColor: colors.secondary }]}>
          <Text size="xs" weight="bold">
            HB
          </Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text size="sm" weight="semibold" numberOfLines={1}>
            HBPLUS workspace
          </Text>
          <Text size="xs" tone="muted" numberOfLines={1}>
            {env.allowedDomains.join(', ')}
          </Text>
        </View>
      </View>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ gap: 18 }}>
        {SECTIONS.map((section) => {
          const sectionItems = items.filter((item) => item.section === section);
          if (sectionItems.length === 0) return null;
          return (
            <View key={section} style={{ gap: 2 }} accessibilityRole="menu">
              <Text size="xs" weight="semibold" tone="muted" style={styles.sectionLabel}>
                {NAV_SECTION_LABEL[section].toUpperCase()}
              </Text>
              {sectionItems.map((item) => {
                const active = pathname === item.path || pathname.startsWith(`${item.path}/`);
                return (
                  <Pressable
                    key={item.id}
                    accessibilityRole="link"
                    accessibilityState={{ selected: active }}
                    onPress={() => {
                      router.navigate(item.path);
                      onNavigate?.();
                    }}
                    style={({ hovered }: PressableStateCallbackType & { hovered?: boolean }) => [
                      styles.item,
                      active && { backgroundColor: colors.card, borderColor: colors.border },
                      !active && hovered && { backgroundColor: colors.secondary },
                    ]}
                  >
                    <Icon
                      name={active ? NAV_ICONS[item.id].filled : NAV_ICONS[item.id].outline}
                      size={18}
                      tone={active ? 'primary' : 'muted'}
                    />
                    <Text
                      size="sm"
                      weight={active ? 'semibold' : 'medium'}
                      tone={active ? 'default' : 'muted'}
                    >
                      {item.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          );
        })}
      </ScrollView>

      <View style={[styles.user, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Avatar uri={profile?.avatar_url} name={displayName(profile)} size={34} />
          <View style={{ flex: 1 }}>
            <Text size="sm" weight="semibold" numberOfLines={1}>
              {displayName(profile)}
            </Text>
            <Text size="xs" tone="muted" numberOfLines={1}>
              {profile?.email}
            </Text>
          </View>
          <Badge
            label={ROLE_LABEL[profile?.role ?? 'user']}
            variant={isAdmin(profile) ? 'soft' : 'secondary'}
          />
        </View>
        <Button
          variant="ghost"
          size="sm"
          icon="log-out-outline"
          label={isSigningOut ? 'Logging out…' : 'Log out'}
          disabled={isSigningOut}
          onPress={() => void signOut()}
          style={{ justifyContent: 'flex-start' }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, paddingHorizontal: 14, paddingVertical: 18, gap: 18, borderRightWidth: 1 },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
  },
  workspace: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 10,
    borderWidth: 1,
    borderRadius: radius.lg,
  },
  workspaceMark: {
    width: 30,
    height: 30,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionLabel: { paddingHorizontal: 10, paddingBottom: 6, letterSpacing: 0.6, fontSize: 11 },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 36,
    paddingHorizontal: 10,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  user: { padding: 10, gap: 6, borderWidth: 1, borderRadius: radius.lg },
});
```

#### `src/features/shell/WebShell.tsx`

```tsx
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { usePathname } from 'expo-router';
import { useResponsiveLayout } from '@/hooks/useResponsiveLayout';
import { useTheme } from '@/theme/theme-context';
import { ShellContext } from './shell-context';
import { Sidebar } from './Sidebar';

const SIDEBAR_WIDTH = 256;

/**
 * Web layout: a fixed sidebar on desktop widths, a slide-in drawer (opened
 * from the page header) on narrow windows and phone browsers.
 */
export function WebShell({ children }: { children: ReactNode }) {
  const { colors } = useTheme();
  const { isDesktopWeb } = useResponsiveLayout();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [pathname, isDesktopWeb]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const shell = useMemo(
    () => ({ openMenu: isDesktopWeb ? null : () => setOpen(true) }),
    [isDesktopWeb],
  );

  return (
    <ShellContext.Provider value={shell}>
      <View style={[styles.root, { backgroundColor: colors.background }]}>
        {isDesktopWeb && (
          <View style={{ width: SIDEBAR_WIDTH }}>
            <Sidebar />
          </View>
        )}
        <View style={{ flex: 1, minWidth: 0 }}>{children}</View>

        {!isDesktopWeb && open && (
          <View style={StyleSheet.absoluteFill}>
            <Pressable
              accessibilityLabel="Close menu"
              style={[StyleSheet.absoluteFill, { backgroundColor: colors.overlay }]}
              onPress={() => setOpen(false)}
            />
            <View style={[styles.drawer, { width: Math.min(SIDEBAR_WIDTH + 32, 320) }]}>
              <Sidebar onClose={() => setOpen(false)} />
            </View>
          </View>
        )}
      </View>
    </ShellContext.Provider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, flexDirection: 'row' },
  drawer: { position: 'absolute', top: 0, bottom: 0, left: 0 },
});
```

**Check**

```bash
bun run typecheck && bun test
```

**Commit**

```bash
git add -A
git commit -m "feat(navigation): add bottom tabs (mobile) and sidebar (web) with protected routes"
git push
```

### Test locally #2: the full app

```bash
bun run web
bun run android     # with the emulator open
```

- Web: the login page; signed out, `http://localhost:8081/dashboard` sends you to `/login`.
- Android: the first run installs **Expo Go** on the emulator automatically. Press `r` in the terminal to reload.
- Have an `@hbplus.fit` Google account? Sign in with it: your Google name and picture appear on the dashboard, and the sign-in shows up in *Recent sign-ins*.
- No such account? Step 19 creates the demo accounts.

---

## Part 7: Demo accounts

The recruiter has no `@hbplus.fit` Google account, so you create two email + password demo accounts: one admin, one user.

### Step 19: `chore(scripts): add demo account setup script`

A script that creates the two demo accounts in your Supabase project.

**Files in this step:**

- `scripts/create-demo-users.ts`

#### `scripts/create-demo-users.ts`

```ts
/**
 * Creates (or resets) the two demo accounts reviewers use to try the app:
 *
 *   demo.admin@hbplus.fit   role: admin
 *   demo.user@hbplus.fit    role: user
 *
 * Run once after `supabase db push`:   bun run demo:users
 *
 * Needs in .env (bun loads it automatically; never commit it):
 *   EXPO_PUBLIC_SUPABASE_URL, SUPABASE_SECRET_KEY,
 *   DEMO_ADMIN_PASSWORD, DEMO_USER_PASSWORD
 *
 * The secret key stays on your machine: it is never bundled into the app.
 * Demo profiles are flagged `is_demo`, so their roles can't be changed in the app.
 */
import { createClient } from '@supabase/supabase-js';

interface DemoAccount {
  email: string;
  fullName: string;
  role: 'admin' | 'user';
  passwordVar: 'DEMO_ADMIN_PASSWORD' | 'DEMO_USER_PASSWORD';
}

const ACCOUNTS: DemoAccount[] = [
  {
    email: 'demo.admin@hbplus.fit',
    fullName: 'Demo Admin',
    role: 'admin',
    passwordVar: 'DEMO_ADMIN_PASSWORD',
  },
  {
    email: 'demo.user@hbplus.fit',
    fullName: 'Demo User',
    role: 'user',
    passwordVar: 'DEMO_USER_PASSWORD',
  },
];

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    console.error(`Missing ${name} in .env`);
    process.exit(1);
  }
  return value;
}

const url = requireEnv('EXPO_PUBLIC_SUPABASE_URL');
const secretKey = requireEnv('SUPABASE_SECRET_KEY');
const admin = createClient(url, secretKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

async function findUserId(email: string): Promise<string | null> {
  for (let page = 1; page < 50; page++) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 200 });
    if (error) throw error;
    const match = data.users.find((user) => user.email?.toLowerCase() === email);
    if (match) return match.id;
    if (data.users.length < 200) return null;
  }
  return null;
}

async function upsertAccount(account: DemoAccount): Promise<void> {
  const password = requireEnv(account.passwordVar);
  let userId = await findUserId(account.email);

  if (userId) {
    const { error } = await admin.auth.admin.updateUserById(userId, {
      password,
      email_confirm: true,
    });
    if (error) throw error;
  } else {
    const { data, error } = await admin.auth.admin.createUser({
      email: account.email,
      password,
      email_confirm: true, // demo accounts have no inbox to confirm
      user_metadata: { full_name: account.fullName },
    });
    if (error) throw error;
    userId = data.user.id;
  }

  // The database trigger creates the profile; the secret key may set role and is_demo.
  const { error: profileError } = await admin.from('profiles').upsert({
    id: userId,
    email: account.email,
    full_name: account.fullName,
    provider: 'email',
    role: account.role,
    is_demo: true,
  });
  if (profileError) throw profileError;

  console.log(`✓ ${account.email} (${account.role})`);
}

for (const account of ACCOUNTS) {
  await upsertAccount(account);
}
console.log('Demo accounts ready. Add the credentials to the README "Demo access" section.');
```

**Check**

```bash
bun run typecheck
```

**Commit**

```bash
git add -A
git commit -m "chore(scripts): add demo account setup script"
git push
```

### Setup G: Create the demo accounts

1. In Supabase: *Project Settings → API Keys → Secret keys* → copy the secret key (`sb_secret_…`). **Never share it or commit it.**
2. Fill in the rest of `.env`:
   - `SUPABASE_SECRET_KEY` = the secret key
   - `DEMO_ADMIN_PASSWORD` and `DEMO_USER_PASSWORD` = two passwords with **at least 10 characters, a lowercase letter, an uppercase letter and a digit**
3. Run the script:

   ```bash
   bun run demo:users
   ```

   It prints both accounts. You can run it again any time to reset them.
4. **Test:** `bun run web` → **Sign in with email** → `demo.admin@hbplus.fit` → you're on the dashboard as **Admin**, with **Users** in the sidebar. Log out and try `demo.user@hbplus.fit` → **User**, no Users page.
5. **Live test:** keep the admin signed in, open a private window and sign in as the user. The admin's *Recent sign-ins* and counts update by themselves.
6. **Make yourself an admin** (if you signed in with your own `@hbplus.fit` Google account): as the demo admin, open **Users** → **Make admin** next to your name.

Keep the two passwords: they go in the README in Step 22.

---

## Part 8: Test everything locally

Before deploying, run through this list. Start the app with `bun run web` (and `bun run android` with the emulator open).

| Test | Expected |
|---|---|
| Open `http://localhost:8081` | The login page (signed out) or the dashboard (signed in) |
| **Login with Google** using a `@gmail.com` account | *Access restricted. Please login using your official domain email.* |
| Open `http://localhost:8081/dashboard` in a private window | Sends you to `/login` |
| Sign in as **demo admin** | Dashboard with your profile, team numbers, sign-ins chart and recent sign-ins; **Users** in the sidebar |
| On **Users**, make a member an admin, then a user again | Toast "Role updated"; the badge changes |
| Sign in as **demo user** in another browser | No Users page; `/users` sends you back to `/dashboard` |
| Watch the admin's window while the user signs in | The new sign-in appears and the counts change within a second |
| **Settings** → change your name → **Save** | The new name shows everywhere |
| Theme toggle in the header, **Settings → Appearance** | Light, dark and system all look right |
| Make the browser narrow | The sidebar becomes a ☰ menu, nothing overflows |
| Android emulator | Login → bottom tabs (Overview, Users for admins, Settings) |
| **Log out** | Back to the login page |

Then run the automatic checks:

```bash
bun run format:check && bun run typecheck && bun test
```

All green? Time to deploy.

---

## Part 9: Deploy

### Step 20: `chore(deploy): add Netlify config with SPA redirect and security headers`

Netlify build settings, the SPA redirect and security headers.

**Files in this step:**

- `netlify.toml`

#### `netlify.toml`

```toml
# Netlify builds the web version of the Expo app (React Native for Web).
# iOS/Android builds come from the same code via Expo (expo run / EAS).
[build]
  command = "bun run build:web"
  publish = "dist"

[build.environment]
  NODE_VERSION = "22"
  BUN_VERSION = "1.4.5"

# Single-page app: every path serves index.html, so /dashboard works on refresh.
# The route guards in src/app/(app)/_layout*.tsx then decide what renders.
[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200

[[headers]]
  for = "/*"
  [headers.values]
    X-Frame-Options = "DENY"
    X-Content-Type-Options = "nosniff"
    Referrer-Policy = "strict-origin-when-cross-origin"
    Permissions-Policy = "camera=(), microphone=(), geolocation=()"
    Strict-Transport-Security = "max-age=31536000; includeSubDomains"
    Content-Security-Policy = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https://*.googleusercontent.com; font-src 'self' data:; connect-src 'self' https://*.supabase.co wss://*.supabase.co; frame-ancestors 'none'; base-uri 'self'; object-src 'none'"

[[headers]]
  for = "/_expo/*"
  [headers.values]
    Cache-Control = "public, max-age=31536000, immutable"

[[headers]]
  for = "/assets/*"
  [headers.values]
    Cache-Control = "public, max-age=31536000, immutable"
```

**Check**

```bash
bun run build:web   # creates the dist folder, exactly what Netlify will build
```

**Commit**

```bash
git add -A
git commit -m "chore(deploy): add Netlify config with SPA redirect and security headers"
git push
```

### Step 21: `ci: add GitHub Actions for checks, builds and database tests`

GitHub Actions: format, typecheck, tests, web and Android builds, and the database checks on every push.

**Files in this step:**

- `.github/workflows/ci.yml`

#### `.github/workflows/ci.yml`

```yaml
name: CI

on:
  push:
    branches: [main]
  pull_request:

jobs:
  app:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - uses: oven-sh/setup-bun@v2
        with:
          bun-version: 1.4.5

      - name: Install
        run: bun install --frozen-lockfile

      - name: Format check
        run: bun run format:check

      - name: Typecheck
        run: bun run typecheck

      - name: Unit tests (domain rule, errors, dashboard logic)
        run: bun test

      - name: Build web
        run: bun run build:web
        env:
          EXPO_PUBLIC_SUPABASE_URL: https://ci-placeholder.supabase.co
          EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY: ci-placeholder

      - name: Bundle Android (catches native-only import errors)
        run: bunx expo export --platform android --output-dir /tmp/android
        env:
          EXPO_PUBLIC_SUPABASE_URL: https://ci-placeholder.supabase.co
          EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY: ci-placeholder

  database:
    # Applies the real migrations to Postgres and runs the RLS / hook security checks.
    runs-on: ubuntu-latest
    services:
      postgres:
        image: postgres:16
        env:
          POSTGRES_PASSWORD: postgres
        ports: ['5432:5432']
        options: >-
          --health-cmd pg_isready --health-interval 5s --health-timeout 5s --health-retries 10
    env:
      PGHOST: localhost
      PGUSER: postgres
      PGPASSWORD: postgres
    steps:
      - uses: actions/checkout@v4
      - name: Load Supabase stand-in (CI only)
        run: psql -v ON_ERROR_STOP=1 -q -f supabase/tests/supabase_stub.sql
      - name: Apply migrations
        run: for f in supabase/migrations/*.sql; do psql -v ON_ERROR_STOP=1 -q -f "$f"; done
      - name: Security checks
        run: psql -v ON_ERROR_STOP=1 -f supabase/tests/security_checks.sql
```

**Check**

```bash
bun run format:check && bun run typecheck && bun test
```

**Commit**

```bash
git add -A
git commit -m "ci: add GitHub Actions for checks, builds and database tests"
git push
```

### Setup H: Deploy the web app to Netlify

1. Sign up at [netlify.com](https://www.netlify.com) **with GitHub**.
2. **Add new project → Import an existing project → GitHub** → allow access → pick `hbplus-auth`.
3. The build settings come from `netlify.toml` (`bun run build:web`, publish folder `dist`), so leave them as they are.
4. Click **Add environment variables** and add these three (same values as your `.env`):
   - `EXPO_PUBLIC_SUPABASE_URL`
   - `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
   - `EXPO_PUBLIC_ALLOWED_DOMAINS` = `hbplus.fit`

   **Don't** add the secret key or the demo passwords: the website never needs them.
5. **Deploy.** After 2–3 minutes you get a URL like `https://hbplus-auth.netlify.app`. (Optional: *Project configuration → Change project name* for a nicer URL.)

> Changed an environment variable later? Use **Deploys → Trigger deploy → Clear cache and deploy site**, because `EXPO_PUBLIC_*` values are baked in at build time.

### Setup I: Tell Supabase about the live URL

In Supabase → *Authentication → URL Configuration*:
- **Site URL:** `https://<your-site>.netlify.app`
- **Redirect URLs:** add `https://<your-site>.netlify.app/auth/callback`. Keep the localhost and mobile ones, so local testing keeps working.

Nothing to change in Google: it only ever talks to Supabase's callback URL.

### Test the live site

In a **private window**:
- `https://<your-site>.netlify.app/dashboard` → sends you to `/login`
- A `@gmail.com` Google account → the exact restriction message
- Both demo accounts sign in; refreshing `/users` or `/settings` doesn't show a 404
- On GitHub, the **Actions** tab shows the CI run in green (from Step 21)

### Step 22: `docs: add README, build plan and screenshots`

The README (with your live link and demo passwords), the plan and the screenshots.

Before committing, edit `README.md`: put your **Netlify URL** in the *Live web app* row, and your two **demo passwords** in the *Demo access* table. Copy `docs/screenshots` from the reference copy (or take your own).

**Files in this step:**

- `README.md` _(updated)_
- `docs/PLAN.md`
- `docs/screenshots/mobile-login-light.png`
- `docs/screenshots/mobile-overview-dark.png`
- `docs/screenshots/mobile-overview-light.png`
- `docs/screenshots/mobile-settings-dark.png`
- `docs/screenshots/mobile-user-overview-light.png`
- `docs/screenshots/mobile-users-light.png`
- `docs/screenshots/web-login-light.png`
- `docs/screenshots/web-login-restricted.png`
- `docs/screenshots/web-overview-dark.png`
- `docs/screenshots/web-overview-light.png`
- `docs/screenshots/web-settings-light.png`
- `docs/screenshots/web-user-overview-light.png`
- `docs/screenshots/web-users-light.png`

#### `README.md` (updated)

````markdown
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
````

#### `docs/PLAN.md`

````markdown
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
````

#### `docs/screenshots/mobile-login-light.png`

_Screenshot: copy it from the reference copy, or take your own._

#### `docs/screenshots/mobile-overview-dark.png`

_Screenshot: copy it from the reference copy, or take your own._

#### `docs/screenshots/mobile-overview-light.png`

_Screenshot: copy it from the reference copy, or take your own._

#### `docs/screenshots/mobile-settings-dark.png`

_Screenshot: copy it from the reference copy, or take your own._

#### `docs/screenshots/mobile-user-overview-light.png`

_Screenshot: copy it from the reference copy, or take your own._

#### `docs/screenshots/mobile-users-light.png`

_Screenshot: copy it from the reference copy, or take your own._

#### `docs/screenshots/web-login-light.png`

_Screenshot: copy it from the reference copy, or take your own._

#### `docs/screenshots/web-login-restricted.png`

_Screenshot: copy it from the reference copy, or take your own._

#### `docs/screenshots/web-overview-dark.png`

_Screenshot: copy it from the reference copy, or take your own._

#### `docs/screenshots/web-overview-light.png`

_Screenshot: copy it from the reference copy, or take your own._

#### `docs/screenshots/web-settings-light.png`

_Screenshot: copy it from the reference copy, or take your own._

#### `docs/screenshots/web-user-overview-light.png`

_Screenshot: copy it from the reference copy, or take your own._

#### `docs/screenshots/web-users-light.png`

_Screenshot: copy it from the reference copy, or take your own._

**Check**

```bash
bun run format:check
```

**Commit**

```bash
git add -A
git commit -m "docs: add README, build plan and screenshots"
git push
```

### Step 23: `docs: add step-by-step setup guide`

Adds this guide to the repo. Copy `docs/SETUP_GUIDE.md` from the reference copy.

**Commit**

```bash
git add -A
git commit -m "docs: add step-by-step setup guide"
git push
```

🎉 **Done.** Submit the GitHub link and the Netlify link.

---

## Troubleshooting

| Problem | Fix |
|---|---|
| `bun: command not found` | Close and reopen the terminal after installing bun. |
| `db push`: *failed to connect to postgres … 127.0.0.1:54322* | Add `--remote`: `bunx supabase db push --remote`. Without it the CLI looks for a local Docker database. |
| `db push`: *syntax error at or near …* | A stray character was pasted into a migration file (often a single `v` from Ctrl+V). Compare the file with this guide, fix it, run the push again. |
| `bunx supabase db push --remote` asks for a password | It's the **database password** from Setup A (*Project Settings → Database* lets you reset it). |
| *Unable to resolve "../../assets/fonts/Manrope-Regular.ttf"* | The font files are missing or in the wrong folder. They must be in `assets/fonts` at the project root (Step 11). Then restart with `bunx expo start --web --clear`. |
| Typecheck: *Type '"/dashboard"' is not assignable…* | Expo's saved route list is out of date. Delete `.expo/types` (see the note under Setup F) and check again. |
| **"App not configured"** screen | `.env` is missing or a value is empty. Check the names exactly, then restart with `bun run web`. On Netlify: check the 3 variables and **Clear cache and deploy**. |
| Google: **redirect_uri_mismatch** | In Google *Clients*, the redirect URI must be exactly Supabase's callback URL (`https://<ref>.supabase.co/auth/v1/callback`). |
| Google: *access blocked* or only some accounts can sign in | Google Auth Platform → *Audience* → **Publish app** (status must be *In production*). |
| After Google you land on the wrong site (e.g. localhost on the live site) | Supabase → *URL Configuration*: check **Site URL** and that `…/auth/callback` for that site is in **Redirect URLs**. |
| A `@gmail.com` account gets in | The hook isn't on: redo **Setup C**. (Even then it would see no data: the RLS rules block it.) |
| Phone sign-in returns to the browser instead of the app | Add `exp://**` and `hbplus://auth/callback` to Supabase **Redirect URLs**. |
| `bun run android`: no device found | Start the emulator first in Android Studio. Windows: check `ANDROID_HOME` (Part 1). |
| `bun run demo:users` fails on the password | Use 10+ characters with lowercase, uppercase and a digit. |
| `bun run demo:users`: *Missing SUPABASE_SECRET_KEY* | Fill it in `.env` (Setup G). It must be the **secret** key, not the publishable one. |
| The dashboard shows only 1–2 members | That's real data: only people who have signed in are counted. Sign in with the demo accounts or your own account to see it grow. |
| Header says **Offline** | Check your internet. On a free plan, open Supabase: a paused project must be restored. |
| CI fails at `bun install --frozen-lockfile` | Run `bun install` locally and commit the updated `bun.lock`. |

> **Before you submit:** open the live site and the Supabase dashboard the same day. Free Supabase projects pause after about a week without activity.
