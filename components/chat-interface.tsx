"use client";

import type React from "react";

import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useEffect, useState, useRef } from "react";
import { Paperclip, X } from "lucide-react";
import { ChatBox } from "@/components/ChatBox";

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
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null); // Ref for hidden file input
  const supabase = createClient();

  // Get the other user's name
  const _otherUser =
    chat.user1_id === currentUser.id ? chat.user2_id : chat.user1_id;

  const otherUserName = otherProfile.full_name; // Use the fetched otherProfile.full_name

  useEffect(() => {
    fetchMessages();
    
    // Set up real-time subscription and store the cleanup function
    const cleanupSubscription = subscribeToMessages();
    
    // Return cleanup function to properly unsubscribe when component unmounts or chat.id changes
    return () => {
      cleanupSubscription();
    };
  }, [chat.id]);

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
    console.log(`Subscribing to chat-${chat.id}`);
    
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
          console.log("Received new message:", payload);
          
          const newMessageData = payload.new as Message;
          
          // Fetch the sender's profile if needed
          let senderFullName = "";
          
          if (newMessageData.sender_id === currentUser.id) {
            senderFullName = currentUser.full_name || "You";
          } else {
            senderFullName = otherProfile.full_name;
          }
          
          // Add profiles object to the new message data
          const messageWithProfile: Message = {
            ...newMessageData,
            profiles: { full_name: senderFullName },
          };
          
          console.log("Adding new message to state:", messageWithProfile);
          
          // Use a callback to ensure we're working with the latest state
          setMessages((prevMessages) => {
            // Check if message already exists to prevent duplicates
            const messageExists = prevMessages.some(msg => msg.id === newMessageData.id);
            if (messageExists) {
              console.log("Message already exists, not adding duplicate");
              return prevMessages;
            }
            return [...prevMessages, messageWithProfile];
          });
        }
      )
      .subscribe((status) => {
        console.log(`Subscription status for chat-${chat.id}:`, status);
      });

    return () => {
      console.log(`Unsubscribing from chat-${chat.id}`);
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



  // Handle sending a message
  const handleSendMessage = async (content: string) => {
    if (!content.trim() || isSending) return;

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

      // Create the message object
      const newMessage = {
        chat_id: chat.id,
        sender_id: currentUser.id,
        content: content.trim(),
        image_url: imageUrl,
      };

      console.log("Sending new message:", newMessage);

      const { data, error } = await supabase
        .from("messages")
        .insert(newMessage)
        .select()
        .single();

      if (error) {
        console.error("Error inserting message:", error);
        throw error;
      }

      console.log("Message sent successfully:", data);

      // Manually add the message to the UI for immediate feedback
      // This ensures the message appears even if the real-time subscription fails
      if (data) {
        const messageWithProfile: Message = {
          ...data,
          profiles: { full_name: currentUser.full_name || "You" },
        };
        
        setMessages((prev) => [...prev, messageWithProfile]);
      }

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

  return (
    <Card className="h-[600px] flex flex-col dark:bg-card dark:text-foreground dark:border-border">
      <CardHeader className="pb-3 border-b dark:border-border">
        <CardTitle className="text-lg">Chat about: {post.title}</CardTitle>
        <p className="text-sm text-gray-600 dark:text-muted-foreground">
          Chatting with {otherUserName}
        </p>
      </CardHeader>

      <CardContent className="flex-1 flex flex-col p-0 overflow-hidden">
        {/* Image preview */}
        {imagePreviewUrl && (
          <div className="p-4 border-b border-gray-200 flex-shrink-0 dark:border-border">
            <div className="relative p-2 border rounded-lg bg-gray-50 flex items-center justify-between dark:bg-muted dark:border-border">
              <div className="flex items-center gap-2">
                <img
                  src={imagePreviewUrl}
                  alt="Preview"
                  className="h-16 w-16 object-cover rounded-md"
                />
                <span className="text-sm text-gray-700 dark:text-foreground">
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
                className="text-gray-500 hover:text-gray-700 dark:text-muted-foreground dark:hover:text-foreground"
              >
                <X className="h-4 w-4" />
                <span className="sr-only">Remove image</span>
              </Button>
            </div>
          </div>
        )}
        
        {/* ChatBox component */}
        <div className="flex-1 flex flex-col overflow-hidden">
          <ChatBox
            messages={messages}
            currentUserId={currentUser.id}
            onSendMessage={handleSendMessage}
            isLoading={isLoading}
            isSending={isSending}
          />
        </div>
        
        {/* Hidden file input */}
        <input
          type="file"
          ref={fileInputRef}
          accept="image/*"
          style={{ display: "none" }}
          onChange={handleImageSelect}
          disabled={isSending}
        />
        
        {/* Attach button */}
        <div className="absolute bottom-4 left-4 z-10">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => fileInputRef.current?.click()}
            disabled={isSending}
            className="bg-white text-gray-500 hover:text-blue-600 dark:bg-gray-800 dark:text-muted-foreground dark:hover:text-primary rounded-full shadow-md"
          >
            <Paperclip className="h-4 w-4" />
            <span className="sr-only">Attach image</span>
          </Button>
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
