"use server";

import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";

export async function updateTicketStatus(id: string, status: string) {
  try {
    await prisma.supportTicket.update({
      where: { id },
      data: { status }
    });
    revalidatePath("/admin/support");
    return { success: true };
  } catch (error) {
    console.error("Failed to update ticket status:", error);
    return { success: false, error: "Failed to update status" };
  }
}

export async function deleteTicket(id: string) {
  try {
    await prisma.supportTicket.delete({
      where: { id }
    });
    revalidatePath("/admin/support");
    return { success: true };
  } catch (error) {
    console.error("Failed to delete ticket:", error);
    return { success: false, error: "Failed to delete ticket" };
  }
}
