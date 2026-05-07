import { PrismaClient, NotifType, Notification } from '@prisma/client';
import { sendEmail } from './email';
import { sendSms } from './sms';
import { sendPush } from './push';
import { sendInAppUI } from './ws';

const prisma = new PrismaClient();

// High priority notifications that punch through quiet hours
const URGENT_TYPES: NotifType[] = [
  NotifType.CERTIFICATE_ISSUED,
  NotifType.JOB_MATCH_FOUND,
  NotifType.APPLICATION_STATUS_CHANGED,
  NotifType.SYSTEM_ALERT
];

export const processNotification = async (
  userId: string,
  type: NotifType,
  title: string,
  body: string,
  data: any = {}
) => {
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
    const targetChannels: string[] = [];
    if (prefs.inAppEnabled) targetChannels.push("IN_APP");
    if (prefs.emailEnabled) targetChannels.push("EMAIL");
    if (prefs.pushEnabled && prefs.fcmToken) targetChannels.push("PUSH");
    if (prefs.smsEnabled && prefs.phoneNumber) targetChannels.push("SMS");

    if (targetChannels.length === 0) return;

    const isUrgent = URGENT_TYPES.includes(type);
    
    // 3. Smart Timing Calculation
    let scheduledFor: Date | null = null;
    const now = new Date();
    
    if (!isUrgent) {
        // Calculate user's current local hour based on dummy timezone mapping or assume UTC
        const userHour = now.getUTCHours(); // Replace with actual TZ math in prod
        
        const qStart = prefs.quietHoursStart ?? 23; // 11 PM
        const qEnd = prefs.quietHoursEnd ?? 7;      // 7 AM
        
        let inQuietHours = false;
        if (qStart > qEnd) {
           inQuietHours = userHour >= qStart || userHour < qEnd;
        } else {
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
        } else if (prefs.bestSendHour !== null) {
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
        await dispatchNow(notif, prefs);
    } else {
        console.log(`[TimingEngine] Deferred ${type} for ${userId} to ${scheduledFor.toISOString()}`);
    }

  } catch (err) {
    console.error(`[TimingEngine] Failed to process notification: ${err}`);
  }
};

/**
 * Executes the physical sending across all approved channels and logs engagement points.
 */
export const dispatchNow = async (notif: Notification, prefs: any) => {
    let sentCount = 0;
    const dispatchedVia: string[] = [];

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
        
        const sent = await sendEmail(mockEmail, notif.title, htmlBody);
        if (sent) {
            dispatchedVia.push("EMAIL");
            sentCount++;
            await logEngagement(notif.id, "EMAIL", "DELIVERED");
        }
    }

    // SMS
    if (notif.channels.includes("SMS") && prefs.phoneNumber) {
        const sent = await sendSms(prefs.phoneNumber, `${notif.title}: ${notif.body}`);
        if (sent) {
            dispatchedVia.push("SMS");
            sentCount++;
            await logEngagement(notif.id, "SMS", "DELIVERED");
        }
    }

    // Push
    if (notif.channels.includes("PUSH") && prefs.fcmToken) {
        const sent = await sendPush(prefs.fcmToken, notif.title, notif.body, notif.data);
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
        const sent = sendInAppUI(notif.userId, payload);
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

const logEngagement = async (notifId: string, channel: string, event: string) => {
    await prisma.notifEngagement.create({
        data: { notifId, channel, event }
    });
};
