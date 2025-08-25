"use client";

import type React from "react";

import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Send } from "lucide-react";
import { useEffect, useState, useRef } from "react";
import { format } from "date-fns";
import { Paperclip, X } from "lucide-react"; // Import Paperclip and X icons

interface Message {
  id: string;
  chat_id: string;
  sender_id: string;
  content: string;
  created_at: string;
  image_url?: string | null; // Add image_url property
  profiles: {
    full_name: string;
  };
}

interface Chat {
  id: string;
  post_id: string;
  user1_id: string;
  user2_id: string;
  created_at: string;
}

interface Post {
  id: string;
  title: string;
  user_id: string;
  profiles: {
    full_name: string;
  };
}

interface Profile {
  full_name: string;
  email: string;
}

interface ChatInterfaceProps {
  chat: Chat;
  currentUser: {
    id: string;
    email: string | undefined;
    full_name?: string | null;
  };
  post: Post;
  otherProfile: Profile;
}

export function ChatInterface({
  chat,
  currentUser,
  post,
  otherProfile,
}: ChatInterfaceProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null); // Ref for hidden file input
  const supabase = createClient();

  // Get the other user's name
  const _otherUser =
    chat.user1_id === currentUser.id ? chat.user2_id : chat.user1_id;

  const otherUserName = otherProfile.full_name; // Use the fetched otherProfile.full_name

  useEffect(() => {
    fetchMessages();
    subscribeToMessages();
  }, [chat.id]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const fetchMessages = async () => {
    try {
      const { data, error } = await supabase
        .from("messages")
        .select(
          `
          *,
          profiles (
            full_name
          )
        `
        )
        .eq("chat_id", chat.id)
        .order("created_at", { ascending: true });

      if (error) throw error;
      setMessages(data || []);

      // Removed logic to mark messages as read
    } catch (error: unknown) {
      console.error(
        "Error fetching messages:",
        error instanceof Error ? error.message : JSON.stringify(error)
      );
    } finally {
      setIsLoading(false);
    }
  };

  const subscribeToMessages = () => {
    const channel = supabase
      .channel(`chat-${chat.id}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
          filter: `chat_id=eq.${chat.id}`,
        },
        async (payload) => {
          // Fetch the complete message with profile data
          const { data, error } = await supabase
            .from("messages")
            .select(
              `
              *,
              profiles (
                full_name
              )
            `
            )
            .eq("id", payload.new.id)
            .single();

          if (!error && data) {
            setMessages((prev) => [...prev, data]);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreviewUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || isSending) return;

    setIsSending(true);
    try {
      let imageUrl = "";
      if (selectedImage) {
        imageUrl = await uploadChatImage(
          selectedImage,
          currentUser.id,
          supabase
        );
      }

      const { data, error } = await supabase
        .from("messages")
        .insert({
          chat_id: chat.id,
          sender_id: currentUser.id,
          content: newMessage.trim(),
          image_url: imageUrl,
        })
        .select()
        .single(); // Select the inserted data

      if (error) throw error;

      // Optimistically add the new message to the state
      if (data) {
        setMessages((prev) => [
          ...prev,
          { ...data, profiles: { full_name: currentUser.full_name || "You" } }, // Add current user's full_name
        ]);
      }

      setNewMessage("");
      setSelectedImage(null);
      setImagePreviewUrl(null);
    } catch (error: unknown) {
      console.error(
        "Error sending message:",
        error instanceof Error ? error.message : JSON.stringify(error)
      );
    } finally {
      setIsSending(false);
    }
  };

  const scrollToBottom = () => {
    if (scrollAreaRef.current) {
      const scrollContainer = scrollAreaRef.current.querySelector(
        "[data-radix-scroll-area-viewport]"
      );
      if (scrollContainer) {
        scrollContainer.scrollTop = scrollContainer.scrollHeight;
      }
    }
  };

  if (isLoading) {
    return (
      <Card className="h-[600px]">
        <CardContent className="flex items-center justify-center h-full">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-2 text-gray-600">Loading messages...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="h-[600px] flex flex-col">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg">Chat about: {post.title}</CardTitle>
        <p className="text-sm text-gray-600">Chatting with {otherUserName}</p>
      </CardHeader>

      <CardContent className="flex-1 flex flex-col p-0">
        {/* Messages */}
        <ScrollArea ref={scrollAreaRef} className="flex-1 px-6">
          <div className="space-y-4 py-4">
            {messages.length === 0 ? (
              <div className="text-center text-gray-500 py-8">
                <p>No messages yet. Start the conversation!</p>
              </div>
            ) : (
              messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${
                    message.sender_id === currentUser.id
                      ? "justify-end"
                      : "justify-start"
                  }`}
                >
                  <div
                    className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                      message.sender_id === currentUser.id
                        ? "bg-blue-600 text-white"
                        : "bg-gray-100 text-gray-900"
                    }`}
                  >
                    {message.image_url && (
                      <img
                        src={message.image_url}
                        alt="Chat attachment"
                        className="rounded-md mb-2 max-w-full h-auto"
                        style={{ maxHeight: "200px" }} // Limit image height
                      />
                    )}
                    {message.content && (
                      <p className="text-sm break-words">{message.content}</p>
                    )}
                    <p
                      className={`text-xs mt-1 ${
                        message.sender_id === currentUser.id
                          ? "text-blue-100"
                          : "text-gray-500"
                      }`}
                    >
                      {format(new Date(message.created_at), "MMM dd, HH:mm")}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </ScrollArea>

        {/* Message Input */}
        <div className="border-t border-gray-200 p-4">
          {imagePreviewUrl && (
            <div className="relative mb-4 p-2 border rounded-lg bg-gray-50 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <img
                  src={imagePreviewUrl}
                  alt="Preview"
                  className="h-16 w-16 object-cover rounded-md"
                />
                <span className="text-sm text-gray-700">
                  {selectedImage?.name}
                </span>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => {
                  setSelectedImage(null);
                  setImagePreviewUrl(null);
                  if (fileInputRef.current) fileInputRef.current.value = "";
                }}
                className="text-gray-500 hover:text-gray-700"
              >
                <X className="h-4 w-4" />
                <span className="sr-only">Remove image</span>
              </Button>
            </div>
          )}
          <form onSubmit={sendMessage} className="flex items-center gap-2">
            <input
              type="file"
              ref={fileInputRef}
              accept="image/*"
              style={{ display: "none" }}
              onChange={handleImageSelect}
              disabled={isSending}
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => fileInputRef.current?.click()}
              disabled={isSending}
              className="text-gray-500 hover:text-blue-600"
            >
              <Paperclip className="h-4 w-4" />
              <span className="sr-only">Attach image</span>
            </Button>
            <Input
              placeholder="Type your message..."
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              disabled={isSending}
              className="flex-1"
            />
            <Button
              type="submit"
              disabled={isSending || (!newMessage.trim() && !selectedImage)}
            >
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </div>
      </CardContent>
    </Card>
  );
}

// Helper to upload image to Supabase Storage
async function uploadChatImage(
  file: File,
  userId: string,
  supabase: any
): Promise<string> {
  const fileExtension = file.name.split(".").pop();
  const filePath = `chat_images/${userId}/${Date.now()}.${fileExtension}`;

  const { data: _data, error } = await supabase.storage // Renamed `data` to `_data`
    .from("chat-images")
    .upload(filePath, file, {
      cacheControl: "3600",
      upsert: false,
    });

  if (error) throw error;

  const { data: publicUrlData } = supabase.storage
    .from("chat-images")
    .getPublicUrl(filePath);
  return publicUrlData.publicUrl;
}
