"use server";

import { initiatePaytmTransaction, verifyPaytmTransaction } from "@/lib/paytm";
import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";

export async function startPaytmTransaction(params: {
  userId: string;
  amount: number;
  email?: string;
  mobile?: string;
}) {
  try {
    const orderId = `ORDER_${Date.now()}`;
    const amountStr = params.amount.toFixed(2);

    const result: any = await initiatePaytmTransaction({
      orderId,
      amount: amountStr,
      custId: params.userId,
      email: params.email,
      mobile: params.mobile,
    });

    if (result.body?.resultInfo?.resultStatus === "S") {
      // Create a pending transaction record
      await prisma.transaction.create({
        data: {
          userId: params.userId,
          amount: params.amount,
          recipient: "Paytm Checkout",
          type: "BILL_PAY",
          method: "Paytm",
          status: "PENDING",
          gateway: "PAYTM",
          orderId: orderId,
        },
      });

      return {
        success: true,
        txnToken: result.body.txnToken,
        orderId: orderId,
        mid: process.env.PAYTM_MID,
      };
    } else {
      return {
        success: false,
        error: result.body?.resultInfo?.resultMsg || "Failed to initiate transaction",
      };
    }
  } catch (error: any) {
    console.error("Server Action Error:", error);
    return { success: false, error: error.message || "Internal Server Error" };
  }
}

export async function checkPaytmStatus(orderId: string, userId: string) {
  try {
    const result: any = await verifyPaytmTransaction(orderId);
    
    if (result.body?.resultInfo?.resultStatus === "TXN_SUCCESS") {
      // Update transaction status to COMPLETED
      const transaction = await prisma.transaction.update({
        where: { orderId: orderId },
        data: { status: "COMPLETED" },
      });

      // Update user balance if it's a deposit (or deduct if it's a payment, but usually checkout is payment)
      // For this app, let's assume it's a deposit/top-up for now if it's "BILL_PAY" or similar
      // Or if it's "SEND", we might have already deducted. 
      // Let's check the logic in transaction.ts
      
      revalidatePath("/dashboard");
      revalidatePath("/dashboard/transactions");

      return { success: true, status: "SUCCESS", transaction };
    } else if (result.body?.resultInfo?.resultStatus === "PENDING") {
      return { success: true, status: "PENDING" };
    } else {
      // Update transaction status to FAILED
      await prisma.transaction.update({
        where: { orderId: orderId },
        data: { status: "FAILED" },
      });
      return { success: false, status: "FAILED", error: result.body?.resultInfo?.resultMsg };
    }
  } catch (error: any) {
    console.error("Status Check Error:", error);
    return { success: false, error: error.message || "Internal Server Error" };
  }
}
