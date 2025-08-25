import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get("code")
  const next = searchParams.get("next") ?? "/feed"

  console.log("[v0] Auth callback received:", { code: !!code, next })

  if (code) {
    const supabase = createClient()

    try {
      const { data, error } = await supabase.auth.exchangeCodeForSession(code)
      console.log("[v0] Code exchange result:", { success: !!data.session, error })

      if (!error && data.session) {
        const { user } = data.session
        if (user) {
          const { error: profileError } = await supabase.from("profiles").upsert({
            id: user.id,
            email: user.email,
            full_name: user.user_metadata?.full_name || user.user_metadata?.name || "",
            updated_at: new Date().toISOString(),
          })

          if (profileError) {
            console.error("[v0] Profile upsert error:", profileError)
          }
        }

        return NextResponse.redirect(`${origin}${next}`)
      }
    } catch (error) {
      console.error("[v0] Auth callback error:", error)
    }
  }

  return NextResponse.redirect(`${origin}/auth/error?message=authentication_failed`)
}
