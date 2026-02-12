/**
 * Shared code between client and server
 * Useful to share types between client and server
 * and/or small pure JS functions that can be used on both client and server
 */

/**
 * Example response type for /api/demo
 */
export interface DemoResponse {
  message: string;
}

/**
 * Request type for /api/chat
 */
export interface ChatRequest {
  message: string;
  mode?: string;
}

/**
 * Response type for /api/chat
 */
export interface ChatResponse {
  response: string;
  mode: string;
}
