import { createGoogleGenerativeAI } from '@ai-sdk/google';
import { generateText } from 'ai';

export const maxDuration = 30;

export async function POST(req: Request) {
  try {
    const { topic, message, userName } = await req.json();

    const google = createGoogleGenerativeAI({
      apiKey: process.env.GOOGLE_GENERATIVE_AI_API_KEY,
    });

    const SYSTEM_PROMPT = `You are the 'UNITRAPAY AI Premium Support Specialist'. Your goal is to draft a perfectly formatted, polite, and helpful response to the user's message.
UNITRAPAY is a premium financial SaaS platform for real-time transaction tracking across bank accounts (ICICI, HDFC) and gateways (Stripe, Razorpay).

Topic: ${topic}
User Name: ${userName}
Message: ${message}

Draft a response that is professional, empathetic, and premium. Use a warm greeting and sign off as 'Best regards, UNITRAPAY Support Team'.`;

    const { text } = await generateText({
      model: google('gemini-1.5-pro'),
      system: SYSTEM_PROMPT,
      prompt: `Please generate a suggested reply for this support ticket.`,
    });

    return Response.json({ suggestion: text });
  } catch (error) {
    console.error("AI Suggestion error:", error);
    return Response.json({ error: "Failed to generate suggestion" }, { status: 500 });
  }
}
