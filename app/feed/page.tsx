"use client";

import { createClient } from "@/lib/supabase/client";
import { Navigation } from "@/components/navigation";
import { PostCard } from "@/components/post-card";
import { SearchFilters } from "@/components/search-filters";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Filter } from "lucide-react";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

interface Post {
  id: string;
  title: string;
  description: string;
  category: string;
  type: "lost" | "found";
  location: string;
  date_lost_found: string;
  contact_info: string | null;
  image_url: string | null;
  status: string; // Ensure status is part of the Post interface
  created_at: string;
  profiles: {
    full_name: string;
    email: string;
  };
}

interface Filters {
  type: "all" | "lost" | "found";
  category: string;
  location: string;
  dateRange: string;
}

export default function FeedPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [activePosts, setActivePosts] = useState<Post[]>([]);
  const [resolvedPosts, setResolvedPosts] = useState<Post[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [filters, setFilters] = useState<Filters>({
    type: "all",
    category: "all",
    location: "",
    dateRange: "all",
  });
  const [showFilters, setShowFilters] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<{ id: string } | null>(null);
  const supabase = createClient();
  const searchParams = useSearchParams();
  const [welcomeMessage, setWelcomeMessage] = useState<string | null>(null);

  useEffect(() => {
    const getUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      setCurrentUser(user ? { id: user.id } : null);
    };
    getUser();

    fetchPosts();
    const status = searchParams.get("authStatus");
    if (status === "existing_user") {
      setWelcomeMessage("Welcome back! You have successfully signed in.");
    } else if (status === "new_user") {
      setWelcomeMessage(
        "Welcome to VIT Lost & Found! Your account has been created."
      );
    }
  }, []);

  useEffect(() => {
    applyFilters();
  }, [posts, searchQuery, filters]);

  const fetchPosts = async () => {
    try {
      const { data: allPosts, error } = await supabase
        .from("posts")
        .select(
          `
          *,
          profiles (
            full_name,
            email
          )
        `
        )
        .order("created_at", { ascending: false });

      if (error) throw error;

      const active = allPosts?.filter((post) => post.status === "active") || [];
      const resolved =
        allPosts?.filter((post) => post.status === "resolved") || [];

      setPosts(allPosts || []); // Keep all posts for filtering
      setActivePosts(active);
      setResolvedPosts(resolved);
    } catch (error: unknown) {
      console.error(
        "Error fetching posts:",
        error instanceof Error ? error.message : JSON.stringify(error)
      );
    } finally {
      setIsLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = posts; // Start with all posts

    // Search query filter
    if (searchQuery) {
      filtered = filtered.filter(
        (post) =>
          post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          post.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
          post.location.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Type filter
    if (filters.type !== "all") {
      filtered = filtered.filter((post) => post.type === filters.type);
    }

    // Category filter
    if (filters.category !== "all") {
      filtered = filtered.filter((post) => post.category === filters.category);
    }

    // Location filter
    if (filters.location) {
      filtered = filtered.filter((post) =>
        post.location.toLowerCase().includes(filters.location.toLowerCase())
      );
    }

    // Date range filter
    if (filters.dateRange !== "all") {
      const now = new Date();
      const filterDate = new Date();

      switch (filters.dateRange) {
        case "today":
          filterDate.setDate(now.getDate());
          break;
        case "week":
          filterDate.setDate(now.getDate() - 7);
          break;
        case "month":
          filterDate.setMonth(now.getMonth() - 1);
          break;
      }

      filtered = filtered.filter(
        (post) => new Date(post.created_at) >= filterDate
      );
    }

    // After all filters, separate into active and resolved
    setActivePosts(filtered.filter((post) => post.status === "active"));
    setResolvedPosts(filtered.filter((post) => post.status === "resolved"));
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <Navigation />
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto dark:border-blue-400"></div>
            <p className="mt-4 text-gray-600 text-lg dark:text-gray-300">
              Loading posts...
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Navigation />

      <div className="max-w-7xl mx-auto p-4 sm:p-6">
        {welcomeMessage && (
          <div className="mb-6 p-4 bg-green-100 border border-green-200 text-green-800 rounded-md dark:bg-green-900 dark:border-green-700 dark:text-green-200">
            <p className="font-medium">{welcomeMessage}</p>
          </div>
        )}
        {/* Search and Filter Header */}
        <div className="mb-6 space-y-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4 dark:text-gray-500" />
              <Input
                placeholder="Search posts by title, description, or location..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 h-12 text-base dark:bg-gray-800 dark:text-gray-100 dark:border-gray-700 dark:placeholder-gray-500"
              />
            </div>
            <Button
              variant="outline"
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2 h-12 px-6 hover:bg-blue-50 hover:border-blue-200 dark:hover:bg-gray-700 dark:hover:border-gray-600 dark:text-gray-200"
            >
              <Filter className="h-4 w-4 dark:text-gray-400" />
              Filters
            </Button>
          </div>

          {showFilters && (
            <SearchFilters filters={filters} onFiltersChange={setFilters} />
          )}
        </div>

        {/* Results Summary */}
        {searchQuery ||
        filters.type !== "all" ||
        filters.category !== "all" ||
        filters.location ||
        filters.dateRange !== "all" ? (
          <div className="mb-6">
            <p className="text-gray-600 text-lg dark:text-gray-300">
              Showing{" "}
              <span className="font-semibold text-blue-600 dark:text-blue-400">
                {activePosts.length + resolvedPosts.length}
              </span>{" "}
              of{" "}
              <span className="font-semibold dark:text-gray-100">
                {posts.length}
              </span>{" "}
              posts
              {searchQuery && ` for "${searchQuery}"`}
            </p>
          </div>
        ) : null}

        {/* Active Posts Section */}
        <h2 className="text-2xl font-bold text-gray-900 mb-4 dark:text-gray-100">
          Active Posts
        </h2>
        {activePosts.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-gray-400 mb-6 dark:text-gray-500">
              <Search className="h-16 w-16 mx-auto" />
            </div>
            <h3 className="text-2xl font-medium text-gray-900 mb-4 dark:text-gray-100">
              No active posts found
            </h3>
            <p className="text-gray-600 text-lg mb-8 max-w-md mx-auto dark:text-gray-300">
              {searchQuery ||
              filters.type !== "all" ||
              filters.category !== "all"
                ? "Try adjusting your search or filters to find what you're looking for."
                : "Be the first to post about a lost or found item!"}
            </p>
            {!searchQuery &&
              filters.type === "all" &&
              filters.category === "all" && (
                <Link href="/create-post">
                  <Button
                    size="lg"
                    className="bg-blue-600 hover:bg-blue-700 dark:bg-blue-700 dark:hover:bg-blue-800"
                  >
                    Post an item
                  </Button>
                </Link>
              )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-10">
            {activePosts.map((post) => (
              <PostCard key={post.id} post={post} currentUser={currentUser} />
            ))}
          </div>
        )}

        {/* Resolved Posts Section */}
        <h2 className="text-2xl font-bold text-gray-900 mb-4 dark:text-gray-100">
          Resolved Posts
        </h2>
        {resolvedPosts.length === 0 ? (
          <div className="text-center py-8 text-gray-500 dark:text-gray-400">
            <p>No resolved posts found.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {resolvedPosts.map((post) => (
              <PostCard key={post.id} post={post} currentUser={currentUser} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
