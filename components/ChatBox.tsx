"use client";

import React, { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Send } from "lucide-react";
import { format } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";

interface Message {
  id: string;
  sender_id: string;
  content: string;
  created_at: string;
  image_url?: string | null;
  profiles: {
    full_name: string;
  };
}

interface ChatBoxProps {
  messages: Message[];
  currentUserId: string;
  onSendMessage: (message: string) => Promise<void>;
  isLoading?: boolean;
  isSending?: boolean;
}

export function ChatBox({
  messages,
  currentUserId,
  onSendMessage,
  isLoading = false,
  isSending = false,
}: ChatBoxProps) {
  const [newMessage, setNewMessage] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [lastMessageId, setLastMessageId] = useState<string | null>(null);

  // Enhanced auto-scroll whenever messages change
  useEffect(() => {
    if (messages.length > 0) {
      const lastMessage = messages[messages.length - 1];
      // Only auto-scroll if new message arrives
      if (lastMessage.id !== lastMessageId) {
        scrollToBottom();
        setLastMessageId(lastMessage.id);
      }
    }
  }, [messages]);
  
  // Additional scroll handler to detect when user manually scrolls
  const [isUserScrolling, setIsUserScrolling] = useState(false);
  const [isNearBottom, setIsNearBottom] = useState(true);
  
  useEffect(() => {
    const container = chatContainerRef.current;
    if (!container) return;
    
    const handleScroll = () => {
      const { scrollTop, scrollHeight, clientHeight } = container;
      // Check if user is near bottom (within 100px)
      const bottom = scrollHeight - scrollTop - clientHeight < 100;
      setIsNearBottom(bottom);
      
      // If user scrolls up, mark as user scrolling
      if (!bottom) {
        setIsUserScrolling(true);
      } else {
        setIsUserScrolling(false);
      }
    };
    
    container.addEventListener('scroll', handleScroll);
    return () => container.removeEventListener('scroll', handleScroll);
  }, []);
  
  // Auto-scroll only if user is near bottom or if it's the current user's message
  useEffect(() => {
    if (messages.length > 0) {
      const lastMessage = messages[messages.length - 1];
      const isCurrentUserMessage = lastMessage.sender_id === currentUserId;
      
      if ((isNearBottom || isCurrentUserMessage) && lastMessage.id !== lastMessageId) {
        scrollToBottom();
        setLastMessageId(lastMessage.id);
      }
    }
  }, [messages, isNearBottom, currentUserId]);

  // Focus input when component mounts
  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, []);

  const scrollToBottom = () => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  };
  
  // Function to handle manual scroll to bottom when user clicks the indicator
  const handleScrollToBottomClick = () => {
    scrollToBottom();
    setIsUserScrolling(false);
    setIsNearBottom(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || isSending) return;
    
    try {
      await onSendMessage(newMessage.trim());
      setNewMessage("");
      // Focus back on input after sending
      if (inputRef.current) {
        inputRef.current.focus();
      }
    } catch (error) {
      console.error("Failed to send message:", error);
    }
  };
  
  // Handle Enter key press
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (newMessage.trim() && !isSending) {
        handleSubmit(e as unknown as React.FormEvent);
      }
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-gray-600">Loading messages...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full relative">
      {/* Messages container with flex-1 to take available space */}
      <div 
        ref={chatContainerRef}
        className="flex-1 overflow-y-auto px-4 py-4"
      >
        
        {/* New messages indicator - shows when user has scrolled up and new messages arrive */}
        {isUserScrolling && !isNearBottom && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="absolute bottom-20 left-1/2 transform -translate-x-1/2 z-10"
          >
            <button
              onClick={handleScrollToBottomClick}
              className="bg-green-500 text-white px-4 py-2 rounded-full shadow-lg flex items-center gap-2 text-sm"
            >
              <span>New messages</span>
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 19V5"/>
                <path d="m5 12 7 7 7-7"/>
              </svg>
            </button>
          </motion.div>
        )}
        <div className="flex flex-col space-y-3">
          {messages.length === 0 ? (
            <div className="text-center text-gray-500 py-8">
              <p>No messages yet. Start the conversation!</p>
            </div>
          ) : (
            <AnimatePresence initial={false}>
              {messages.map((message) => {
                const isCurrentUser = message.sender_id === currentUserId;
                return (
                  <motion.div
                    key={message.id}
                    initial={{ opacity: 0, scale: 0.8, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                    className={`flex ${isCurrentUser ? "justify-end" : "justify-start"} w-full`}
                  >
                    {/* Message bubble with WhatsApp-like styling */}
                    <motion.div
                      layout
                      className={`max-w-[75%] px-4 py-2 ${isCurrentUser
                        ? "bg-green-500 text-white rounded-tl-lg rounded-tr-lg rounded-bl-lg"
                        : "bg-white text-gray-900 dark:bg-gray-800 dark:text-gray-100 rounded-tr-lg rounded-tl-lg rounded-br-lg"
                        } shadow-sm`}
                    >
                      {/* Sender name for group chats (optional) */}
                      {!isCurrentUser && (
                        <p className="text-xs font-medium text-blue-600 dark:text-blue-400 mb-1">
                          {message.profiles.full_name}
                        </p>
                      )}
                      
                      {/* Image attachment */}
                      {message.image_url && (
                        <motion.img
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          src={message.image_url}
                          alt="Chat attachment"
                          className="rounded-md mb-2 max-w-full h-auto"
                          style={{ maxHeight: "200px" }}
                        />
                      )}
                      
                      {/* Message content */}
                      {message.content && (
                        <p className="text-sm break-words whitespace-pre-wrap">{message.content}</p>
                      )}
                      
                      {/* Timestamp */}
                      <p
                        className={`text-xs mt-1 ${isCurrentUser
                          ? "text-green-100 text-right"
                          : "text-gray-500 dark:text-gray-400 text-right"
                          }`}
                      >
                        {format(new Date(message.created_at), "HH:mm")}
                      </p>
                    </motion.div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          )}
          {/* Empty div for scrolling to bottom */}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Fixed input area at bottom - WhatsApp style */}
      <motion.div 
        className="border-t border-gray-200 p-3 dark:border-gray-700 bg-white dark:bg-gray-900 shadow-md"
        initial={{ y: 10, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2 }}
      >
        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          <Input
            ref={inputRef}
            placeholder="Type a message..."
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={isSending}
            className="flex-1 rounded-full py-2 px-4 dark:bg-gray-800 dark:border-gray-700 dark:text-white focus-visible:ring-green-500"
          />
          <Button
            type="submit"
            disabled={isSending || !newMessage.trim()}
            className={`rounded-full w-10 h-10 flex items-center justify-center ${newMessage.trim() ? 'bg-green-500 hover:bg-green-600' : 'bg-gray-300'} dark:text-white transition-colors duration-200`}
          >
            <Send className="h-5 w-5" />
          </Button>
        </form>
      </motion.div>
    </div>
  );
}