"use client";

import type React from "react";

import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import Link from "next/link";
import { useState } from "react";

export default function SignUpPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGoogleSignUp = async () => {
    const supabase = createClient();
    setIsLoading(true);
    setError(null);

    try {
      console.log("[v0] Starting Google OAuth signup");
      console.log("[v0] Current origin:", window.location.origin);

      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback?next=/feed`,
          queryParams: {
            access_type: "offline",
            prompt: "consent",
          },
        },
      });

      console.log("[v0] OAuth response:", { data, error });

      if (error) {
        console.error("[v0] OAuth error:", error);
        throw error;
      }
    } catch (error: unknown) {
      console.error("[v0] Signup error:", error);
      const errorMessage =
        error instanceof Error ? error.message : "An error occurred";

      if (errorMessage.includes("Invalid login credentials")) {
        setError(
          "Google OAuth is not properly configured. Please check your Supabase project settings."
        );
      } else if (errorMessage.includes("redirect_uri_mismatch")) {
        setError(
          "Redirect URL mismatch. Please check your Google OAuth configuration."
        );
      } else {
        setError(errorMessage);
      }
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4 dark:bg-gray-950">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            Join VIT Lost & Found
          </CardTitle>
          <CardDescription className="text-gray-600 dark:text-gray-400">
            Create your account to start helping the community
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {error && (
              <div className="text-sm text-red-600 bg-red-50 p-3 rounded-md border border-red-200 dark:bg-red-900/20 dark:border-red-700 dark:text-red-400">
                <p className="font-medium">Authentication Error</p>
                <p>{error}</p>
                {error.includes("not properly configured") && (
                  <div className="mt-2 text-xs">
                    <p>To fix this:</p>
                    <ol className="list-decimal list-inside mt-1 space-y-1">
                      <li>
                        Go to your Supabase Dashboard → Authentication →
                        Providers
                      </li>
                      <li>
                        Enable Google provider and add your Google OAuth
                        credentials
                      </li>
                      <li>
                        Set redirect URL to:{" "}
                        <code className="bg-gray-100 px-1 rounded dark:bg-gray-700 dark:text-gray-200">
                          {window.location.origin}/auth/callback
                        </code>
                      </li>
                    </ol>
                  </div>
                )}
              </div>
            )}

            <Button
              onClick={handleGoogleSignUp}
              className="w-full flex items-center justify-center gap-2 bg-white hover:bg-gray-50 text-gray-900 border border-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600 dark:text-gray-100 dark:border-gray-600"
              disabled={isLoading}
              variant="outline"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                />
              </svg>
              {isLoading ? "Signing up..." : "Continue with Google"}
            </Button>
          </div>

          <div className="mt-6 text-center text-sm text-gray-500 dark:text-gray-400">
            By signing up, you agree to our terms of service and privacy policy.
          </div>

          <div className="mt-6 text-center text-sm dark:text-gray-300">
            Already have an account?{" "}
            <Link
              href="/auth/login"
              className="text-blue-600 hover:text-blue-500 font-medium dark:text-blue-400 dark:hover:text-blue-300"
            >
              Sign in
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
