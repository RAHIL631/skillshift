"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendInAppUI = exports.initWebSocket = void 0;
const ws_1 = require("ws");
// Map to hold active real-time connections keyed by the authenticated user's ID
const activeConnections = new Map();
const initWebSocket = (server) => {
    const wss = new ws_1.WebSocketServer({ server, path: "/ws" });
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
        }
        else {
            ws.close(1008, "Token/User ID required for auth");
        }
    });
    return wss;
};
exports.initWebSocket = initWebSocket;
const sendInAppUI = (userId, payload) => {
    const ws = activeConnections.get(userId);
    if (ws && ws.readyState === ws_1.WebSocket.OPEN) {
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
exports.sendInAppUI = sendInAppUI;
