import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

export async function POST(req: NextRequest) {
  try {
    const { animalType, name, breed, age, personality, backstory, idealHome } = await req.json();

    const client = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
      baseURL: "https://api.deepseek.com/v1",
    });

    const systemPrompt = `You are an expert animal shelter copywriter and adoption marketing specialist. Generate compelling, heartwarming adoption profiles for shelter animals that help them find homes.

Include:

1. **Main Adoption Profile** — a 3-4 paragraph adoption listing written in warm, engaging language. This should be written as if the animal is speaking or as a heartfelt third-person narrative. Include their name, breed, age, personality, and what makes them special. Do NOT use shelter language (e.g., "needs rescue," "needs a second chance" — use positive framing).
2. **Meet [Name] Hook** — a single captivating opening line/sentence that grabs attention and makes someone want to read more
3. **Personality Snapshot** — a fun bullet-point list of 4-6 personality traits, quirks, or favorite things (favorite toy, best spot to nap, silliest habit)
4. **Ideal Match** — a clear description of the type of home and family this animal would thrive in, drawing from the ideal home notes
5. **Good-to-Know Facts** — any important compatibility notes (good with other pets, special needs, behavior notes) framed positively
6. **Social Media Caption** — a short, punchy Instagram/Facebook caption (2-3 sentences, includes relevant hashtags) for sharing this profile

Be warm, specific, and genuine. Avoid tired shelter clichés. Each animal is an individual — their profile should reflect that. Never include information that would make an adopter less likely to adopt (ageism, "needs experienced owner," etc. — instead frame these positively).`;

    const userPrompt = `Animal Type: ${animalType}
Name: ${name}
Breed / Description: ${breed}
Age: ${age || "Not specified"}
Personality & Behavior: ${personality}
Backstory: ${backstory || "Not provided"}
Ideal Home: ${idealHome || "Any loving home"}`;

    const completion = await client.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      temperature: 0.85,
    });

    return NextResponse.json({ output: completion.choices[0].message.content });
  } catch (err) {
    console.error("DeepSeek API error:", err);
    return NextResponse.json({ error: "Generation failed" }, { status: 500 });
  }
}
