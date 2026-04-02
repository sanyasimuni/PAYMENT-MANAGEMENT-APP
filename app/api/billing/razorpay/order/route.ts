export const dynamic = "force-dynamic"; 
import { NextResponse } from "next/server";
import { razorpay } from "@/lib/razorpay";
import { getCurrentUser } from "@/lib/auth";

export async function POST() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const options = {
      amount: 19900, // Amount in paise (INR 199.00)
      currency: "INR",
      receipt: `rcpt_${Date.now().toString(36)}`,
    };

    const order = await razorpay.orders.create(options);
    return NextResponse.json(order);
  } catch (error: any) {
    console.error("Razorpay Order Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
