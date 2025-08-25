"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card"
import { MapPin, Calendar, MessageCircle, Phone, Mail } from "lucide-react"
import { format } from "date-fns"
import Link from "next/link"

interface Post {
  id: string
  title: string
  description: string
  category: string
  type: "lost" | "found"
  location: string
  date_lost_found: string
  contact_info: string | null
  image_url: string | null
  status: string
  created_at: string
  profiles: {
    full_name: string
    email: string
  }
}

interface PostCardProps {
  post: Post
}

export function PostCard({ post }: PostCardProps) {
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
    <Card className="overflow-hidden hover:shadow-lg transition-all duration-200 hover:-translate-y-1">
      {/* Image */}
      {post.image_url && (
        <div className="aspect-square relative overflow-hidden">
          <img
            src={post.image_url || "/placeholder.svg?height=300&width=300"}
            alt={post.title}
            className="w-full h-full object-cover transition-transform duration-200 hover:scale-105"
          />
          <div className="absolute top-3 left-3">
            <Badge className={`${typeColors[post.type]} text-white shadow-sm`}>{post.type.toUpperCase()}</Badge>
          </div>
        </div>
      )}

      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h3 className="font-semibold text-lg text-gray-900 line-clamp-2 mb-2 hover:text-blue-600 transition-colors">
              {post.title}
            </h3>
            {!post.image_url && (
              <Badge className={`${typeColors[post.type]} text-white mb-2 shadow-sm`}>{post.type.toUpperCase()}</Badge>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Badge
            variant="secondary"
            className={`${categoryColors[post.category as keyof typeof categoryColors]} shadow-sm`}
          >
            {post.category}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="pt-0">
        <p className="text-gray-600 text-sm line-clamp-3 mb-4 leading-relaxed">{post.description}</p>

        <div className="space-y-2 text-sm text-gray-500">
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-blue-500" />
            <span>{post.location}</span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-blue-500" />
            <span>{format(new Date(post.date_lost_found), "MMM dd, yyyy")}</span>
          </div>
        </div>

        <div className="mt-3 pt-3 border-t border-gray-100">
          <p className="text-xs text-gray-500">
            Posted by {post.profiles.full_name} • {format(new Date(post.created_at), "MMM dd")}
          </p>
        </div>
      </CardContent>

      <CardFooter className="pt-0 flex gap-2">
        <Link href={`/chat/${post.id}`} className="flex-1">
          <Button
            variant="outline"
            size="sm"
            className="w-full bg-transparent hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200 transition-colors"
          >
            <MessageCircle className="h-4 w-4 mr-2" />
            Chat
          </Button>
        </Link>
        {post.contact_info && (
          <Button variant="outline" size="sm" className="hover:bg-gray-50 transition-colors bg-transparent">
            {post.contact_info.includes("@") ? <Mail className="h-4 w-4" /> : <Phone className="h-4 w-4" />}
          </Button>
        )}
      </CardFooter>
    </Card>
  )
}
