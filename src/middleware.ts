import { auth } from "@/lib/firebase";
import { NextRequest, NextResponse } from "next/server";

export default function middleware(req: NextRequest) {
  // if (req.nextUrl.pathname.startsWith("/_next")) {
  //   return NextResponse.next();
  // }

  // if (req.nextUrl.pathname.startsWith("/home")) {
  //   return NextResponse.next();
  // }

  // if (req.nextUrl.pathname.startsWith("/auth") && auth.currentUser !== null) {
  //   return NextResponse.redirect(new URL("/", req.url));
  // }

  // if (auth.currentUser === null && !req.nextUrl.pathname.startsWith("/auth")) {
  //   return NextResponse.redirect(new URL("/auth/login", req.url));
  // }

  return NextResponse.next();
}
