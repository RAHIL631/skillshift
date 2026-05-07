"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const client_1 = require("@prisma/client");
const router = express_1.default.Router();
const prisma = new client_1.PrismaClient();
// Get notification preferences
router.get('/', async (req, res) => {
    const userId = req.headers['x-user-id'];
    if (!userId)
        return res.status(401).json({ error: "Unauthorized" });
    let prefs = await prisma.userNotifPrefs.findUnique({ where: { userId } });
    if (!prefs) {
        prefs = await prisma.userNotifPrefs.create({ data: { userId } });
    }
    res.json(prefs);
});
// Update notification preferences
router.put('/', async (req, res) => {
    const userId = req.headers['x-user-id'];
    if (!userId)
        return res.status(401).json({ error: "Unauthorized" });
    const updateData = req.body;
    // Basic sanitization
    const allowedFields = [
        "emailEnabled", "smsEnabled", "pushEnabled", "inAppEnabled",
        "emailFrequency", "timezone", "quietHoursStart", "quietHoursEnd",
        "phoneNumber", "fcmToken", "unsubscribedFrom"
    ];
    const data = {};
    for (const field of allowedFields) {
        if (updateData[field] !== undefined) {
            data[field] = updateData[field];
        }
    }
    const prefs = await prisma.userNotifPrefs.upsert({
        where: { userId },
        update: data,
        create: { userId, ...data }
    });
    res.json(prefs);
});
exports.default = router;
