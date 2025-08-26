"use client";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MapPin, Calendar, User } from "lucide-react";
import { format } from "date-fns";

interface Post {
  id: string;
  title: string;
  description: string;
  category: string;
  type: "lost" | "found";
  location: string;
  date_lost_found: string;
  image_url: string | null;
  profiles: {
    full_name: string;
    email: string;
  };
}

interface PostSummaryProps {
  post: Post;
}

export function PostSummary({ post }: PostSummaryProps) {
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

  return (
    <Card className="sticky top-6">
      <CardHeader>
        <CardTitle className="text-lg dark:text-foreground">
          Post Details
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Image */}
        {post.image_url && (
          <div className="aspect-square relative overflow-hidden rounded-lg">
            <img
              src={post.image_url || "/placeholder.svg?height=300&width=300"}
              alt={post.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute top-3 left-3">
              <Badge className={`${typeColors[post.type]} text-white`}>
                {post.type.toUpperCase()}
              </Badge>
            </div>
          </div>
        )}

        {/* Title and Type */}
        <div>
          <h3 className="font-semibold text-lg text-gray-900 mb-2 dark:text-foreground">
            {post.title}
          </h3>
          {!post.image_url && (
            <Badge className={`${typeColors[post.type]} text-white mb-2`}>
              {post.type.toUpperCase()}
            </Badge>
          )}
        </div>

        {/* Category */}
        <div>
          <Badge
            variant="secondary"
            className={`${
              categoryColors[post.category as keyof typeof categoryColors]
            } dark:bg-opacity-20 dark:text-foreground`}
          >
            {post.category}
          </Badge>
        </div>

        {/* Description */}
        <div>
          <p className="text-gray-600 text-sm dark:text-muted-foreground">
            {post.description}
          </p>
        </div>

        {/* Details */}
        <div className="space-y-2 text-sm text-gray-500 dark:text-muted-foreground">
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 dark:text-primary" />
            <span>{post.location}</span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 dark:text-primary" />
            <span>
              {format(new Date(post.date_lost_found), "MMM dd, yyyy")}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <User className="h-4 w-4 dark:text-primary" />
            <span>Posted by {post.profiles.full_name}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
