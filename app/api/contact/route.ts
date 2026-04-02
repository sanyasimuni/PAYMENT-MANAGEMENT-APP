export const dynamic = "force-dynamic"; 
import { NextResponse } from "next/server";
import { sendContactQueryEmail } from "@/lib/mailer";
import { prisma } from "@/lib/db";

export async function POST(req: Request) {
  try {
    const { name, email, topic, message } = await req.json();

    if (!name || !email || !message) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Save to database
    try {
      await prisma.supportTicket.create({
        data: {
          name,
          email,
          topic: topic || "General Inquiry",
          message,
          status: "OPEN"
        }
      });
    } catch (dbError) {
      console.error("Failed to save SupportTicket to DB:", dbError);
      // Fallback: log to console if DB fails
      console.log("Support Ticket Data:", { name, email, topic, message });
    }

    try {
      const { sent } = await sendContactQueryEmail({ name, email, message });
      if (sent) return NextResponse.json({ success: true });
    } catch (mailError) {
      console.error("Contact API Mail error:", mailError);
    }

    // In dev mode, always return success if we reached here
    if (process.env.NODE_ENV === "development" || process.env.BILLING_DEV_MODE === "true") {
      return NextResponse.json({ success: true, note: "Demo mode: Processed with mock completion" });
    }

    return NextResponse.json(
      { error: "Failed to process request" },
      { status: 500 }
    );
  } catch (error) {
    console.error("Contact API Critical error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
