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
      res.status(500).json({ error: "OpenRouter API key not configured" });
      return;
    }

    // Map VanIA modes to OpenRouter models
    const modelMap: Record<string, string> = {
      Auto: "meta-llama/llama-2-70b-chat:free",
      "VanIA Pro": "meta-llama/llama-2-70b-chat:free",
      "VanIA Basic": "meta-llama/llama-2-70b-chat:free",
    };

    const model = modelMap[mode] || modelMap["Auto"];

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: [
          {
            role: "user",
            content: message,
          },
        ],
      }),
    });

    if (!response.ok) {
      const errorData = await response.text();
      console.error("OpenRouter API error:", response.status, errorData);

      // Return more informative error messages
      if (response.status === 429) {
        res.status(500).json({ error: "OpenRouter service is rate-limited. Please try again in a moment." });
      } else if (response.status === 401) {
        res.status(500).json({ error: "Invalid OpenRouter API key" });
      } else {
        res.status(500).json({ error: `OpenRouter API error: ${response.status}` });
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
    res.status(500).json({ error: "Failed to process message" });
  }
};
