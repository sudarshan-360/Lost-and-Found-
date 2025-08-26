"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { MapPin, Calendar, MessageCircle, Phone, Mail } from "lucide-react";
import { format } from "date-fns";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client"; // Import createClient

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
  status: string;
  user_id: string; // Add user_id to the Post interface
  created_at: string;
  profiles: {
    full_name: string;
    email: string;
  };
}

interface PostCardProps {
  post: Post;
  currentUser: { id: string } | null; // Add currentUser to props
}

export function PostCard({ post, currentUser }: PostCardProps) {
  const categoryColors = {
    electronics:
      "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
    clothing:
      "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200",
    books: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
    accessories:
      "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
    documents: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
    other: "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200",
  };

  const typeColors = {
    lost: "bg-red-500 dark:bg-red-700",
    found: "bg-green-500 dark:bg-green-700",
  };

  const supabase = createClient(); // Initialize Supabase client

  const handleMarkAsResolved = async () => {
    if (!currentUser || currentUser.id !== post.user_id) {
      console.error("User not authorized to mark this post as resolved.");
      return;
    }

    try {
      const { error } = await supabase
        .from("posts")
        .update({ status: "resolved" })
        .eq("id", post.id);

      if (error) throw error;
      alert("Post marked as resolved!"); // Simple alert for now
      // TODO: Implement a more sophisticated notification system (e.g., toast)
      // You might also want to trigger a re-fetch of posts in the parent component
    } catch (error) {
      console.error("Error marking post as resolved:", error);
      alert("Failed to mark post as resolved.");
    }
  };

  return (
    <Card className="overflow-hidden hover:shadow-lg transition-all duration-200 hover:-translate-y-1">
      {/* Image */}
      {post.image_url && (
        <div className="aspect-square relative overflow-hidden">
          <img
            src={post.image_url || "/placeholder.svg?height=300&width=300"}
            alt={post.title}
            className="w-full h-full object-cover transition-transform duration-200 hover:scale-105"
          />
          <div className="absolute top-3 left-3 flex gap-2">
            <Badge className={`${typeColors[post.type]} text-white shadow-sm`}>
              {post.type.toUpperCase()}
            </Badge>
            {post.status === "resolved" && (
              <Badge className="bg-gray-500 text-white shadow-sm dark:bg-gray-700">
                Resolved
              </Badge>
            )}
          </div>
        </div>
      )}

      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h3 className="font-semibold text-lg text-gray-900 line-clamp-2 mb-2 hover:text-blue-600 transition-colors dark:text-gray-100 dark:hover:text-blue-400">
              {post.title}
            </h3>
            {!post.image_url && (
              <div className="flex gap-2 mb-2">
                <Badge
                  className={`${typeColors[post.type]} text-white shadow-sm`}
                >
                  {post.type.toUpperCase()}
                </Badge>
                {post.status === "resolved" && (
                  <Badge className="bg-gray-500 text-white shadow-sm dark:bg-gray-700">
                    Resolved
                  </Badge>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Badge
            variant="secondary"
            className={`${
              categoryColors[post.category as keyof typeof categoryColors]
            } shadow-sm dark:bg-opacity-20 dark:text-foreground`}
          >
            {post.category}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="pt-0">
        <p className="text-gray-600 text-sm line-clamp-3 mb-4 leading-relaxed dark:text-gray-300">
          {post.description}
        </p>

        <div className="space-y-2 text-sm text-gray-500 dark:text-gray-400">
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-blue-500 dark:text-blue-400" />
            <span>{post.location}</span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-blue-500 dark:text-blue-400" />
            <span>
              {format(new Date(post.date_lost_found), "MMM dd, yyyy")}
            </span>
          </div>
        </div>

        <div className="mt-3 pt-3 border-t border-gray-100 dark:border-gray-700">
          <p className="text-xs text-gray-500 whitespace-nowrap overflow-hidden text-ellipsis dark:text-gray-400">
            Posted by {post.profiles.full_name} •{" "}
            {format(new Date(post.created_at), "MMM dd")}
          </p>
        </div>
      </CardContent>

      <CardFooter className="pt-0 flex gap-2">
        {currentUser &&
          currentUser.id === post.user_id &&
          post.status === "active" && (
            <Button
              variant="secondary"
              size="sm"
              onClick={handleMarkAsResolved}
              className="flex-1 bg-green-500 hover:bg-green-600 text-white dark:bg-green-700 dark:hover:bg-green-800"
            >
              Mark as Resolved
            </Button>
          )}

        <Link href={`/chat/${post.id}`} className="flex-1">
          <Button
            variant="outline"
            size="sm"
            className="w-full bg-transparent hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200 transition-colors dark:hover:bg-gray-700 dark:text-gray-200 dark:hover:text-blue-400 dark:border-gray-700"
          >
            <MessageCircle className="h-4 w-4 mr-2" />
            Chat
          </Button>
        </Link>
        {post.contact_info && (
          <a
            href={
              post.contact_info.includes("@")
                ? `mailto:${post.contact_info}`
                : `tel:${post.contact_info}`
            }
            className="flex-1"
          >
            <Button
              variant="outline"
              size="sm"
              className="w-full hover:bg-gray-50 transition-colors bg-transparent dark:hover:bg-gray-700 dark:text-gray-200 dark:hover:text-blue-400 dark:border-gray-700"
            >
              {post.contact_info.includes("@") ? (
                <Mail className="h-4 w-4" />
              ) : (
                <Phone className="h-4 w-4" />
              )}
              <span className="sr-only">Contact</span>{" "}
              {/* Add screen reader text */}
            </Button>
          </a>
        )}
      </CardFooter>
    </Card>
  );
}
