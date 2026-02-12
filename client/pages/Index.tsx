import { useState, useEffect, useRef } from "react";
import { Sidebar } from "@/components/Sidebar";
import { GrokLogo } from "@/components/GrokLogo";
import { ChatInput } from "@/components/ChatInput";
import { ActionButtons } from "@/components/ActionButtons";
import { Lock } from "lucide-react";
import { ChatResponse } from "@shared/api";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
}

export default function Index() {
  const [isPrivate, setIsPrivate] = useState(true);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showWelcome, setShowWelcome] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatInputRef = useRef<HTMLInputElement>(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Keyboard shortcut for Ctrl+K to focus input
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        chatInputRef.current?.focus();
      }
      if (e.key === "Escape") {
        // Handle escape if needed
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const handleSendMessage = async (userMessage: string) => {
    if (!userMessage.trim()) return;

    // Hide welcome screen once user sends first message
    if (showWelcome) {
      setShowWelcome(false);
    }

    // Add user message
    const userMsg: Message = {
      id: Date.now().toString(),
      role: "user",
      content: userMessage,
    };
    setMessages((prev) => [...prev, userMsg]);
    setIsLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: userMessage,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to get response");
      }

      const data: ChatResponse = await response.json();

      // Add assistant message
      const assistantMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: data.response,
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (error) {
      console.error("Error sending message:", error);
      // Add error message
      const errorMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: "Sorry, I encountered an error. Please try again.",
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex h-screen bg-black text-white overflow-hidden">
      {/* Sidebar */}
      <Sidebar />

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-end px-4 md:px-8 py-4 border-b border-[#1a1a1a]">
          <button
            onClick={() => setIsPrivate(!isPrivate)}
            className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
              isPrivate
                ? "text-white bg-[#1a1a1a] border border-[#333] hover:border-[#444]"
                : "text-white bg-[#1a1a1a] border border-[#333] hover:border-[#444]"
            }`}
          >
            <Lock size={16} />
            {isPrivate ? "Privé" : "Public"}
          </button>
        </div>

        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto flex flex-col">
          {showWelcome && messages.length === 0 ? (
            // Welcome Screen
            <div className="flex-1 flex flex-col items-center justify-center px-4 md:px-8 py-6 md:py-8 relative">
              {/* Logo and Title */}
              <div className="mb-8 md:mb-12">
                <GrokLogo size="large" />
              </div>

              {/* Chat Input - Absolute positioned center */}
              <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                <ChatInput
                  ref={chatInputRef}
                  onSendMessage={handleSendMessage}
                  isLoading={isLoading}
                />
              </div>

              {/* Action Buttons - Absolute positioned bottom */}
              <div className="absolute bottom-24 md:bottom-32 left-0 right-0 flex justify-center">
                <ActionButtons />
              </div>

              {/* Footer */}
              <div className="absolute bottom-4 md:bottom-6 left-0 right-0 text-center text-xs md:text-sm text-[#666]">
                By messaging Grok, you agree to our{" "}
                <a href="#" className="text-white hover:underline">
                  Terms
                </a>{" "}
                and{" "}
                <a href="#" className="text-white hover:underline">
                  Privacy Policy
                </a>
                .
              </div>
            </div>
          ) : (
            // Chat View
            <div className="flex-1 overflow-y-auto px-4 md:px-8 py-6 md:py-8 space-y-4 max-w-4xl mx-auto w-full">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${
                    msg.role === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  <div
                    className={`max-w-2xl px-4 py-3 rounded-2xl ${
                      msg.role === "user"
                        ? "bg-[#1a1a1a] text-white border border-[#333]"
                        : "bg-[#0a0a0a] text-[#e0e0e0]"
                    }`}
                  >
                    <p className="text-sm md:text-base leading-relaxed">
                      {msg.content}
                    </p>
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-[#0a0a0a] text-[#888] px-4 py-3 rounded-2xl">
                    <div className="flex gap-2">
                      <div className="w-2 h-2 bg-[#666] rounded-full animate-bounce" />
                      <div
                        className="w-2 h-2 bg-[#666] rounded-full animate-bounce"
                        style={{ animationDelay: "0.1s" }}
                      />
                      <div
                        className="w-2 h-2 bg-[#666] rounded-full animate-bounce"
                        style={{ animationDelay: "0.2s" }}
                      />
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Chat Input Footer */}
        <div className="border-t border-[#1a1a1a] px-4 md:px-8 py-4 md:py-6 flex justify-center">
          <ChatInput
            ref={chatInputRef}
            onSendMessage={handleSendMessage}
            isLoading={isLoading}
          />
        </div>
      </div>
    </div>
  );
}
