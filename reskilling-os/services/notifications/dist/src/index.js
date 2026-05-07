"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const http_1 = require("http");
const ws_1 = require("./services/ws");
const eventConsumer_1 = require("./consumers/eventConsumer");
const reminderScheduler_1 = require("./jobs/reminderScheduler");
const notifications_1 = __importDefault(require("./routes/notifications"));
const preferences_1 = __importDefault(require("./routes/preferences"));
const app = (0, express_1.default)();
const PORT = process.env.PORT || 8007;
app.use((0, cors_1.default)());
app.use(express_1.default.json());
// Attach HTTP Server for WebSocket upgrade support
const server = (0, http_1.createServer)(app);
// Initialize WebSockets
(0, ws_1.initWebSocket)(server);
// Routes
app.get('/health', (req, res) => res.json({ status: 'healthy', service: 'notifications' }));
app.use('/api/v1/notifications', notifications_1.default);
app.use('/api/v1/preferences', preferences_1.default);
// Boot
server.listen(PORT, async () => {
    console.log(`[Server] Notifications engine running on port ${PORT}`);
    // Start Kafka consumer in the background
    (0, eventConsumer_1.startEventConsumer)().catch(err => {
        console.error("Critical failure in Kafka consumer logic:", err);
    });
    // Start node-cron periodic tasks
    (0, reminderScheduler_1.startReminderJobs)();
});
