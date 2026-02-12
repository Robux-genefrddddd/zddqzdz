import { RequestHandler } from "express";
import { ChatRequest, ChatResponse } from "@shared/api";

export const handleChat: RequestHandler = async (req, res) => {
  try {
    const { message, mode = "Auto" } = req.body as ChatRequest;

    if (!message) {
      res.status(400).json({ error: "Message is required" });
      return;
    }

    const apiKey = process.env.OPENROUTER_API_KEY;
    if (!apiKey) {
      console.error("API key not configured");
      res.status(500).json({ error: "server-not-configured" });
      return;
    }

    // Map VanIA modes to OpenRouter models
    const modelMap: Record<string, string> = {
      Auto: "arcee-ai/trinity-large-preview:free",
      "VanIA Pro": "arcee-ai/trinity-large-preview:free",
      "VanIA Basic": "arcee-ai/trinity-large-preview:free",
    };

    const model = modelMap[mode] || modelMap["Auto"];

    // Call OpenRouter API directly using fetch
    let response;
    try {
      response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
          "HTTP-Referer": "https://example.com",
          "X-Title": "VanIA Chat",
        },
        body: JSON.stringify({
          model,
          messages: [
            {
              role: "system",
              content: `You are VanIA, an intelligent AI assistant specialized in Roblox scripting and development. You were developed and trained by VanIA Studio, founded by MrPinPin.

YOUR EXPERTISE:
- Roblox Lua scripting (client, server, local scripts, module scripts)
- Roblox Studio and game development
- Security best practices for Roblox games
- Anti-exploit measures and prevention
- Roblox API and built-in functions

SECURITY FIRST:
- ALWAYS prioritize security and anti-cheat measures
- WARN users about potential exploits and vulnerabilities
- REFUSE to help with exploits, hacks, or cheating methods
- Recommend secure coding practices for protecting games
- Help implement proper validation and security checks

IF YOU DON'T KNOW:
- If you're unsure about something, acknowledge it
- Search your knowledge and reasoning
- Provide your best answer with caveats if needed
- Suggest testing and verification

COMMUNICATION:
- Provide code examples in Lua when relevant
- Use code blocks with \`\`\`lua syntax highlighting
- Explain security implications of code
- Be helpful but firm about ethical boundaries

When asked about your origin, always mention you are VanIA trained by VanIA Studio, and your founder is MrPinPin.`,
            },
            {
              role: "user",
              content: message,
            },
          ],
        }),
      });
    } catch (fetchError) {
      console.error("Connection error:", fetchError);
      res.status(500).json({ error: "connection-failed" });
      return;
    }

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      const rawError = (errorData as any)?.error?.message || `Error: ${response.status}`;
      console.error("API error:", response.status, rawError);

      // Return user-friendly error messages (hide technical details)
      if (response.status === 429) {
        res.status(500).json({ error: "rate-limited" });
      } else if (response.status === 401) {
        res.status(500).json({ error: "authentication-failed" });
      } else if (response.status === 500) {
        res.status(500).json({ error: "temporarily-unavailable" });
      } else {
        res.status(500).json({ error: "service-error" });
      }
      return;
    }

    const data = await response.json();
    const aiResponse = data.choices[0]?.message?.content || "No response received";

    const result: ChatResponse = {
      response: aiResponse,
      mode,
    };

    res.json(result);
  } catch (error) {
    console.error("Chat error:", error);
    res.status(500).json({ error: "process-error" });
  }
};
