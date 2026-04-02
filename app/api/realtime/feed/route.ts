export const dynamic = "force-dynamic"; 
import { NextResponse } from "next/server";



// Payment source pool for random event generation
const SOURCES = ["PhonePe", "Google Pay", "Paytm", "BHIM UPI", "HDFC Bank", "ICICI Bank", "Razorpay", "NEFT", "IMPS", "Amazon Pay", "Debit Card", "Credit Card"];
const MERCHANTS = [
  { name: "Swiggy", cat: "Food & Drink", min: 200, max: 1500 },
  { name: "Zomato", cat: "Food & Drink", min: 150, max: 1200 },
  { name: "Amazon", cat: "Shopping", min: 500, max: 15000 },
  { name: "Flipkart", cat: "Shopping", min: 400, max: 20000 },
  { name: "Ola", cat: "Transport", min: 50, max: 500 },
  { name: "Uber", cat: "Transport", min: 80, max: 600 },
  { name: "Netflix", cat: "Entertainment", min: 199, max: 649 },
  { name: "Airtel", cat: "Bills", min: 299, max: 999 },
  { name: "BSNL", cat: "Bills", min: 199, max: 799 },
  { name: "BookMyShow", cat: "Entertainment", min: 250, max: 1500 },
  { name: "Zepto", cat: "Groceries", min: 200, max: 2000 },
  { name: "Instamart", cat: "Groceries", min: 300, max: 3000 },
  { name: "PharmEasy", cat: "Healthcare", min: 100, max: 2000 },
  { name: "Cult.fit", cat: "Healthcare", min: 500, max: 2000 },
  { name: "Salary Credit", cat: "Income", min: 30000, max: 150000, credit: true },
  { name: "Freelance Payment", cat: "Income", min: 5000, max: 50000, credit: true },
  { name: "Dividend Credit", cat: "Income", min: 500, max: 10000, credit: true },
];

function rand(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function generateTransaction() {
  const m = MERCHANTS[rand(0, MERCHANTS.length - 1)];
  const source = SOURCES[rand(0, SOURCES.length - 1)];
  const amount = rand(m.min, m.max);
  const isCredit = (m as any).credit === true;
  return {
    id: `live_${Date.now()}_${rand(1000, 9999)}`,
    merchant: m.name,
    category: m.cat,
    source,
    amount: isCredit ? amount : -amount,
    status: Math.random() > 0.1 ? "COMPLETED" : "PENDING",
    time: new Date().toISOString(),
  };
}

function generateStats() {
  return {
    balance: rand(38000, 85000),
    income: rand(15000, 95000),
    expenses: rand(8000, 55000),
    pending: rand(2, 12),
    successRate: rand(94, 99),
    todayTxns: rand(3, 24),
  };
}

export async function GET() {
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    start(controller) {
      // Initial stats
      const sendEvent = (type: string, data: unknown) => {
        const msg = `event: ${type}\ndata: ${JSON.stringify(data)}\n\n`;
        try { controller.enqueue(encoder.encode(msg)); } catch {}
      };

      // Send initial state
      sendEvent("stats", generateStats());
      sendEvent("transaction", generateTransaction());
      sendEvent("transaction", generateTransaction());
      sendEvent("transaction", generateTransaction());

      // Send live updates every 3s
      const interval = setInterval(() => {
        try {
          const roll = Math.random();
          if (roll < 0.6) {
            sendEvent("transaction", generateTransaction());
          } else if (roll < 0.85) {
            sendEvent("stats", generateStats());
          } else {
            sendEvent("alert", {
              id: `alert_${Date.now()}`,
              message: [
                "Unusual spending pattern detected",
                "New device login detected",
                "Bill payment due tomorrow",
                "Low balance warning",
                "UPI transaction limit reached",
                "Cashback credited to account",
              ][rand(0, 5)],
              type: ["warning", "info", "success"][rand(0, 2)],
              time: new Date().toISOString(),
            });
          }
        } catch { clearInterval(interval); }
      }, 3000);

      // Cleanup after 10 min
      setTimeout(() => { clearInterval(interval); try { controller.close(); } catch {} }, 600_000);
    }
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      "Connection": "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
