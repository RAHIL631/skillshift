import { WebSocketServer, WebSocket } from "ws";
import { Server } from "http";

// Map to hold active real-time connections keyed by the authenticated user's ID
const activeConnections = new Map<string, WebSocket>();

export const initWebSocket = (server: Server) => {
  const wss = new WebSocketServer({ server, path: "/ws" });

  wss.on("connection", (ws, req) => {
    // In production, extract user ID from JWT token provided in the URL query string
    const url = new URL(req.url || "", `http://${req.headers.host}`);
    const token = url.searchParams.get("token");
    
    // Simulate user isolation from token decryption
    const userId = url.searchParams.get("userId"); 
    
    if (userId) {
      activeConnections.set(userId, ws);
      console.log(`[WS] Client connected for User ID: ${userId}`);

      ws.on("close", () => {
        activeConnections.delete(userId);
      });
    } else {
      ws.close(1008, "Token/User ID required for auth");
    }
  });

  return wss;
};

export const sendInAppUI = (userId: string, payload: any) => {
  const ws = activeConnections.get(userId);
  if (ws && ws.readyState === WebSocket.OPEN) {
    // Wrap the structured data in an envelope the frontend expects
    const message = JSON.stringify({
      type: "NOTIFICATION",
      data: payload,
    });
    ws.send(message);
    console.log(`[In-App WS] Broadcast to ${userId}`);
    return true;
  }
  return false;
};
