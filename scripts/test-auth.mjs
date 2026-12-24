// Signs up a real test user through the running app, then reads the session back.
// Usage: npm run dev, then `node scripts/test-auth.mjs`. No secrets are printed.
import { randomBytes } from "node:crypto";

const base = process.env.APP_URL ?? "http://localhost:3000";
const email = `tallyo-test-${Date.now()}@example.com`;
const password = randomBytes(18).toString("base64url");

const signUp = await fetch(`${base}/api/auth/sign-up/email`, {
  method: "POST",
  headers: { "Content-Type": "application/json", Origin: base },
  body: JSON.stringify({ name: "Tallyo Test", email, password }),
});
console.log("sign-up status:", signUp.status);
if (!signUp.ok) {
  console.log((await signUp.text()).slice(0, 300));
  process.exit(1);
}

const cookie = signUp.headers.getSetCookie().map((c) => c.split(";")[0]).join("; ");
const res = await fetch(`${base}/api/auth/get-session`, {
  headers: { Cookie: cookie, Origin: base },
});
const session = await res.json();
console.log("get-session status:", res.status);
console.log("current user:", session?.user?.email, session?.user?.id);
process.exit(session?.user?.email === email ? 0 : 1);
