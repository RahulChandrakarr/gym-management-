import { NextResponse, type NextRequest } from "next/server";
import { auth } from "@/lib/auth/server";
import { DEV_AUTH } from "@/lib/auth/dev";

const neonAuth = auth.middleware({ loginUrl: "/auth/sign-in" });

export default function proxy(request: NextRequest) {
  // Test sign-in: pages check the test user themselves.
  if (DEV_AUTH) return NextResponse.next();
  return neonAuth(request);
}

export const config = {
  matcher: ["/account/:path*", "/dashboard/:path*", "/members/:path*", "/gyms/:path*", "/trainers/:path*", "/plans/:path*", "/payments/:path*", "/receipts/:path*", "/follow-ups/:path*", "/attendance/:path*", "/team/:path*", "/me/:path*", "/admin/:path*", "/reports/:path*", "/leads/:path*", "/expenses/:path*", "/more", "/plan", "/team-locked"],
};
