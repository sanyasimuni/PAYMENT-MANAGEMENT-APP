"use server";

import { prisma } from "@/lib/db";
import { sendTransactionEmail } from "@/lib/mailer";
import { revalidatePath } from "next/cache";

export async function createTransaction(params: {
  userId: string;
  userEmail: string;
  amount: number;
  recipient: string;
  type: string;
  method: string;
  gateway?: string;
}) {
  try {
    // 1. Create Transaction Record
    const transaction = await prisma.transaction.create({
      data: {
        userId: params.userId,
        amount: params.amount,
        recipient: params.recipient,
        type: params.type,
        method: params.method,
        gateway: params.gateway,
        status: "COMPLETED",
      },
    });

    // 2. Create Notification Record
    await prisma.notification.create({
      data: {
        userId: params.userId,
        title: `${params.type} Successful`,
        message: `₹${params.amount} sent to ${params.recipient} via ${params.gateway || params.method}`,
        type: "success",
      },
    });

    // 3. Send Email Notification
    if (params.userEmail) {
      await sendTransactionEmail({
        to: params.userEmail,
        amount: params.amount,
        type: params.method,
        recipient: params.recipient,
        txnId: transaction.id,
      });
    }

    revalidatePath("/dashboard");
    return { success: true, transactionId: transaction.id };
  } catch (error) {
    console.error("Failed to create transaction:", error);
    return { success: false, error: "Database Synchronization Failed" };
  }
}

export async function getReceiveTransactions(userId: string) {
  try {
    const transactions = await prisma.transaction.findMany({
      where: {
        userId,
        type: "RECEIVE",
      },
      orderBy: {
        createdAt: "desc",
      },
    });
    return { success: true, transactions };
  } catch (error) {
    console.error("Failed to fetch receive transactions:", error);
    return { success: false, error: "Database Synchronization Failed" };
  }
}
