import { useState, useRef, forwardRef } from "react";
import { ChevronDown, Sparkles, Paperclip, Mic, Send } from "lucide-react";

interface ChatInputProps {
  onSendMessage?: (message: string, mode: string) => void;
  isLoading?: boolean;
  onModeChange?: (mode: string) => void;
}

export const ChatInput = forwardRef<HTMLInputElement, ChatInputProps>(
  ({ onSendMessage, isLoading = false, onModeChange }, ref) => {
    const [message, setMessage] = useState("");
    const [mode, setMode] = useState("Auto");
    const [showModeDropdown, setShowModeDropdown] = useState(false);
    const textInputRef = useRef<HTMLInputElement>(null);

    const modes = ["Auto", "VanIA Pro", "VanIA Basic"];

    const handleSendMessage = () => {
      if (message.trim()) {
        onSendMessage?.(message, mode);
        setMessage("");
      }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        handleSendMessage();
      }
    };

    return (
      <div className="bg-[#0a0a0a] border border-[#222] rounded-full px-3 py-2 md:px-4 md:py-2.5 flex items-center gap-1.5 md:gap-2 w-full max-w-3xl">
        {/* Attachment Button */}
        <button className="p-1.5 text-[#666] hover:text-white transition-all duration-150 flex-shrink-0 hover:scale-110 active:scale-95 rounded-lg hover:bg-[#1a1a1a]">
          <Paperclip size={16} />
        </button>

        {/* Input */}
        <input
          ref={ref || textInputRef}
          type="text"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Que voulez-vous savoir ?"
          className="flex-1 bg-transparent border-none outline-none text-white placeholder-[#666] text-xs md:text-sm"
          disabled={isLoading}
        />

        {/* Mode Selector */}
        <div className="relative">
          <button
            onClick={() => setShowModeDropdown(!showModeDropdown)}
            className="flex items-center gap-1 px-2 py-1 text-xs text-[#999] hover:text-white transition-all duration-150 rounded-full hover:bg-[#222] flex-shrink-0 active:scale-95"
          >
            <Sparkles size={14} />
            {mode}
            <ChevronDown size={12} />
          </button>

          {showModeDropdown && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setShowModeDropdown(false)}
              />
              <div className="absolute bottom-full right-0 mb-2 bg-[#1a1a1a] border border-[#333] rounded-3xl shadow-2xl z-50 w-48 overflow-hidden animate-modal-slide-up">
                {modes.map((m) => (
                  <button
                    key={m}
                    onClick={() => {
                      if (mode !== m) {
                        setMode(m);
                        onModeChange?.(m);
                      }
                      setShowModeDropdown(false);
                    }}
                    className={`w-full px-4 py-2 text-left text-xs transition-all duration-150 ${
                      mode === m ? "text-white bg-[#252525]" : "text-[#888] hover:text-white hover:bg-[#1a1a1a]"
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Voice Button */}
        <button className="p-1.5 text-[#666] hover:text-white transition-all duration-150 flex-shrink-0 hover:scale-110 active:scale-95 rounded-lg hover:bg-[#1a1a1a]">
          <Mic size={16} />
        </button>

        {/* Send Button */}
        <button
          onClick={handleSendMessage}
          disabled={isLoading || !message.trim()}
          className="p-1.5 text-[#666] hover:text-white disabled:text-[#444] disabled:cursor-not-allowed transition-all duration-150 flex-shrink-0 hover:scale-110 active:scale-95 rounded-lg hover:bg-[#1a1a1a] disabled:hover:bg-transparent disabled:hover:scale-100"
        >
          <Send size={16} />
        </button>
      </div>
    );
  }
);

ChatInput.displayName = "ChatInput";
