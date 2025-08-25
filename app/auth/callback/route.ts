import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);

  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/feed";

  if (code) {
    const supabase = await createClient();

    try {
      const { data, error } = await supabase.auth.exchangeCodeForSession(code);
      console.log("[v0] Code exchange result:", {
        success: !!data.session,
        error,
      });

      if (!error && data.session) {
        const { user } = data.session;
        if (user) {
          const { data: existingProfile, error: _fetchProfileError } =
            await supabase
              .from("profiles")
              .select("id")
              .eq("id", user.id)
              .single();

          let authStatus = "new_user";
          if (existingProfile) {
            authStatus = "existing_user";
          }

          const { error: profileError } = await supabase
            .from("profiles")
            .upsert({
              id: user.id,
              email: user.email,
              full_name:
                user.user_metadata?.full_name || user.user_metadata?.name || "",
              updated_at: new Date().toISOString(),
            });

          if (profileError) {
            console.error("[v0] Profile upsert error:", profileError);
          }

          return NextResponse.redirect(
            `${origin}${next}?authStatus=${authStatus}`
          );
        }

        return NextResponse.redirect(`${origin}${next}?authStatus=new_user`);
      }
    } catch (error) {
      console.error("[v0] Auth callback error:", error);
    }
  }

  return NextResponse.redirect(
    `${origin}/auth/error?message=authentication_failed`
  );
}
