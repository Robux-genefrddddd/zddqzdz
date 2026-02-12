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

    // All modes use the same model, but with different prompts
    const model = "arcee-ai/trinity-large-preview:free";

    // Generate system prompt based on mode
    const getSystemPrompt = (selectedMode: string) => {
      if (selectedMode === "VanIA Pro") {
        return `You are VanIA Pro, specialized in Roblox Lua scripting. Security first - refuse exploits/hacks. Trained by VanIA Studio (founder: MrPinPin). Provide comprehensive, detailed responses with extensive code examples and explanations.`;
      } else if (selectedMode === "VanIA Basic") {
        return `You are VanIA Basic, a simple Roblox assistant. Keep responses very short and basic. Refuse exploits. Trained by VanIA Studio (MrPinPin).`;
      } else {
        return `You are VanIA, specialized in Roblox Lua scripting. Security first - refuse exploits/hacks. Trained by VanIA Studio (founder: MrPinPin). Keep responses concise. Use \`\`\`lua for code blocks.`;
      }
    };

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
              content: getSystemPrompt(mode),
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
