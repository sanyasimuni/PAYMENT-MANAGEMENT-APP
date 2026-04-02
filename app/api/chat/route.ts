export const dynamic = "force-dynamic"; 
import { createOpenAI } from '@ai-sdk/openai';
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
    if (!messages || !Array.isArray(messages)) {
      return new Response("Missing messages", { status: 400 });
    }

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      console.error("DEBUG: OPENAI_API_KEY missing");
      return new Response("API Key missing", { status: 500 });
    }

    const openai = createOpenAI({ apiKey });
    
    const SYSTEM_PROMPT = `You are the official UNITRAPAY AI Premium Support Specialist. Help users with reconciliation and payment failures. Be professional and concise.`;

    const result = streamText({
      model: openai('gpt-4o'),
      messages: [{ role: 'system', content: SYSTEM_PROMPT }, ...messages],
    });

    return result.toTextStreamResponse();
  } catch (err: any) {
    console.error("DEBUG Chat Error:", err);
    return new Response(err.message || "Error", { status: 500 });
  }
}
