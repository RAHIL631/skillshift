import express from 'express';
import { PrismaClient } from '@prisma/client';

const router = express.Router();
const prisma = new PrismaClient();

// Get recent notifications for the logged in user
router.get('/', async (req, res) => {
  // Mock authed user ID extraction
  const userId = req.headers['x-user-id'] as string;
  
  if (!userId) {
     return res.status(401).json({ error: "Unauthorized. Missing X-User-ID header." });
  }

  const notifs = await prisma.notification.findMany({
    where: { 
      userId,
      status: 'DELIVERED' // Don't show pending/scheduled
    },
    orderBy: { createdAt: 'desc' },
    take: 50
  });

  res.json(notifs);
});

// Mark notification as read
router.put('/:id/read', async (req, res) => {
  const userId = req.headers['x-user-id'] as string;
  const { id } = req.params;

  if (!userId) {
     return res.status(401).json({ error: "Unauthorized" });
  }

  const notif = await prisma.notification.findUnique({ where: { id } });
  
  if (!notif || notif.userId !== userId) {
      return res.status(404).json({ error: "Notification not found" });
  }

  const updated = await prisma.notification.update({
      where: { id },
      data: { readAt: new Date() }
  });

  // Log engagement metric for ML
  await prisma.notifEngagement.create({
      data: { notifId: id, channel: "IN_APP", event: "OPENED" }
  });

  res.json(updated);
});

export default router;
