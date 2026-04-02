export const dynamic = "force-dynamic"; 
import { createGoogleGenerativeAI } from '@ai-sdk/google';
import { streamText } from 'ai';

// Allow streaming responses up to 30 seconds
export const maxDuration = 30;

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { messages } = body;
    
    if (!messages || !Array.isArray(messages)) {
      return new Response("Missing messages", { status: 400 });
    }

    const apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY;
    if (!apiKey) {
      console.error("DEBUG: GOOGLE_GENERATIVE_AI_API_KEY missing");
      return new Response("API Key missing", { status: 500 });
    }

    const google = createGoogleGenerativeAI({ apiKey });
    
    const SYSTEM_PROMPT = `You are the official UNITRAPAY AI Premium Support Specialist. Help users with reconciliation and payment failures. Be professional and concise.`;

    const result = streamText({
      model: google('gemini-1.5-pro'),
      messages: [{ role: 'system', content: SYSTEM_PROMPT }, ...messages],
    });

    return result.toTextStreamResponse();
  } catch (err: any) {
    console.error("DEBUG Chat Error:", err);
    return new Response(err.message || "Error", { status: 500 });
  }
}
