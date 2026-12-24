import { createNeonAuth } from "@neon/auth/next/server";
import { DEV_AUTH } from "./dev";

export const auth = createNeonAuth({
  // With test sign-in on, Neon Auth may not be configured yet.
  baseUrl: process.env.NEON_AUTH_BASE_URL ?? (DEV_AUTH ? "https://neon-auth-not-configured.invalid/auth" : ""),
  cookies: { secret: process.env.NEON_AUTH_COOKIE_SECRET! },
});
