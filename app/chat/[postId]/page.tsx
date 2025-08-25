"use client"

import { createClient } from "@/lib/supabase/client"
import { Navigation } from "@/components/navigation"
import { ChatInterface } from "@/components/chat-interface"
import { PostSummary } from "@/components/post-summary"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { useEffect, useState } from "react"

interface Post {
  id: string
  title: string
  description: string
  category: string
  type: "lost" | "found"
  location: string
  date_lost_found: string
  image_url: string | null
  user_id: string
  profiles: {
    full_name: string
    email: string
  }
}

interface Chat {
  id: string
  post_id: string
  user1_id: string
  user2_id: string
  created_at: string
}

export default function ChatPage() {
  const params = useParams()
  const postId = params.postId as string
  const [post, setPost] = useState<Post | null>(null)
  const [chat, setChat] = useState<Chat | null>(null)
  const [currentUser, setCurrentUser] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const supabase = createClient()

  useEffect(() => {
    initializeChat()
  }, [postId])

  const initializeChat = async () => {
    try {
      // Get current user
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) throw new Error("Not authenticated")
      setCurrentUser(user)

      // Get post details
      const { data: postData, error: postError } = await supabase
        .from("posts")
        .select(`
          *,
          profiles (
            full_name,
            email
          )
        `)
        .eq("id", postId)
        .single()

      if (postError) throw postError
      setPost(postData)

      // Check if user is trying to chat with themselves
      if (postData.user_id === user.id) {
        setError("You cannot chat about your own post")
        return
      }

      // Find or create chat
      const { data: existingChat, error: chatError } = await supabase
        .from("chats")
        .select("*")
        .eq("post_id", postId)
        .or(
          `and(user1_id.eq.${user.id},user2_id.eq.${postData.user_id}),and(user1_id.eq.${postData.user_id},user2_id.eq.${user.id})`,
        )
        .single()

      if (chatError && chatError.code !== "PGRST116") {
        throw chatError
      }

      if (!existingChat) {
        // Create new chat
        const { data: newChat, error: createError } = await supabase
          .from("chats")
          .insert({
            post_id: postId,
            user1_id: user.id,
            user2_id: postData.user_id,
          })
          .select()
          .single()

        if (createError) throw createError
        setChat(newChat)
      } else {
        setChat(existingChat)
      }
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : "An error occurred")
    } finally {
      setIsLoading(false)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-2 text-gray-600">Loading chat...</p>
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <div className="max-w-4xl mx-auto p-6">
          <div className="text-center py-12">
            <p className="text-red-600 mb-4">{error}</p>
            <Link href="/feed">
              <Button>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Feed
              </Button>
            </Link>
          </div>
        </div>
      </div>
    )
  }

  if (!post || !chat || !currentUser) {
    return null
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      <div className="max-w-6xl mx-auto p-6">
        <div className="mb-6">
          <Link href="/feed">
            <Button variant="outline" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Feed
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Post Summary */}
          <div className="lg:col-span-1">
            <PostSummary post={post} />
          </div>

          {/* Chat Interface */}
          <div className="lg:col-span-2">
            <ChatInterface chat={chat} currentUser={currentUser} post={post} />
          </div>
        </div>
      </div>
    </div>
  )
}
