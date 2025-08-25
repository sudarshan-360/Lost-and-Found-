"use client"

import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { MapPin, Calendar, User } from "lucide-react"
import { format } from "date-fns"

interface Post {
  id: string
  title: string
  description: string
  category: string
  type: "lost" | "found"
  location: string
  date_lost_found: string
  image_url: string | null
  profiles: {
    full_name: string
    email: string
  }
}

interface PostSummaryProps {
  post: Post
}

export function PostSummary({ post }: PostSummaryProps) {
  const categoryColors = {
    electronics: "bg-blue-100 text-blue-800",
    clothing: "bg-purple-100 text-purple-800",
    books: "bg-green-100 text-green-800",
    accessories: "bg-yellow-100 text-yellow-800",
    documents: "bg-red-100 text-red-800",
    other: "bg-gray-100 text-gray-800",
  }

  const typeColors = {
    lost: "bg-red-500",
    found: "bg-green-500",
  }

  return (
    <Card className="sticky top-6">
      <CardHeader>
        <CardTitle className="text-lg">Post Details</CardTitle>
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
              <Badge className={`${typeColors[post.type]} text-white`}>{post.type.toUpperCase()}</Badge>
            </div>
          </div>
        )}

        {/* Title and Type */}
        <div>
          <h3 className="font-semibold text-lg text-gray-900 mb-2">{post.title}</h3>
          {!post.image_url && (
            <Badge className={`${typeColors[post.type]} text-white mb-2`}>{post.type.toUpperCase()}</Badge>
          )}
        </div>

        {/* Category */}
        <div>
          <Badge variant="secondary" className={categoryColors[post.category as keyof typeof categoryColors]}>
            {post.category}
          </Badge>
        </div>

        {/* Description */}
        <div>
          <p className="text-gray-600 text-sm">{post.description}</p>
        </div>

        {/* Details */}
        <div className="space-y-2 text-sm text-gray-500">
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4" />
            <span>{post.location}</span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            <span>{format(new Date(post.date_lost_found), "MMM dd, yyyy")}</span>
          </div>
          <div className="flex items-center gap-2">
            <User className="h-4 w-4" />
            <span>Posted by {post.profiles.full_name}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
