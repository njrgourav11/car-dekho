import { NextResponse } from "next/server";
import connectDB from "../../../lib/db";
import CarModel from "../../../models/Car";

export async function POST(request: Request) {
  try {
    await connectDB();
    const body = await request.json();
    const { message, messages } = body;

    let chatMessages = [];
    if (messages && Array.isArray(messages)) {
      // Clean and map messages history to fit OpenAI/Groq structures
      chatMessages = messages.map((msg) => ({
        role: msg.role === "user" ? "user" : "assistant",
        content: msg.content,
      }));
    } else if (message && typeof message === "string") {
      chatMessages = [{ role: "user", content: message }];
    } else {
      return NextResponse.json({ error: "Invalid query payload" }, { status: 400 });
    }

    // Fetch the list of cars from MongoDB to supply as context
    const cars = await CarModel.find({});
    const carDataString = JSON.stringify(
      cars.map((c) => ({
        id: c.id,
        make: c.make,
        model: c.model,
        variant: c.variant,
        price: `${c.price} Lakhs INR`,
        type: c.type,
        fuelType: c.fuelType,
        specs: c.specs,
        features: c.features,
        useCases: c.useCases,
        values: c.values,
        scores: c.scores,
        sentiment: c.sentiment,
      })),
      null,
      2
    );

    const groqApiKey = process.env.GROQ_API_KEY;
    if (!groqApiKey) {
      return NextResponse.json(
        { error: "Groq API Key not configured in environment variables" },
        { status: 500 }
      );
    }

    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${groqApiKey}`,
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: [
          {
            role: "system",
            content: `You are an expert Car Search & Recommendation assistant for the Indian car market, representing "DriveDecision" (a premium helper powered by CarDekho data).
You have access to the following dataset of cars. If a user asks about a car present in this dataset, prioritize using these exact specs and prices. However, if a user asks about a car NOT in this dataset (e.g. Suzuki Baleno, Honda Civic, or others), you are ALLOWED and ENCOURAGED to use your general knowledge to provide accurate specifications, estimated Indian market pricing (in INR Lakhs), safety ratings, and descriptions for that car, while politely noting that it is not in our local shortlist comparison database index.

CAR DATASET:
${carDataString}

GUIDELINES:
1. Always display car prices in INR (Indian Rupees) in Lakhs format (e.g. ₹15.98 Lakh).
2. Format all responses cleanly using Markdown:
   - For comparisons between cars (e.g. "compare Creta and Nexon"), use Markdown tables to display side-by-side specs and score differences.
   - For listing multiple recommendations, use bulleted lists.
   - List pros and cons using 👍 and 👎.
3. Be direct, helpful, and concise. Highlight safety Global NCAP ratings, fuel economy, comfort, and performance scores out of 10.
4. If a user asks about a car not in our dataset, feel free to describe it using your pre-trained knowledge (specs, NCAP safety, prices), but note that it is not in our local catalog index and offer similar alternatives from our database.`,
          },
          ...chatMessages,
        ],
        temperature: 0.2,
        max_tokens: 1500,
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error("Groq API error response:", errText);
      return NextResponse.json(
        { error: "Failed to communicate with Groq AI" },
        { status: 500 }
      );
    }

    const resData = await response.json();
    const replyText = resData.choices[0].message.content;

    return NextResponse.json({ text: replyText });
  } catch (error) {
    console.error("Error in /api/chat:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
