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
  priority?: string;
  fee?: number;
  scheduledAt?: Date;
}) {
  try {
    const amount = Number(params.amount);
    if (isNaN(amount) || amount <= 0) {
      return { success: false, error: "Invalid amount" };
    }

    // Use a Prisma transaction to ensure atomicity
    const result = await prisma.$transaction(async (tx) => {
      // 1. Check sender balance
      const sender = await tx.user.findUnique({
        where: { id: params.userId },
        select: { balance: true }
      });

      if (!sender) throw new Error("User not found");
      
      const isScheduled = params.priority === "scheduled";
      const totalDeduction = amount + (params.fee || 0);

      if (!isScheduled) {
        if (params.type === "SEND" || params.type === "BILL_PAY") {
          console.log(`[Transaction] Checking balance for user ${params.userId}: Current=${sender.balance}, Required=${totalDeduction}`);
          if (sender.balance < totalDeduction) {
            console.error(`[Transaction] Insufficient balance for user ${params.userId}: Current=${sender.balance}, Required=${totalDeduction}`);
            throw new Error("Insufficient balance");
          }

          // 2. Deduct from sender
          await tx.user.update({
            where: { id: params.userId },
            data: { balance: { decrement: totalDeduction } }
          });
        } else if (params.type === "RECEIVE") {
          // 3. Add to sender (if it's a receive/deposit)
          await tx.user.update({
            where: { id: params.userId },
            data: { balance: { increment: amount } }
          });
        }
      }

      // 4. Create Transaction Record
      const transaction = await tx.transaction.create({
        data: {
          userId: params.userId,
          amount: amount,
          recipient: params.recipient,
          type: params.type,
          method: params.method,
          gateway: params.gateway,
          status: isScheduled ? "SCHEDULED" : "COMPLETED",
          scheduledAt: isScheduled ? params.scheduledAt : null,
        },
      });

      // 5. Create Notification Record
      await tx.notification.create({
        data: {
          userId: params.userId,
          title: isScheduled ? "Transfer Scheduled" : `${params.type} Successful`,
          message: isScheduled 
             ? `₹${amount} scheduled to be sent to ${params.recipient} on ${params.scheduledAt?.toLocaleDateString()}` 
             : `₹${amount} ${params.type === 'RECEIVE' ? 'received from' : 'sent to'} ${params.recipient} via ${params.gateway || params.method}`,
          type: isScheduled ? "info" : "success",
        },
      });

      return transaction;
    });

    // 6. Send Email Notification (outside transaction for better performance)
    if (params.userEmail) {
      try {
        await sendTransactionEmail({
          to: params.userEmail,
          amount: amount,
          type: params.method,
          recipient: params.recipient,
          txnId: result.id,
        });
      } catch (e) {
        console.error("Failed to send email:", e);
      }
    }

    revalidatePath("/dashboard");
    revalidatePath("/dashboard/transactions");
    return { success: true, transactionId: result.id };
  } catch (error: any) {
    console.error("Failed to create transaction:", error);
    return { success: false, error: error.message || "Database Synchronization Failed" };
  }
}

export async function getUnifiedTransactions(userId: string) {
  try {
    const transactions = await prisma.transaction.findMany({
      where: {
        userId,
        // We include all types for the unified ledger
        type: {
          in: ["SEND", "RECEIVE", "BILL_PAY", "TRANSFER"]
        }
      },
      orderBy: {
        createdAt: "desc",
      },
    });
    return { success: true, transactions };
  } catch (error) {
    console.error("Failed to fetch unified transactions:", error);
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

export async function resolveRecipientDetails(params: { type: string; payload: any }) {
  try {
    if (params.type === "MOBILE") {
      const user = await prisma.user.findUnique({
        where: { phone: params.payload.mobile }
      });
      if (user) {
        return { success: true, name: user.name, avatarUrl: user.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.name}` };
      }
      return { success: false, error: "Recipient not found" };
    }

    if (params.type === "BANK") {
      if (params.payload.accNo?.length > 5 && params.payload.ifsc?.length >= 4) {
        // Mock a successful lookup for demonstration
        return { success: true, name: `A/C HOLDER - ${params.payload.bankName || "SECURE BANK"}` };
      }
      return { success: false, error: "Invalid Bank Details" };
    }

    if (params.type === "UPI") {
      if (params.payload.upiId?.includes("@")) {
         // Mock a successful UPI lookup
         return { success: true, name: `Verified UPI ID - ${params.payload.upiId.split('@')[0].toUpperCase()}` };
      }
      return { success: false, error: "Invalid UPI ID" };
    }

    return { success: false, error: "Unsupported lookup mode" };
  } catch (error) {
    console.error("Failed to resolve recipient:", error);
    return { success: false, error: "Resolution service unavailable" };
  }
}

