import { useState, useEffect, useRef } from "react";
import { Sidebar } from "@/components/Sidebar";
import { GrokLogo, GrokIcon } from "@/components/GrokLogo";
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

  const handleSendMessage = async (userMessage: string, mode: string) => {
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

    // Create empty assistant message that will be updated with typing effect
    const assistantId = (Date.now() + 1).toString();
    const emptyAssistantMsg: Message = {
      id: assistantId,
      role: "assistant",
      content: "",
    };
    setMessages((prev) => [...prev, emptyAssistantMsg]);
    setIsLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: userMessage,
          mode,
        }),
      });

      let errorMessage = "Sorry, I encountered an error. Please try again.";

      if (!response.ok) {
        try {
          const errorData = await response.json();
          errorMessage = errorData.error || errorMessage;
        } catch {
          errorMessage = `Server error (${response.status}). Please try again.`;
        }
        throw new Error(errorMessage);
      }

      const data: ChatResponse = await response.json();

      // Typing effect: add text character by character
      const fullResponse = data.response;
      let currentText = "";

      for (let i = 0; i < fullResponse.length; i++) {
        currentText += fullResponse[i];

        // Update message with current text
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === assistantId
              ? { ...msg, content: currentText }
              : msg
          )
        );

        // Small delay for typing effect
        await new Promise((resolve) => setTimeout(resolve, 15));
      }
    } catch (error) {
      console.error("Error sending message:", error);

      // Extract error message
      const errorContent = error instanceof Error ? error.message : "Sorry, I encountered an error. Please try again.";
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === assistantId
            ? { ...msg, content: errorContent }
            : msg
        )
      );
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
        <div className="flex items-center justify-end px-4 md:px-8 py-4">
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
              {/* Logo and Title - Centered */}
              <div className="flex-1 flex items-center justify-center">
                <GrokLogo size="large" />
              </div>

              {/* Footer */}
              <div className="text-center text-xs md:text-sm text-[#666]">
                By messaging VanIA, you agree to our{" "}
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
            <div className="px-4 md:px-8 py-6 md:py-8 space-y-4 max-w-4xl mx-auto w-full">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex gap-3 ${
                    msg.role === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  {/* VanIA Logo - Only for assistant */}
                  {msg.role === "assistant" && (
                    <div className="flex-shrink-0 w-6 h-6 mt-1">
                      <GrokIcon className="w-6 h-6 text-[#666]" />
                    </div>
                  )}

                  <div
                    className={`max-w-2xl px-4 py-3 rounded-3xl ${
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
                <div className="flex gap-3 justify-start">
                  <div className="flex-shrink-0 w-6 h-6 mt-1">
                    <GrokIcon className="w-6 h-6 text-[#666]" />
                  </div>
                  <div className="bg-[#0a0a0a] text-[#888] px-4 py-3 rounded-3xl">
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

        {/* Chat Input - Always at bottom */}
        <div className="flex flex-col items-center gap-2 px-4 md:px-8 py-3 border-t border-[#1a1a1a] bg-black">
          <ChatInput
            ref={chatInputRef}
            onSendMessage={handleSendMessage}
            isLoading={isLoading}
          />

          {/* Action Buttons - Only show on welcome screen */}
          {showWelcome && messages.length === 0 && <ActionButtons />}
        </div>
      </div>
    </div>
  );
}
