import { Copy, Check } from "lucide-react";
import { useState } from "react";

interface MessageContentProps {
  content: string;
  isAssistant?: boolean;
  isTyping?: boolean;
  onCopy?: () => void;
}

export function MessageContent({ content, isAssistant, isTyping, onCopy }: MessageContentProps) {
  const [copiedBlockId, setCopiedBlockId] = useState<string | null>(null);

  // Parse content to find code blocks
  const parseContent = (text: string) => {
    const parts: Array<{
      type: "text" | "code";
      content: string;
      language?: string;
    }> = [];

    const codeBlockRegex = /```(\w+)?\n([\s\S]*?)```/g;
    let lastIndex = 0;
    let match;

    while ((match = codeBlockRegex.exec(text)) !== null) {
      // Add text before code block
      if (match.index > lastIndex) {
        parts.push({
          type: "text",
          content: text.slice(lastIndex, match.index),
        });
      }

      // Add code block
      parts.push({
        type: "code",
        language: match[1] || "plaintext",
        content: match[2].trim(),
      });

      lastIndex = codeBlockRegex.lastIndex;
    }

    // Add remaining text
    if (lastIndex < text.length) {
      parts.push({
        type: "text",
        content: text.slice(lastIndex),
      });
    }

    return parts.length > 0 ? parts : [{ type: "text", content: text }];
  };

  const handleCopy = (code: string, blockId: string) => {
    navigator.clipboard.writeText(code);
    setCopiedBlockId(blockId);
    onCopy?.();
    setTimeout(() => setCopiedBlockId(null), 2000);
  };

  const parts = parseContent(content);

  return (
    <div className="space-y-3">
      {parts.map((part, idx) => {
        const isLastPart = idx === parts.length - 1;

        if (part.type === "text") {
          return (
            <p key={idx} className="text-sm md:text-base leading-relaxed whitespace-pre-wrap">
              {part.content}
              {isTyping && isLastPart && <span className="typing-cursor" />}
            </p>
          );
        } else {
          const blockId = `code-${idx}`;
          return (
            <div
              key={idx}
              className={`relative bg-[#1a1a1a] border border-[#333] rounded-lg p-4 ${
                isAssistant ? "ml-0" : ""
              }`}
            >
              {/* Language badge */}
              <div className="absolute top-2 right-2 px-2 py-1 bg-[#333] text-[#999] text-xs rounded font-mono">
                {part.language}
              </div>

              {/* Code content */}
              <pre className="overflow-x-auto pr-12 mb-0">
                <code className="text-xs md:text-sm text-[#e0e0e0] font-mono leading-relaxed">
                  {part.content}
                  {isTyping && isLastPart && <span className="typing-cursor" />}
                </code>
              </pre>

              {/* Copy button */}
              <button
                onClick={() => handleCopy(part.content, blockId)}
                className="absolute top-2 left-2 p-2 bg-[#333] hover:bg-[#444] text-[#999] hover:text-white rounded transition-colors"
                title="Copy code"
              >
                {copiedBlockId === blockId ? (
                  <Check size={16} className="text-green-500" />
                ) : (
                  <Copy size={16} />
                )}
              </button>
            </div>
          );
        }
      })}
    </div>
  );
}
