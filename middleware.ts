import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  // Allow homepage `/` only
  if (request.nextUrl.pathname === "/") {
    return NextResponse.next();
  }

  // Redirect all other routes back to `/`
  return NextResponse.redirect(new URL("/", request.url));
}
