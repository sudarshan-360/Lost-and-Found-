import { createClient } from "@/lib/supabase/server"
import { LandingPage } from "@/components/landing-page"
import { redirect } from "next/navigation"

export default async function HomePage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (user) {
    redirect("/feed")
  }

  return <LandingPage />
}
