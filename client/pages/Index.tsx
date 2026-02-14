import { useState, useEffect, useRef } from "react";
import { Sidebar } from "@/components/Sidebar";
import { GrokLogo, GrokIcon } from "@/components/GrokLogo";
import { ChatInput } from "@/components/ChatInput";
import { ActionButtons } from "@/components/ActionButtons";
import { MessageContent } from "@/components/MessageContent";
import { CopyNotification } from "@/components/CopyNotification";
import { Lock } from "lucide-react";
import { ChatResponse } from "@shared/api";
import { Message, saveConversation, getConversationTitle, Conversation } from "@/lib/utils";
import { auth } from "@/lib/firebase";
import { signInAnonymously } from "firebase/auth";

export default function Index() {
  const [isPrivate, setIsPrivate] = useState(true);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showWelcome, setShowWelcome] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [lastMessageTime, setLastMessageTime] = useState(0);
  const [currentConversationId, setCurrentConversationId] = useState<string | null>(null);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [showCopyNotification, setShowCopyNotification] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatInputRef = useRef<HTMLInputElement>(null);

  // Initialize Firebase Authentication
  useEffect(() => {
    const initAuth = async () => {
      try {
        if (!auth.currentUser) {
          await signInAnonymously(auth);
        }
        setIsAuthReady(true);
      } catch (error) {
        console.error("Authentication error:", error);
        setErrorMessage("Failed to initialize authentication. Please refresh.");
      }
    };

    initAuth();
  }, []);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Save conversation to Firestore
  useEffect(() => {
    if (currentConversationId && messages.length > 0 && isAuthReady) {
      const conversation: Conversation = {
        id: currentConversationId,
        title: getConversationTitle(messages),
        messages,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      saveConversation(conversation);
    }
  }, [messages, currentConversationId, isAuthReady]);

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

  const startNewConversation = () => {
    const newId = Date.now().toString();
    setCurrentConversationId(newId);
    setMessages([]);
    setShowWelcome(true);
    setErrorMessage(null);
  };

  const loadConversation = (conversation: Conversation) => {
    setCurrentConversationId(conversation.id);
    setMessages(conversation.messages);
    setShowWelcome(false);
    setErrorMessage(null);
  };

  const handleSendMessage = async (userMessage: string, mode: string) => {
    if (!userMessage.trim()) return;

    // Rate limiting: prevent spam (1 message per 2 seconds)
    const now = Date.now();
    if (now - lastMessageTime < 2000) {
      setErrorMessage("Please wait a moment before sending another message.");
      return;
    }
    setLastMessageTime(now);

    // Create new conversation if needed
    let conversationId = currentConversationId;
    if (!conversationId) {
      conversationId = Date.now().toString();
      setCurrentConversationId(conversationId);
    }

    // Hide welcome screen once user sends first message
    if (showWelcome) {
      setShowWelcome(false);
    }

    setErrorMessage(null);

    // Add user message
    const userMsg: Message = {
      id: Date.now().toString(),
      role: "user",
      content: userMessage,
    };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);

    // Save conversation immediately with user's first message
    const title = userMessage.substring(0, 50).trim() + (userMessage.length > 50 ? "..." : "");
    const conversation: Conversation = {
      id: conversationId,
      title,
      messages: newMessages,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    await saveConversation(conversation);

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

      let errorMsg = "Service temporarily unavailable. Please try again.";

      if (!response.ok) {
        try {
          const errorData = await response.json();
          let rawError = errorData.error || errorMsg;
          // Hide technical details and OpenRouter references
          if (rawError.includes("rate-limited") || rawError.includes("429")) {
            errorMsg = "The AI service is currently busy. Please wait 10-15 seconds and try again.";
          } else if (rawError.includes("temporarily") || rawError.includes("500")) {
            errorMsg = "The service is temporarily unavailable. Please try again in a moment.";
          } else if (rawError.includes("authentication") || rawError.includes("401")) {
            errorMsg = "Service configuration error. Please try again later.";
          } else {
            errorMsg = "Unable to connect to the service. Please try again.";
          }
        } catch {
          errorMsg = "Connection error. Please try again.";
        }
        throw new Error(errorMsg);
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

      // Remove the empty assistant message on error
      setMessages((prev) => prev.filter((msg) => msg.id !== assistantId));

      // Show error in modal instead
      const errorContent = error instanceof Error ? error.message : "Something went wrong. Please try again.";
      setErrorMessage(errorContent);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isAuthReady) {
    return (
      <div className="flex items-center justify-center h-screen bg-black">
        <div className="text-center">
          <GrokLogo size="large" />
          <p className="text-[#666] mt-4">Initializing...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-black text-white overflow-hidden">
      {/* Sidebar */}
      <Sidebar
        onLoadConversation={loadConversation}
        onNewChat={startNewConversation}
        currentConversationId={currentConversationId}
      />

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-end px-4 md:px-8 py-3 flex-shrink-0">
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
        <div className="flex-1 overflow-y-auto flex flex-col justify-center">
          {showWelcome && messages.length === 0 ? (
            // Welcome Screen
            <div className="flex-1 flex flex-col items-center justify-between px-4 md:px-8 py-8 md:py-12">
              {/* Top spacing */}
              <div className="flex-1" />

              {/* Center content */}
              <div className="flex flex-col items-center gap-8 w-full">
                {/* Logo - Centered */}
                <GrokLogo size="large" />

                {/* Chat Input on Welcome Screen */}
                <div className="flex flex-col items-center gap-4 w-full max-w-2xl">
                  <ChatInput
                    ref={chatInputRef}
                    onSendMessage={handleSendMessage}
                    isLoading={isLoading}
                    onModeChange={startNewConversation}
                  />

                  {/* Action Buttons */}
                  <ActionButtons />
                </div>
              </div>

              {/* Bottom spacing and footer */}
              <div className="flex-1 flex flex-col items-center justify-end">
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
                    <div className="flex-shrink-0 w-6 h-6 mt-1 border border-white rounded-full">
                      <GrokIcon className="w-6 h-6 text-[#666]" />
                    </div>
                  )}

                  <div
                    className={`max-w-2xl px-4 py-3 rounded-3xl ${
                      msg.role === "user"
                        ? "bg-[#1a1a1a] text-white border border-[#333]"
                        : "bg-[#0a0a0a] text-[#e0e0e0] border border-[#333]"
                    }`}
                  >
                    <MessageContent
                      content={msg.content}
                      isAssistant={msg.role === "assistant"}
                      isTyping={isLoading && msg.role === "assistant" && msg.id === messages[messages.length - 1]?.id}
                      onCopy={() => setShowCopyNotification(true)}
                    />
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Chat Input - Only at bottom during chat */}
        {!showWelcome || messages.length > 0 ? (
          <div className="flex flex-col items-center gap-2 px-4 md:px-8 py-3 border-t border-[#1a1a1a] bg-black">
            <ChatInput
              ref={chatInputRef}
              onSendMessage={handleSendMessage}
              isLoading={isLoading}
              onModeChange={startNewConversation}
            />
          </div>
        ) : null}
      </div>

      {/* Copy Notification */}
      <CopyNotification
        isVisible={showCopyNotification}
        onHide={() => setShowCopyNotification(false)}
      />

      {/* Error Modal */}
      {errorMessage && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 animate-backdrop-fade-in">
          <div className="bg-[#1a1a1a] border border-[#333] rounded-2xl p-6 max-w-sm w-full animate-modal-slide-up shadow-2xl">
            <h3 className="text-white font-semibold mb-3">Oops!</h3>
            <p className="text-[#e0e0e0] text-sm mb-6">{errorMessage}</p>
            <button
              onClick={() => setErrorMessage(null)}
              className="w-full bg-[#333] hover:bg-[#444] text-white py-2 rounded-lg transition-all duration-200 hover:shadow-lg text-sm font-medium active:scale-95"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
