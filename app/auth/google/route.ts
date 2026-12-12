import crypto from "node:crypto";
import { NextResponse } from "next/server";

const OAUTH_COOKIE = "google_oauth_tx";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const rawNext = searchParams.get("next") ?? "/conta";
  const safeNext = rawNext.startsWith("/") && !rawNext.startsWith("//") ? rawNext : "/conta";

  const clientId = process.env.GOOGLE_CLIENT_ID ?? process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
  if (!clientId) {
    return NextResponse.redirect(`${origin}/conta?erro=google_config`);
  }

  const state = crypto.randomBytes(24).toString("hex");
  const rawNonce = crypto.randomBytes(24).toString("hex");
  const hashedNonce = crypto.createHash("sha256").update(rawNonce).digest("hex");

  const redirectUri = `${origin}/auth/google/callback`;
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: "openid email profile",
    state,
    nonce: hashedNonce,
    prompt: "select_account",
  });

  const response = NextResponse.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`);
  response.cookies.set(OAUTH_COOKIE, JSON.stringify({ state, rawNonce, next: safeNext }), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/auth/google/callback",
    maxAge: 600,
  });

  return response;
}
