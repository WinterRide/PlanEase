import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPEN_AI_API_KEY});

export async function POST(req: Request) {
  const { messages } = await req.json();
  console.log('messages', messages);

  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      {
        role: "system",
        content: "Basically you are a robot that helps with user's daily task, so you have to be friendly. From the input below predict how long will it take to finish the task in hours. Just give the numbers dont add any words on it.",
      },
      ...messages,
    ],
  });

  // OpenAI token usage
  // const promptCost = response.usage.prompt_tokens / 1_000_000 * 0.15; // example pricing
  // const completionCost = response.usage.completion_tokens / 1_000_000 * 0.60;
  const responseBody = JSON.stringify(response);
  
  return new Response(responseBody, {
    headers: {
      'Content-Type': 'application/json',
    },
  });
}
