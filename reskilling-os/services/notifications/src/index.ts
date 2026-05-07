import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { initWebSocket } from './services/ws';
import { startEventConsumer } from './consumers/eventConsumer';
import { startReminderJobs } from './jobs/reminderScheduler';
import notifRoutes from './routes/notifications';
import prefRoutes from './routes/preferences';

const app = express();
const PORT = process.env.PORT || 8007;

app.use(cors());
app.use(express.json());

// Attach HTTP Server for WebSocket upgrade support
const server = createServer(app);

// Initialize WebSockets
initWebSocket(server);

// Routes
app.get('/health', (req, res) => res.json({ status: 'healthy', service: 'notifications' }));
app.use('/api/v1/notifications', notifRoutes);
app.use('/api/v1/preferences', prefRoutes);

// Boot
server.listen(PORT, async () => {
    console.log(`[Server] Notifications engine running on port ${PORT}`);
    
    // Start Kafka consumer in the background
    startEventConsumer().catch(err => {
        console.error("Critical failure in Kafka consumer logic:", err);
    });
    
    // Start node-cron periodic tasks
    startReminderJobs();
});
