"use client";

import { createClient } from "@/lib/supabase/client";
import { Navigation } from "@/components/navigation";
import { ChatInterface } from "@/components/chat-interface";
import { PostSummary } from "@/components/post-summary";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ArrowRight } from "lucide-react";
import { Loader2, MessageCircleOff } from "lucide-react";

interface Post {
  id: string;
  title: string;
  description: string;
  category: string;
  type: "lost" | "found";
  location: string;
  date_lost_found: string;
  image_url: string | null;
  user_id: string;
  profiles: {
    full_name: string;
    email: string;
  };
}

interface Chat {
  id: string;
  post_id: string;
  user1_id: string;
  user2_id: string;
  created_at: string;
}

interface Profile {
  id: string;
  full_name: string;
  email: string;
}

export default function ChatPage() {
  const params = useParams();
  const postId = params.postId as string;
  const [post, setPost] = useState<Post | null>(null);
  const [chat, setChat] = useState<Chat | null>(null);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [otherProfile, setOtherProfile] = useState<Profile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [availableChats, setAvailableChats] = useState<
    | (Chat & { otherParticipantName?: string; chatPartnerProfileId: string })[]
    | null
  >(null); // For post owners with multiple chats
  const [selectedChatSessionId, setSelectedChatSessionId] = useState<
    string | null
  >(null); // To select a specific chat
  const supabase = createClient();
  const searchParams = useSearchParams();

  useEffect(() => {
    const chatSessionIdFromUrl = searchParams.get("chatSessionId");
    // Only update selectedChatSessionId if it's different from the URL param
    if (
      chatSessionIdFromUrl &&
      chatSessionIdFromUrl !== selectedChatSessionId
    ) {
      setSelectedChatSessionId(chatSessionIdFromUrl);
    } else if (!chatSessionIdFromUrl && selectedChatSessionId) {
      // If URL param is removed but state still has a selected chat, reset it
      setSelectedChatSessionId(null);
    } else if (chatSessionIdFromUrl === selectedChatSessionId) {
      // If URL param and state match, or no URL param and no selected chat, initialize
      initializeChat();
    }
  }, [postId, searchParams, selectedChatSessionId]); // Add searchParams to dependencies

  const initializeChat = async () => {
    setIsLoading(true);
    setError(null);
    setAvailableChats(null); // Reset available chats explicitly
    setChat(null);
    setOtherProfile(null);
    try {
      // Get current user
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");
      setCurrentUser(user);

      // Get post details
      const { data: postData, error: postError } = await supabase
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
        .eq("id", postId)
        .single();

      if (postError) throw postError;
      setPost(postData);

      let chatSession: Chat | null = null;
      let targetOtherParticipantId: string | null = null;

      const isPostOwner = postData.user_id === user.id;

      if (isPostOwner) {
        const { data: existingChats, error: chatsError } = await supabase
          .from("chats")
          .select("id, post_id, user1_id, user2_id, created_at")
          .eq("post_id", postId)
          .or(`user1_id.eq.${user.id},user2_id.eq.${user.id}`);

        if (chatsError) throw chatsError;

        if (existingChats && existingChats.length > 0) {
          if (selectedChatSessionId) {
            chatSession =
              existingChats.find((chat) => chat.id === selectedChatSessionId) ||
              null;
            if (!chatSession) {
              throw new Error("Selected chat session not found.");
            }
            targetOtherParticipantId =
              chatSession.user1_id === user.id
                ? chatSession.user2_id
                : chatSession.user1_id;
            setAvailableChats(null); // Clear available chats once a specific chat is selected
          } else if (existingChats.length === 1) {
            chatSession = existingChats[0];
            targetOtherParticipantId =
              chatSession.user1_id === user.id
                ? chatSession.user2_id
                : chatSession.user1_id;
            setAvailableChats(null); // Clear available chats
          } else {
            // If multiple chats and none selected, fetch other participant names and show list to owner
            const chatsWithNames = await Promise.all(
              existingChats.map(async (chatItem) => {
                const otherId =
                  chatItem.user1_id === user.id
                    ? chatItem.user2_id
                    : chatItem.user1_id;
                const { data: otherProfileData, error: otherProfileError } =
                  await supabase
                    .from("profiles")
                    .select("full_name")
                    .eq("id", otherId)
                    .single();

                if (otherProfileError) {
                  console.error(
                    "Error fetching other profile for chat list:",
                    otherProfileError
                  );
                }
                return {
                  ...chatItem,
                  otherParticipantName:
                    otherProfileData?.full_name || "Unknown User",
                  chatPartnerProfileId: otherId, // Store the ID for potential future use
                };
              })
            );
            setAvailableChats(chatsWithNames);
            setIsLoading(false);
            return; // Exit here to display chat list
          }
        } else {
          setError("No one has started a chat on your post yet.");
          setIsLoading(false);
          return;
        }
      } else {
        // Existing logic for non-post owners (1:1 chat)
        targetOtherParticipantId = postData.user_id;
        const { data: existingChat, error: chatError } = await supabase
          .from("chats")
          .select("id, post_id, user1_id, user2_id, created_at")
          .eq("post_id", postId)
          .or(
            `and(user1_id.eq.${user.id},user2_id.eq.${targetOtherParticipantId}),and(user1_id.eq.${targetOtherParticipantId},user2_id.eq.${user.id})`
          )
          .single();

        if (chatError && chatError.code !== "PGRST116") {
          throw chatError;
        }
        chatSession = existingChat;
      }

      // If no chat session was found for the non-owner, or if we determined a targetOtherParticipantId for the owner
      // and still need to create a chat (this should ideally be handled earlier if no chats exist for owner)
      if (!chatSession && targetOtherParticipantId) {
        const { data: newChat, error: createError } = await supabase
          .from("chats")
          .insert({
            post_id: postId,
            user1_id: user.id,
            user2_id: targetOtherParticipantId,
          })
          .select("id, post_id, user1_id, user2_id, created_at")
          .single();

        if (createError) throw createError;
        chatSession = newChat;
      }

      if (!chatSession) {
        throw new Error("Could not establish a chat session.");
      }
      setChat(chatSession);

      // Fetch other user's profile based on the determined targetOtherParticipantId
      if (targetOtherParticipantId) {
        const { data: otherProfileData, error: otherProfileError } =
          await supabase
            .from("profiles")
            .select("id, full_name, email")
            .eq("id", targetOtherParticipantId)
            .single();

        if (otherProfileError) throw otherProfileError;
        setOtherProfile(otherProfileData);
      } else {
        // This case should ideally not be hit if chatSession is established
        throw new Error("Other participant ID not determined for chat.");
      }
    } catch (error: unknown) {
      setError(error instanceof Error ? error.message : "An error occurred");
      console.error(
        "Error initializing chat:",
        error instanceof Error ? error.message : JSON.stringify(error)
      ); // Updated detailed logging
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4 dark:bg-gray-900">
        <Navigation />
        <Loader2 className="h-12 w-12 text-blue-600 animate-spin mb-4 dark:text-blue-400" />
        <p className="text-gray-600 dark:text-gray-300">Loading chat...</p>
      </div>
    );
  }

  // Display chat list if availableChats are populated for the post owner
  if (availableChats && availableChats.length > 0 && currentUser) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4 dark:bg-gray-900">
        <Navigation />
        <Card className="w-full max-w-md p-6 border-2 border-blue-200 shadow-xl rounded-xl bg-white/70 backdrop-blur-md dark:bg-gray-800/70 dark:border-gray-700">
          <CardHeader className="pb-4 border-b border-gray-200 mb-4 dark:border-gray-700">
            <CardTitle className="text-3xl font-bold text-gray-900 dark:text-gray-100">
              Select a Conversation
            </CardTitle>
            <CardDescription className="text-lg text-gray-600 mt-2 dark:text-gray-400">
              You have multiple active chats for this post. Please choose one to
              continue.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="space-y-4">
              {availableChats.map((chatItem) => (
                <Link
                  key={chatItem.id}
                  href={`/chat/${postId}?chatSessionId=${chatItem.id}`}
                >
                  <Button
                    variant="outline"
                    className="w-full justify-between items-center py-3 px-4 text-base rounded-lg shadow-sm hover:shadow-md hover:bg-blue-50 transition-all duration-200 ease-out border-blue-300 dark:bg-gray-700 dark:border-gray-600 dark:hover:bg-gray-600 dark:text-gray-100"
                  >
                    <span className="font-medium text-gray-800 dark:text-gray-100">
                      Chat with {chatItem.otherParticipantName}
                    </span>
                    <ArrowRight className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                  </Button>
                </Link>
              ))}
            </div>
            <div className="mt-8 text-center">
              <Link href="/feed">
                <Button
                  variant="secondary"
                  className="w-full text-base py-3 px-4 rounded-lg bg-blue-100 hover:bg-blue-200 text-blue-800 shadow-md hover:shadow-lg transition-all duration-200 ease-out dark:bg-blue-800 dark:hover:bg-blue-700 dark:text-blue-200"
                >
                  Back to Feed
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4 dark:bg-gray-900">
        <Navigation />
        <MessageCircleOff className="h-12 w-12 text-red-500 mb-4 dark:text-red-400" />
        <p className="text-red-600 font-medium text-center dark:text-red-400">
          {error}
        </p>
        <div className="mt-6">
          <Link href="/feed">
            <Button
              variant="secondary"
              className="w-full dark:bg-blue-800 dark:hover:bg-blue-700 dark:text-blue-200"
            >
              Back to Feed
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  if (!post || !chat || !currentUser || !otherProfile) {
    return null; // Ensure all necessary data is loaded before rendering ChatInterface
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Navigation />
      <div className="max-w-6xl mx-auto p-6">
        <div className="mb-6">
          <Link href="/feed">
            <Button
              variant="outline"
              size="sm"
              className="dark:text-gray-200 dark:border-gray-700 dark:hover:bg-gray-700"
            >
              <ArrowLeft className="h-4 w-4 mr-2 dark:text-gray-400" />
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
            <ChatInterface
              chat={chat}
              currentUser={currentUser}
              post={post}
              otherProfile={otherProfile}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
