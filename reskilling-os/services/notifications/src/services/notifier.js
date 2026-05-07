const nodemailer = require("nodemailer");
const logger = require("../logger");

// Email transporter (configure SMTP in .env)
const emailTransporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || "smtp.mailtrap.io",
    port: parseInt(process.env.SMTP_PORT || "587"),
    auth: {
        user: process.env.SMTP_USER || "",
        pass: process.env.SMTP_PASS || "",
    },
    // For dev without real SMTP, log and skip
    ...(process.env.NODE_ENV === "development" ? { logger: false, debug: false } : {}),
});

/**
 * Send an email notification
 */
async function sendEmail({ to, subject, body }) {
    if (process.env.NODE_ENV === "development" || !process.env.SMTP_USER) {
        logger.info(`[DEV] Email would be sent to: ${to} | Subject: ${subject}`);
        return { messageId: "dev-mode-skipped" };
    }

    const info = await emailTransporter.sendMail({
        from: process.env.EMAIL_FROM || '"Reskilling OS" <noreply@reskillingos.com>',
        to,
        subject,
        html: `<div style="font-family: Arial, sans-serif;">${body}</div>`,
        text: body,
    });

    logger.info(`Email sent: messageId=${info.messageId}`);
    return info;
}

/**
 * Send an SMS notification via Twilio
 */
async function sendSMS({ to, body }) {
    if (process.env.NODE_ENV === "development" || !process.env.TWILIO_ACCOUNT_SID) {
        logger.info(`[DEV] SMS would be sent to: ${to} | Body: ${body}`);
        return { sid: "dev-mode-skipped" };
    }

    const twilio = require("twilio")(
        process.env.TWILIO_ACCOUNT_SID,
        process.env.TWILIO_AUTH_TOKEN
    );

    const message = await twilio.messages.create({
        body,
        from: process.env.TWILIO_PHONE_NUMBER,
        to,
    });

    logger.info(`SMS sent: sid=${message.sid}`);
    return message;
}

/**
 * Send a web push notification
 */
async function sendPushNotification({ user_id, title, body }) {
    logger.info(`[PUSH] Queuing push notification for user: ${user_id} | Title: ${title}`);
    // In production: fetch user's push subscription from DB and call web-push.sendNotification()
    return { queued: true, user_id };
}

module.exports = { sendEmail, sendSMS, sendPushNotification };
