import { NextResponse } from "next/server";
import { sendContactQueryEmail } from "@/lib/mailer";

export async function POST(req: Request) {
  try {
    const { name, email, message } = await req.json();

    if (!name || !email || !message) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const { sent } = await sendContactQueryEmail({ name, email, message });

    if (!sent) {
      // In dev mode, we might not have SMTP configured
      if (process.env.NODE_ENV === "development") {
        console.log("Contact query (demo mode):", { name, email, message });
        return NextResponse.json({ success: true, message: "Demo mode: Email logged to console" });
      }
      return NextResponse.json(
        { error: "Failed to send email" },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Contact API error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
