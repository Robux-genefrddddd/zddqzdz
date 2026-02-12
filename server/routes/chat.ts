import { RequestHandler } from "express";
import { ChatRequest, ChatResponse } from "@shared/api";

export const handleChat: RequestHandler = async (req, res) => {
  try {
    const { message, mode = "Automatique" } = req.body as ChatRequest;

    if (!message) {
      res.status(400).json({ error: "Message is required" });
      return;
    }

    // TODO: Configure your AI API integration here
    // Example: Call OpenAI, Anthropic, or your custom API
    // const aiResponse = await callYourAIAPI(message);

    // Placeholder response for now
    const response: ChatResponse = {
      response: `This is a placeholder response to "${message}". Please configure your AI API endpoint in server/routes/chat.ts to get real responses.`,
      mode,
    };

    res.json(response);
  } catch (error) {
    console.error("Chat error:", error);
    res.status(500).json({ error: "Failed to process message" });
  }
};
