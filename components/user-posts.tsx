"use client"

import { createClient } from "@/lib/supabase/client"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { MapPin, Calendar, MoreVertical, Edit, Trash2, CheckCircle, XCircle } from "lucide-react"
import { format } from "date-fns"
import Link from "next/link"
import { useState } from "react"
import { FileText } from "lucide-react" // Import FileText here

interface Post {
  id: string
  title: string
  description: string
  category: string
  type: "lost" | "found"
  location: string
  date_lost_found: string
  image_url: string | null
  status: string
  created_at: string
}

interface UserPostsProps {
  posts: Post[]
  onPostUpdate: () => void
  showResolvedActions?: boolean
}

export function UserPosts({ posts, onPostUpdate, showResolvedActions = true }: UserPostsProps) {
  const [isUpdating, setIsUpdating] = useState<string | null>(null)
  const supabase = createClient()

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

  const handleStatusUpdate = async (postId: string, newStatus: string) => {
    setIsUpdating(postId)
    try {
      const { error } = await supabase.from("posts").update({ status: newStatus }).eq("id", postId)

      if (error) throw error
      onPostUpdate()
    } catch (error) {
      console.error("Error updating post status:", error)
    } finally {
      setIsUpdating(null)
    }
  }

  const handleDeletePost = async (postId: string) => {
    if (!confirm("Are you sure you want to delete this post?")) return

    setIsUpdating(postId)
    try {
      const { error } = await supabase.from("posts").delete().eq("id", postId)

      if (error) throw error
      onPostUpdate()
    } catch (error) {
      console.error("Error deleting post:", error)
    } finally {
      setIsUpdating(null)
    }
  }

  if (posts.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-gray-400 mb-4">
          <FileText className="h-12 w-12 mx-auto" />
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">No posts yet</h3>
        <p className="text-gray-600 mb-4">You haven't created any posts in this category.</p>
        <Link href="/create-post">
          <Button>Create Your First Post</Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {posts.map((post) => (
        <Card key={post.id} className="overflow-hidden">
          {/* Image */}
          {post.image_url && (
            <div className="aspect-square relative overflow-hidden">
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

          <CardHeader className="pb-3">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h3 className="font-semibold text-lg text-gray-900 line-clamp-2 mb-2">{post.title}</h3>
                {!post.image_url && (
                  <Badge className={`${typeColors[post.type]} text-white mb-2`}>{post.type.toUpperCase()}</Badge>
                )}
              </div>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm" disabled={isUpdating === post.id}>
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <Link href={`/edit-post/${post.id}`}>
                    <DropdownMenuItem>
                      <Edit className="h-4 w-4 mr-2" />
                      Edit Post
                    </DropdownMenuItem>
                  </Link>
                  {showResolvedActions && post.status === "active" && (
                    <DropdownMenuItem onClick={() => handleStatusUpdate(post.id, "resolved")}>
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Mark as Resolved
                    </DropdownMenuItem>
                  )}
                  {post.status === "resolved" && (
                    <DropdownMenuItem onClick={() => handleStatusUpdate(post.id, "active")}>
                      <XCircle className="h-4 w-4 mr-2" />
                      Mark as Active
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuItem onClick={() => handleDeletePost(post.id)} className="text-red-600">
                    <Trash2 className="h-4 w-4 mr-2" />
                    Delete Post
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

            <div className="flex items-center gap-2">
              <Badge variant="secondary" className={categoryColors[post.category as keyof typeof categoryColors]}>
                {post.category}
              </Badge>
              {post.status === "resolved" && <Badge variant="outline">Resolved</Badge>}
            </div>
          </CardHeader>

          <CardContent className="pt-0">
            <p className="text-gray-600 text-sm line-clamp-3 mb-4">{post.description}</p>

            <div className="space-y-2 text-sm text-gray-500">
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4" />
                <span>{post.location}</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                <span>{format(new Date(post.date_lost_found), "MMM dd, yyyy")}</span>
              </div>
            </div>
          </CardContent>

          <CardFooter className="pt-0">
            <Link href={`/chat/${post.id}`} className="w-full">
              <Button variant="outline" size="sm" className="w-full bg-transparent">
                View Chats
              </Button>
            </Link>
          </CardFooter>
        </Card>
      ))}
    </div>
  )
}
