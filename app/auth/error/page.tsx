import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { Suspense } from "react"

function ErrorContent() {
  const searchParams = new URLSearchParams(typeof window !== "undefined" ? window.location.search : "")
  const message = searchParams.get("message")

  const getErrorMessage = (errorType: string | null) => {
    switch (errorType) {
      case "authentication_failed":
        return "Authentication failed. This could be due to Google OAuth not being properly configured."
      case "access_denied":
        return "Access was denied. You may have cancelled the login process."
      default:
        return "There was an error signing you in. Please try again."
    }
  }

  const getErrorInstructions = (errorType: string | null) => {
    if (errorType === "authentication_failed") {
      return (
        <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-md text-sm text-left">
          <p className="font-medium text-blue-900 mb-2">To fix Google OAuth:</p>
          <ol className="list-decimal list-inside space-y-1 text-blue-800">
            <li>Go to Supabase Dashboard → Authentication → Providers</li>
            <li>Enable Google provider</li>
            <li>Add your Google OAuth Client ID and Secret</li>
            <li>
              Set redirect URL to:{" "}
              <code className="bg-blue-100 px-1 rounded">
                {typeof window !== "undefined" ? window.location.origin : ""}/auth/callback
              </code>
            </li>
          </ol>
        </div>
      )
    }
    return null
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold text-red-600">Authentication Error</CardTitle>
          <CardDescription className="text-gray-600">{getErrorMessage(message)}</CardDescription>
        </CardHeader>
        <CardContent>
          {getErrorInstructions(message)}
          <div className="mt-6 text-center">
            <Button asChild className="w-full">
              <Link href="/auth/login">Try Again</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default function AuthErrorPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
          <Card className="w-full max-w-md">
            <CardHeader className="text-center">
              <CardTitle className="text-2xl font-bold text-red-600">Authentication Error</CardTitle>
              <CardDescription className="text-gray-600">Loading...</CardDescription>
            </CardHeader>
          </Card>
        </div>
      }
    >
      <ErrorContent />
    </Suspense>
  )
}
