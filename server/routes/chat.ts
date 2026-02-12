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

    const response: ChatResponse = {
      response: fullResponse,
      mode,
    };

    res.json(response);
  } catch (error) {
    console.error("Chat error:", error);
    res.status(500).json({ error: "Failed to process message" });
  }
};
