import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { Shortlist } from "../../types";

// Helper to generate a random 8-character ID
function generateId(): string {
  return Math.random().toString(36).substring(2, 10);
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    const filePath = path.join(process.cwd(), "data", "shortlists.json");
    if (!fs.existsSync(filePath)) {
      return NextResponse.json({});
    }

    const fileData = fs.readFileSync(filePath, "utf8");
    const shortlists = JSON.parse(fileData);

    if (id) {
      const shortlist = shortlists[id];
      if (!shortlist) {
        return NextResponse.json({ error: "Shortlist not found" }, { status: 404 });
      }
      return NextResponse.json(shortlist);
    }

    // Return all shortlists if no ID provided
    return NextResponse.json(shortlists);
  } catch (error) {
    console.error("Error retrieving shortlist:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, carIds } = body;

    if (!name || !Array.isArray(carIds)) {
      return NextResponse.json({ error: "Missing name or carIds array" }, { status: 400 });
    }

    const filePath = path.join(process.cwd(), "data", "shortlists.json");
    let shortlists: Record<string, Shortlist> = {};

    if (fs.existsSync(filePath)) {
      const fileData = fs.readFileSync(filePath, "utf8");
      try {
        shortlists = JSON.parse(fileData);
      } catch (e) {
        shortlists = {};
      }
    }

    const id = generateId();
    const newShortlist: Shortlist = {
      id,
      name,
      carIds,
      createdAt: new Date().toISOString(),
    };

    shortlists[id] = newShortlist;
    fs.writeFileSync(filePath, JSON.stringify(shortlists, null, 2), "utf8");

    return NextResponse.json(newShortlist);
  } catch (error) {
    console.error("Error saving shortlist:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
