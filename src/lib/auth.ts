import { betterAuth } from "better-auth";
import { Pool } from "pg";

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 5,
  idleTimeoutMillis: 5000,
});

export const auth = betterAuth({
  database: pool,
  // Netlify sets URL to the site's main address.
  baseURL: process.env.BETTER_AUTH_URL ?? process.env.URL,
  advanced: { ipAddress: { ipAddressHeaders: ["x-nf-client-connecting-ip", "x-forwarded-for"] } },
  emailAndPassword: { enabled: true, disableSignUp: true, minPasswordLength: 12 },
  session: { expiresIn: 60 * 60 * 24 * 30 },
  rateLimit: {
    enabled: true,
    storage: "database",
    customRules: { "/sign-in/email": { window: 300, max: 10 } },
  },
});
