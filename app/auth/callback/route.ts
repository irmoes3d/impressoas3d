import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const rawNext = searchParams.get("next") ?? "/conta";
  const safeNext = rawNext.startsWith("/") && !rawNext.startsWith("//") ? rawNext : "/conta";

  if (!code) {
    return NextResponse.redirect(`${origin}/conta?erro=google`);
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.exchangeCodeForSession(code);

  if (error || !data.user) {
    return NextResponse.redirect(`${origin}/conta?erro=google`);
  }

  // Garante que o nome vindo do Google seja salvo no profile caso esteja vazio
  const googleName =
    (data.user.user_metadata?.full_name as string | undefined) ||
    (data.user.user_metadata?.name as string | undefined) ||
    "";

  const { data: profile } = await supabase
    .from("profiles")
    .select("name, role")
    .eq("id", data.user.id)
    .maybeSingle();

  if (googleName && (!profile?.name || !profile.name.trim())) {
    await supabase
      .from("profiles")
      .update({ name: googleName })
      .eq("id", data.user.id);
  }

  const destination =
    safeNext === "/conta" && (profile?.role === "admin" || profile?.role === "funcionario")
      ? "/admin"
      : safeNext;

  return NextResponse.redirect(`${origin}${destination}`);
}
