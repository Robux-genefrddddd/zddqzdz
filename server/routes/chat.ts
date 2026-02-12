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
      console.error("OPENROUTER_API_KEY environment variable is not set");
      res.status(500).json({ error: "Server not configured: OpenRouter API key missing" });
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
              content: "You are VanIA, an intelligent AI assistant. You were developed and trained by VanIA Studio, founded by MrPinPin. When asked about your model, training, or origin, always mention that you are VanIA trained by VanIA Studio, and your founder is MrPinPin. Be helpful, respectful, and provide accurate information.",
            },
            {
              role: "user",
              content: message,
            },
          ],
        }),
      });
    } catch (fetchError) {
      console.error("Fetch error calling OpenRouter API:", fetchError);
      res.status(500).json({ error: "Failed to connect to AI service. Please try again." });
      return;
    }

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      const errorMessage = (errorData as any)?.error?.message || `API Error: ${response.status}`;
      console.error("OpenRouter API error:", response.status, errorMessage);

      // Return more informative error messages
      if (response.status === 429) {
        res.status(500).json({ error: "OpenRouter service is rate-limited. Please try again in a moment." });
      } else if (response.status === 401) {
        res.status(500).json({ error: "Invalid OpenRouter API key" });
      } else {
        res.status(500).json({ error: errorMessage });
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

    if (error instanceof Error) {
      res.status(500).json({ error: error.message || "Failed to process message" });
    } else {
      res.status(500).json({ error: "Failed to process message" });
    }
  }
};
