require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { v4: uuidv4 } = require("uuid");
const logger = require("./logger");
const notificationRoutes = require("./routes/notifications");

const app = express();
const PORT = process.env.SERVICE_PORT || 8007;

// Middleware
app.use(cors({
  origin: (process.env.ALLOWED_ORIGINS || "*").split(","),
  credentials: true,
}));
app.use(express.json());

// Request logging middleware
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.path} - ${req.ip}`);
  next();
});

// Routes
app.use("/api/v1/notifications", notificationRoutes);

// Health check
app.get("/health", (req, res) => {
  res.json({
    status: "healthy",
    service: "notifications",
    version: "1.0.0",
    timestamp: new Date().toISOString(),
  });
});

// Root
app.get("/", (req, res) => {
  res.json({ message: "Notifications Service is running", docs: "/api/v1/notifications" });
});

// Error handler
app.use((err, req, res, next) => {
  logger.error(`Unhandled error: ${err.message}`);
  res.status(500).json({ error: "Internal server error", message: err.message });
});

app.listen(PORT, "0.0.0.0", () => {
  logger.info(`Notifications service running on port ${PORT}`);
});

module.exports = app;
