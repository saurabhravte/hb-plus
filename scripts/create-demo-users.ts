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
  department: string;
  passwordVar: 'DEMO_ADMIN_PASSWORD' | 'DEMO_USER_PASSWORD';
}

const ACCOUNTS: DemoAccount[] = [
  {
    email: 'demo.admin@hbplus.fit',
    fullName: 'Demo Admin',
    role: 'admin',
    department: 'Operations',
    passwordVar: 'DEMO_ADMIN_PASSWORD',
  },
  {
    email: 'demo.user@hbplus.fit',
    fullName: 'Demo User',
    role: 'user',
    department: 'Marketing',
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

  const { data: department } = await admin
    .from('departments')
    .select('id')
    .eq('name', account.department)
    .maybeSingle();

  const { error: profileError } = await admin
    .from('profiles')
    .update({
      full_name: account.fullName,
      role: account.role,
      is_demo: true,
      department_id: department?.id ?? null,
    })
    .eq('id', userId);
  if (profileError) throw profileError;

  console.log(`✓ ${account.email} (${account.role})`);
}

for (const account of ACCOUNTS) {
  await upsertAccount(account);
}
console.log('Demo accounts ready. Add the credentials to the README "Demo access" section.');
