"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.dispatchNow = exports.processNotification = void 0;
const client_1 = require("@prisma/client");
const email_1 = require("./email");
const sms_1 = require("./sms");
const push_1 = require("./push");
const ws_1 = require("./ws");
const prisma = new client_1.PrismaClient();
// High priority notifications that punch through quiet hours
const URGENT_TYPES = [
    client_1.NotifType.CERTIFICATE_ISSUED,
    client_1.NotifType.JOB_MATCH_FOUND,
    client_1.NotifType.APPLICATION_STATUS_CHANGED,
    client_1.NotifType.SYSTEM_ALERT
];
const processNotification = async (userId, type, title, body, data = {}) => {
    try {
        // 1. Fetch User Preferences
        let prefs = await prisma.userNotifPrefs.findUnique({ where: { userId } });
        // Auto-create default preferences if user doesn't exist yet
        if (!prefs) {
            prefs = await prisma.userNotifPrefs.create({
                data: { userId }
            });
        }
        // Check opt-outs
        if (prefs.unsubscribedFrom.includes(type)) {
            console.log(`[TimingEngine] User ${userId} unsubscribed from ${type}. Dropping.`);
            return;
        }
        // 2. Determine Base Channels
        const targetChannels = [];
        if (prefs.inAppEnabled)
            targetChannels.push("IN_APP");
        if (prefs.emailEnabled)
            targetChannels.push("EMAIL");
        if (prefs.pushEnabled && prefs.fcmToken)
            targetChannels.push("PUSH");
        if (prefs.smsEnabled && prefs.phoneNumber)
            targetChannels.push("SMS");
        if (targetChannels.length === 0)
            return;
        const isUrgent = URGENT_TYPES.includes(type);
        // 3. Smart Timing Calculation
        let scheduledFor = null;
        const now = new Date();
        if (!isUrgent) {
            // Calculate user's current local hour based on dummy timezone mapping or assume UTC
            const userHour = now.getUTCHours(); // Replace with actual TZ math in prod
            const qStart = prefs.quietHoursStart ?? 23; // 11 PM
            const qEnd = prefs.quietHoursEnd ?? 7; // 7 AM
            let inQuietHours = false;
            if (qStart > qEnd) {
                inQuietHours = userHour >= qStart || userHour < qEnd;
            }
            else {
                inQuietHours = userHour >= qStart && userHour < qEnd;
            }
            if (inQuietHours) {
                // Defer until quiet hours end
                scheduledFor = new Date(now);
                scheduledFor.setUTCHours(qEnd, 0, 0, 0);
                if (userHour >= qStart) {
                    // It's late evening, push to tomorrow morning
                    scheduledFor.setDate(scheduledFor.getDate() + 1);
                }
            }
            else if (prefs.bestSendHour !== null) {
                // It's daytime. Is there a better hour coming up today?
                if (userHour < prefs.bestSendHour) {
                    scheduledFor = new Date(now);
                    scheduledFor.setUTCHours(prefs.bestSendHour, 0, 0, 0);
                }
                // If we've passed the best hour, send immediately instead of waiting a full day
            }
        }
        // 4. Create Notification Record
        const notif = await prisma.notification.create({
            data: {
                userId,
                type,
                title,
                body,
                data,
                channels: targetChannels,
                status: scheduledFor ? "SCHEDULED" : "PENDING",
                scheduledFor
            }
        });
        // 5. Dispatch or queue
        if (!scheduledFor) {
            await (0, exports.dispatchNow)(notif, prefs);
        }
        else {
            console.log(`[TimingEngine] Deferred ${type} for ${userId} to ${scheduledFor.toISOString()}`);
        }
    }
    catch (err) {
        console.error(`[TimingEngine] Failed to process notification: ${err}`);
    }
};
exports.processNotification = processNotification;
/**
 * Executes the physical sending across all approved channels and logs engagement points.
 */
const dispatchNow = async (notif, prefs) => {
    let sentCount = 0;
    const dispatchedVia = [];
    // Email
    if (notif.channels.includes("EMAIL")) {
        // Assume external resolution of email addresses via Auth service lookup in prod
        // Using a mock email for demonstration based on User ID
        const mockEmail = `${prefs.userId}@reskilling-os.com`;
        const htmlBody = `
           <div style="font-family: Arial, sans-serif; padding: 20px; color: #333;">
              <h2>${notif.title}</h2>
              <p>${notif.body}</p>
              <hr/>
              <p style="font-size: 12px; color: #777;">
                 To update your preferences, visit your settings dashboard.
              </p>
           </div>
        `;
        const sent = await (0, email_1.sendEmail)(mockEmail, notif.title, htmlBody);
        if (sent) {
            dispatchedVia.push("EMAIL");
            sentCount++;
            await logEngagement(notif.id, "EMAIL", "DELIVERED");
        }
    }
    // SMS
    if (notif.channels.includes("SMS") && prefs.phoneNumber) {
        const sent = await (0, sms_1.sendSms)(prefs.phoneNumber, `${notif.title}: ${notif.body}`);
        if (sent) {
            dispatchedVia.push("SMS");
            sentCount++;
            await logEngagement(notif.id, "SMS", "DELIVERED");
        }
    }
    // Push
    if (notif.channels.includes("PUSH") && prefs.fcmToken) {
        const sent = await (0, push_1.sendPush)(prefs.fcmToken, notif.title, notif.body, notif.data);
        if (sent) {
            dispatchedVia.push("PUSH");
            sentCount++;
            await logEngagement(notif.id, "PUSH", "DELIVERED");
        }
    }
    // WebSockets / In-App
    if (notif.channels.includes("IN_APP")) {
        const payload = {
            id: notif.id,
            title: notif.title,
            body: notif.body,
            type: notif.type,
            data: notif.data,
            createdAt: notif.createdAt
        };
        const sent = (0, ws_1.sendInAppUI)(notif.userId, payload);
        if (sent) {
            dispatchedVia.push("IN_APP");
            sentCount++;
            await logEngagement(notif.id, "IN_APP", "DELIVERED");
        }
    }
    // Update DB Source
    await prisma.notification.update({
        where: { id: notif.id },
        data: {
            status: sentCount > 0 ? "DELIVERED" : "FAILED",
            sentAt: sentCount > 0 ? new Date() : null,
            channels: dispatchedVia // update to actual successful channels
        }
    });
};
exports.dispatchNow = dispatchNow;
const logEngagement = async (notifId, channel, event) => {
    await prisma.notifEngagement.create({
        data: { notifId, channel, event }
    });
};
