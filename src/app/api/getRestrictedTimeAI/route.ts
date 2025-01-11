import { OpenAI } from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || '',
});

export async function POST(req: Request, res: Response) {

  const { prompt } = await req.json();
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      store: true,
      messages: [
          {"role": "user", "content": "write a haiku about ai"}
      ]
    });
    console.log(response.choices[0].message)
    return Response.json({john: 'John Doe'}) 
  } catch (error) {
     return Response.json(
      { message: "OpenAi Problem" },
      { status: 500 })
  }
}
