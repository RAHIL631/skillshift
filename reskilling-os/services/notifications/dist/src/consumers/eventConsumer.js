"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.startEventConsumer = void 0;
const kafkajs_1 = require("kafkajs");
const timingEngine_1 = require("../services/timingEngine");
const client_1 = require("@prisma/client");
const kafka = new kafkajs_1.Kafka({
    clientId: process.env.KAFKA_CLIENT_ID || 'notifications-service',
    brokers: [process.env.KAFKA_BROKERS || 'localhost:9092']
});
const consumer = kafka.consumer({ groupId: process.env.KAFKA_GROUP_ID || 'notifications-group' });
const startEventConsumer = async () => {
    await consumer.connect();
    console.log('[Kafka] Notification engine connected.');
    // Subscribe to all relevant cross-service topics
    const topics = [
        'skill.assessment.completed',
        'risk.score.calculated',
        'path.generated',
        'path.step.completed',
        'certificate.issued',
        'job.match.found'
    ];
    for (const topic of topics) {
        await consumer.subscribe({ topic, fromBeginning: false });
    }
    await consumer.run({
        eachMessage: async ({ topic, partition, message }) => {
            try {
                if (!message.value)
                    return;
                const payload = JSON.parse(message.value.toString());
                const userId = payload.user_id || payload.worker_id;
                if (!userId) {
                    console.warn(`[Kafka] Message on ${topic} missing user identifier. Dropping.`);
                    return;
                }
                switch (topic) {
                    case 'skill.assessment.completed':
                        await (0, timingEngine_1.processNotification)(userId, client_1.NotifType.SYSTEM_ALERT, "🎯 Assessment Complete!", `Great job! Your skill score is ${payload.score}/100.`, payload);
                        break;
                    case 'risk.score.calculated':
                        const risk = payload.displacement_risk_score || 0;
                        // Only alert if risk is high
                        if (risk > 60) {
                            await (0, timingEngine_1.processNotification)(userId, client_1.NotifType.SYSTEM_ALERT, `⚠️ Action Recommended: ${payload.role_name} Risk Score`, `Your current role shows a ${risk}% AI displacement risk. Time to review your learning path.`, payload);
                        }
                        break;
                    case 'path.generated':
                        await (0, timingEngine_1.processNotification)(userId, client_1.NotifType.SYSTEM_ALERT, "🗺️ Your personalized learning path is ready!", `We've charted ${payload.total_duration_weeks} weeks of targeted learning to reach ${payload.to_role}.`, payload);
                        break;
                    case 'path.step.completed':
                        await (0, timingEngine_1.processNotification)(userId, client_1.NotifType.SYSTEM_ALERT, "✅ Step complete!", `You're making great progress towards your transition goal. Keep it up!`, payload);
                        break;
                    case 'certificate.issued':
                        await (0, timingEngine_1.processNotification)(userId, client_1.NotifType.CERTIFICATE_ISSUED, "🏆 Certificate Earned!", `Congratulations! You can now download your official ${payload.skill_domains.join(", ")} certificate.`, payload);
                        break;
                    case 'job.match.found':
                        await (0, timingEngine_1.processNotification)(userId, client_1.NotifType.JOB_MATCH_FOUND, "💼 New Job Match Found!", `A new high-quality role matching your evolving skillset has been found: ${payload.match_score}% match.`, payload);
                        break;
                }
            }
            catch (err) {
                console.error(`[Kafka] Error processing message on ${topic}:`, err);
            }
        },
    });
};
exports.startEventConsumer = startEventConsumer;
