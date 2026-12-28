import { hashPassword, verifyPassword } from "better-auth/crypto";
import { getMigrations } from "better-auth/db/migration";
import { auth, pool } from "../src/lib/auth.ts";

const { runMigrations } = await getMigrations(auth.options);
await runMigrations();

await pool.query(`
  CREATE TABLE IF NOT EXISTS posts (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    slug text NOT NULL UNIQUE,
    title text NOT NULL,
    body text NOT NULL,
    link_fixed boolean NOT NULL DEFAULT false,
    published_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    version integer NOT NULL DEFAULT 1
  )
`);

// A single row: id can only be true.
await pool.query(`
  CREATE TABLE IF NOT EXISTS settings (
    id boolean PRIMARY KEY DEFAULT true CHECK (id),
    name text NOT NULL,
    tagline text NOT NULL,
    footer text NOT NULL,
    theme text NOT NULL,
    about text NOT NULL,
    version integer NOT NULL DEFAULT 1
  )
`);

const email = process.env.OWNER_EMAIL?.trim().toLowerCase();
const password = process.env.OWNER_PASSWORD;
if (!email || !password) throw new Error("Set OWNER_EMAIL and OWNER_PASSWORD");
if (password.length < 12) throw new Error("OWNER_PASSWORD must be at least 12 characters");

const context = await auth.$context;
const existing = await context.internalAdapter.findUserByEmail(email, { includeAccounts: true });

if (!existing) {
  const user = await context.internalAdapter.createUser({ email, name: "Owner", emailVerified: true }, { method: "email-password" });
  await context.internalAdapter.linkAccount({
    userId: user.id,
    providerId: "credential",
    accountId: user.id,
    password: await hashPassword(password),
  });
  console.log("Created the owner account");
} else {
  const hash = existing.accounts.find((account) => account.providerId === "credential")?.password;
  if (!hash || !(await verifyPassword({ hash, password }))) {
    await context.internalAdapter.updatePassword(existing.user.id, await hashPassword(password));
    await pool.query('DELETE FROM "session" WHERE "userId" = $1', [existing.user.id]);
    console.log("Reset the owner password and signed out all devices");
  }
}

await pool.query('DELETE FROM "user" WHERE email <> $1', [email]);
await pool.end();
console.log("Database is ready");
