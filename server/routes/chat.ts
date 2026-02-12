import { RequestHandler } from "express";
import { ChatRequest, ChatResponse } from "@shared/api";
import { OpenRouter } from "@openrouter/sdk";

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

    const openrouter = new OpenRouter({
      apiKey,
    });

    // Map VanIA modes to OpenRouter models
    const modelMap: Record<string, string> = {
      Auto: "cognitivecomputations/dolphin-mistral-24b-venice-edition:free",
      "VanIA Pro": "cognitivecomputations/dolphin-mistral-24b-venice-edition:free",
      "VanIA Basic": "cognitivecomputations/dolphin-mistral-24b-venice-edition:free",
    };

    const model = modelMap[mode] || modelMap["Auto"];

    const stream = await openrouter.chat.send({
      model,
      messages: [
        {
          role: "user",
          content: message,
        },
      ],
      stream: true,
    });

    let fullResponse = "";
    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content;
      if (content) {
        fullResponse += content;
      }
    }

    const result: ChatResponse = {
      response: fullResponse,
      mode,
    };

    res.json(result);
  } catch (error) {
    console.error("Chat error:", error);

    // Check for specific error types
    if (error instanceof Error) {
      if (error.message.includes("rate-limited") || error.message.includes("429")) {
        res.status(500).json({ error: "OpenRouter service is rate-limited. Please try again in a moment." });
      } else if (error.message.includes("401") || error.message.includes("Unauthorized")) {
        res.status(500).json({ error: "Invalid OpenRouter API key" });
      } else {
        res.status(500).json({ error: error.message || "Failed to process message" });
      }
    } else {
      res.status(500).json({ error: "Failed to process message" });
    }
  }
};
