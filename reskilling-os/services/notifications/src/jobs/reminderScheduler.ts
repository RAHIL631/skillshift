import cron from 'node-cron';
import { PrismaClient, NotifType } from '@prisma/client';
import { processNotification } from '../services/timingEngine';

const prisma = new PrismaClient();

/**
 * Sweeps the database periodically to find users who haven't completed
 * an action recently, or have pending un-completed learning paths.
 */
export const startReminderJobs = () => {
    console.log("[Scheduler] Initializing reminder cron jobs.");

    // Run every day at 14:00 server time.
    // The Timing Engine will buffer actual delivery to the user's best time.
    cron.schedule('0 14 * * *', async () => {
        console.log("[Scheduler] Running daily engagement check...");
        
        try {
            // In a real system, you'd query the path-generator DB or emit a 
            // 'request.inactive.users' Kafka event.
            // For this microservice, we will mock finding a stale user.
            
            // Assume we received a list of inactive users who need a nudge
            const mockInactiveUsers = [
                { id: "mock-uuid-user-1", daysInactive: 4, nextStep: "Advanced React Context" }
            ];

            for (const u of mockInactiveUsers) {
                await processNotification(
                    u.id,
                    NotifType.LEARNING_REMINDER,
                    "📚 Keep the momentum going!",
                    `You haven't studied in ${u.daysInactive} days. Your next step "${u.nextStep}" is waiting for you.`,
                    { nextStep: u.nextStep, daysInactive: u.daysInactive }
                );
            }
        } catch (err) {
            console.error("[Scheduler Error]", err);
        }
    });
    
    // Hourly job to flush deferred "SCHEDULED" notifications
    cron.schedule('0 * * * *', async () => {
         try {
             const now = new Date();
             const scheduled = await prisma.notification.findMany({
                 where: {
                     status: 'SCHEDULED',
                     scheduledFor: { lte: now }
                 }
             });
             
             if (scheduled.length > 0) {
                 console.log(`[Scheduler] Flushing ${scheduled.length} deferred notifications...`);
                 // Note: dispatchNow logic would be imported and called here in a full structural map
             }
         } catch (err) {
             console.error("[Flush Error]", err);
         }
    });
};
