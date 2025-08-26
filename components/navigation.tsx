"use client";

import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Plus, Search, User, LogOut, Menu } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ModeToggle } from "@/components/dark-mode-toggle";
// Removed Badge import as it's no longer needed for unread messages

export function Navigation() {
  const [_user, setUser] = useState<any>(null);
  const [isOpen, setIsOpen] = useState(false);
  // Removed unreadMessageCount state
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    const getUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      setUser(user);
      // Removed call to fetchUnreadMessageCount
    };
    getUser();
  }, [supabase]);

  // Removed fetchUnreadMessageCount function

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push("/");
    setIsOpen(false);
  };

  const closeSheet = () => setIsOpen(false);

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm dark:bg-background dark:border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <Link
              href="/feed"
              className="text-xl font-bold text-blue-600 hover:text-blue-700 transition-colors dark:text-primary dark:hover:text-primary/80"
            >
              VIT Lost and Found
            </Link>
          </div>

          <div className="hidden md:flex items-center space-x-2">
            <Link href="/feed">
              <Button
                variant="ghost"
                size="sm"
                className="hover:bg-blue-50 dark:hover:bg-muted dark:text-foreground"
              >
                <Search className="h-4 w-4 mr-2" />
                Feed
              </Button>
            </Link>
            <Link href="/create-post">
              <Button
                size="sm"
                className="bg-blue-600 hover:bg-blue-700 dark:bg-primary dark:hover:bg-primary/90 dark:text-primary-foreground"
              >
                <Plus className="h-4 w-4 mr-2" />
                Post
              </Button>
            </Link>
            <Link href="/profile">
              <Button
                variant="ghost"
                size="sm"
                className="hover:bg-blue-50 dark:hover:bg-muted dark:text-foreground"
              >
                <User className="h-4 w-4 mr-2" />
                Profile
              </Button>
            </Link>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleSignOut}
              className="hover:bg-red-50 hover:text-red-600 dark:hover:bg-muted dark:text-foreground"
            >
              <LogOut className="h-4 w-4 mr-2" />
              Sign Out
            </Button>
            <ModeToggle /> {/* Add the ModeToggle component here */}
          </div>

          <div className="md:hidden">
            <Sheet open={isOpen} onOpenChange={setIsOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="dark:text-foreground"
                >
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent
                side="right"
                className="w-64 dark:bg-sidebar dark:border-sidebar-border"
              >
                <div className="flex flex-col space-y-4 mt-8">
                  <Link href="/feed" onClick={closeSheet}>
                    <Button
                      variant="ghost"
                      className="w-full justify-start hover:bg-blue-50 dark:hover:bg-muted dark:text-foreground"
                    >
                      <Search className="h-4 w-4 mr-3" />
                      Feed
                    </Button>
                  </Link>
                  <Link href="/create-post" onClick={closeSheet}>
                    <Button className="w-full justify-start bg-blue-600 hover:bg-blue-700 dark:bg-primary dark:hover:bg-primary/90 dark:text-primary-foreground">
                      <Plus className="h-4 w-4 mr-3" />
                      Create Post
                    </Button>
                  </Link>
                  <Link href="/profile" onClick={closeSheet}>
                    <Button
                      variant="ghost"
                      className="w-full justify-start hover:bg-blue-50 dark:hover:bg-muted dark:text-foreground"
                    >
                      <User className="h-4 w-4 mr-3" />
                      Profile
                    </Button>
                  </Link>
                  <Button
                    variant="ghost"
                    onClick={handleSignOut}
                    className="w-full justify-start hover:bg-red-50 hover:text-red-600 dark:hover:bg-muted dark:text-foreground"
                  >
                    <LogOut className="h-4 w-4 mr-3" />
                    Sign Out
                  </Button>
                  <ModeToggle /> {/* Add the ModeToggle component here */}
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </nav>
  );
}
