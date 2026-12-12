import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

const OAUTH_COOKIE = "google_oauth_tx";
const MASTER_ADMIN_EMAILS = new Set(["thiago.joya@gmail.com"]);

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const oauthError = searchParams.get("error");

  const cookieStore = await cookies();
  const rawTx = cookieStore.get(OAUTH_COOKIE)?.value;

  const fail = (reason = "google") => {
    const res = NextResponse.redirect(`${origin}/conta?erro=${reason}`);
    res.cookies.delete({ name: OAUTH_COOKIE, path: "/auth/google/callback" });
    return res;
  };

  if (oauthError || !code || !state || !rawTx) {
    return fail();
  }

  let tx: { state: string; rawNonce: string; next?: string };
  try {
    tx = JSON.parse(rawTx) as { state: string; rawNonce: string; next?: string };
  } catch {
    return fail();
  }

  if (tx.state !== state || !tx.rawNonce) {
    return fail();
  }

  const clientId = process.env.GOOGLE_CLIENT_ID ?? process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    return fail("google_config");
  }

  const redirectUri = `${origin}/auth/google/callback`;
  const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri,
      grant_type: "authorization_code",
    }),
    cache: "no-store",
  });

  const tokenData = (await tokenRes.json().catch(() => ({}))) as { id_token?: string };
  if (!tokenRes.ok || !tokenData.id_token) {
    return fail();
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.signInWithIdToken({
    provider: "google",
    token: tokenData.id_token,
    nonce: tx.rawNonce,
  });

  if (error || !data.user) {
    return fail();
  }

  const googleName =
    (data.user.user_metadata?.full_name as string | undefined) ||
    (data.user.user_metadata?.name as string | undefined) ||
    "";

  const { data: profile } = await supabase
    .from("profiles")
    .select("name, role")
    .eq("id", data.user.id)
    .maybeSingle();

  const isMaster = Boolean(data.user.email && MASTER_ADMIN_EMAILS.has(data.user.email.toLowerCase()));
  let resolvedRole = profile?.role;

  if (isMaster && resolvedRole !== "admin") {
    const admin = createSupabaseAdminClient();
    await admin
      .from("profiles")
      .upsert(
        {
          id: data.user.id,
          email: data.user.email,
          name: profile?.name || googleName || "Thiago Joya",
          role: "admin",
        },
        { onConflict: "id" }
      );
    resolvedRole = "admin";
  } else if (googleName && (!profile?.name || !profile.name.trim())) {
    await supabase
      .from("profiles")
      .update({ name: googleName })
      .eq("id", data.user.id);
  }

  const rawNext = tx.next ?? "/conta";
  const safeNext = rawNext.startsWith("/") && !rawNext.startsWith("//") ? rawNext : "/conta";
  const destination =
    safeNext === "/conta" && (resolvedRole === "admin" || resolvedRole === "funcionario")
      ? "/admin"
      : safeNext;

  const response = NextResponse.redirect(`${origin}${destination}`);
  response.cookies.delete({ name: OAUTH_COOKIE, path: "/auth/google/callback" });
  return response;
}
