"use server";

import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";

export async function getNotifications(userId: string) {
  try {
    const notifications = await prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 20,
    });
    return { 
      success: true, 
      notifications: notifications.map(n => ({
        id: n.id,
        title: n.title,
        message: n.message,
        type: n.type as any,
        time: n.createdAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        read: n.read,
      }))
    };
  } catch (error) {
    console.error("Failed to fetch notifications:", error);
    return { success: false, notifications: [] };
  }
}

export async function markNotificationsAsRead(userId: string) {
  try {
    await prisma.notification.updateMany({
      where: { userId, read: false },
      data: { read: true },
    });
    revalidatePath("/dashboard");
    return { success: true };
  } catch (error) {
    console.error("Failed to mark notifications as read:", error);
    return { success: false };
  }
}

export async function clearNotifications(userId: string) {
  try {
    await prisma.notification.deleteMany({
      where: { userId },
    });
    revalidatePath("/dashboard");
    return { success: true };
  } catch (error) {
    console.error("Failed to clear notifications:", error);
    return { success: false };
  }
}
