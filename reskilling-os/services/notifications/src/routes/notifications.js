const express = require("express");
const { v4: uuidv4 } = require("uuid");
const Joi = require("joi");
const logger = require("../logger");
const { sendEmail, sendSMS, sendPushNotification } = require("../services/notifier");

const router = express.Router();

// In-memory notification log (use Redis/DB in production)
const notificationLog = [];

const sendSchema = Joi.object({
    user_id: Joi.string().required(),
    type: Joi.string().valid("email", "sms", "push", "in_app").required(),
    subject: Joi.string().when("type", { is: "email", then: Joi.required() }),
    body: Joi.string().required(),
    email: Joi.string().email().when("type", { is: "email", then: Joi.required() }),
    phone: Joi.string().when("type", { is: "sms", then: Joi.required() }),
    metadata: Joi.object().default({}),
});

/**
 * POST /api/v1/notifications/send
 * Send a notification to a user (email, SMS, push, in_app)
 */
router.post("/send", async (req, res) => {
    const { error, value } = sendSchema.validate(req.body);
    if (error) {
        return res.status(400).json({ error: "Validation error", details: error.details });
    }

    const notificationId = uuidv4();
    let success = false;
    let message = "";

    try {
        switch (value.type) {
            case "email":
                await sendEmail({ to: value.email, subject: value.subject, body: value.body });
                success = true;
                message = `Email sent to ${value.email}`;
                break;
            case "sms":
                await sendSMS({ to: value.phone, body: value.body });
                success = true;
                message = `SMS sent to ${value.phone}`;
                break;
            case "push":
                await sendPushNotification({ user_id: value.user_id, title: value.subject, body: value.body });
                success = true;
                message = "Push notification queued";
                break;
            case "in_app":
                success = true;
                message = "In-app notification recorded";
                break;
        }
    } catch (err) {
        logger.error(`Notification send failed: ${err.message}`);
        return res.status(500).json({ error: "Failed to send notification", message: err.message });
    }

    const record = {
        notification_id: notificationId,
        user_id: value.user_id,
        type: value.type,
        subject: value.subject,
        body: value.body,
        success,
        message,
        created_at: new Date().toISOString(),
        read: false,
        metadata: value.metadata,
    };

    notificationLog.push(record);
    logger.info(`Notification sent: id=${notificationId} type=${value.type} user=${value.user_id}`);

    res.status(201).json({ notification_id: notificationId, success, message });
});

/**
 * GET /api/v1/notifications/user/:userId
 * Get all notifications for a given user
 */
router.get("/user/:userId", (req, res) => {
    const { userId } = req.params;
    const limit = parseInt(req.query.limit) || 20;
    const offset = parseInt(req.query.offset) || 0;

    const userNotifications = notificationLog
        .filter((n) => n.user_id === userId)
        .slice(offset, offset + limit);

    res.json({ notifications: userNotifications, total: userNotifications.length });
});

/**
 * PATCH /api/v1/notifications/:notificationId/read
 * Mark a notification as read
 */
router.patch("/:notificationId/read", (req, res) => {
    const { notificationId } = req.params;
    const notification = notificationLog.find((n) => n.notification_id === notificationId);
    if (!notification) {
        return res.status(404).json({ error: "Notification not found" });
    }
    notification.read = true;
    res.json({ notification_id: notificationId, read: true });
});

module.exports = router;
