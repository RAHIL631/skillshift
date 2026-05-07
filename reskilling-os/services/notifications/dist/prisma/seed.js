"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
async function main() {
    console.log("Emptying database...");
    await prisma.notifEngagement.deleteMany();
    await prisma.notification.deleteMany();
    await prisma.userNotifPrefs.deleteMany();
    console.log("Seeding default Notification Preferences...");
    // Create a mock user who loves notifications
    await prisma.userNotifPrefs.create({
        data: {
            userId: "user-alpha-001",
            emailEnabled: true,
            pushEnabled: true,
            inAppEnabled: true,
            smsEnabled: false, // Twilio costs money :D
            emailFrequency: "instant",
            timezone: "America/New_York",
            quietHoursStart: 22, // 10 PM
            quietHoursEnd: 7, // 7 AM
            bestSendHour: 13 // 1 PM history shows highest open rate
        }
    });
    // Create a mock user who is very strict
    await prisma.userNotifPrefs.create({
        data: {
            userId: "user-beta-002",
            emailEnabled: true,
            pushEnabled: false,
            inAppEnabled: true,
            smsEnabled: false,
            emailFrequency: "daily",
            timezone: "Europe/London",
            quietHoursStart: 20, // 8 PM
            quietHoursEnd: 9, // 9 AM
            bestSendHour: 10, // 10 AM
            unsubscribedFrom: ["LEARNING_REMINDER"] // Hates being bugged
        }
    });
    console.log("✅ Seed complete.");
}
main()
    .catch((e) => {
    console.error(e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
