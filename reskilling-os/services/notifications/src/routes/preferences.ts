import express from 'express';
import { PrismaClient } from '@prisma/client';

const router = express.Router();
const prisma = new PrismaClient();

// Get notification preferences
router.get('/', async (req, res) => {
  const userId = req.headers['x-user-id'] as string;
  if (!userId) return res.status(401).json({ error: "Unauthorized" });

  let prefs = await prisma.userNotifPrefs.findUnique({ where: { userId } });
  if (!prefs) {
      prefs = await prisma.userNotifPrefs.create({ data: { userId } });
  }

  res.json(prefs);
});

// Update notification preferences
router.put('/', async (req, res) => {
  const userId = req.headers['x-user-id'] as string;
  if (!userId) return res.status(401).json({ error: "Unauthorized" });

  const updateData = req.body;
  
  // Basic sanitization
  const allowedFields = [
    "emailEnabled", "smsEnabled", "pushEnabled", "inAppEnabled",
    "emailFrequency", "timezone", "quietHoursStart", "quietHoursEnd",
    "phoneNumber", "fcmToken", "unsubscribedFrom"
  ];
  
  const data: any = {};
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

export default router;
