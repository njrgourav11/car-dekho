import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import connectDB from "../../../lib/db";
import ShortlistModel from "../../../models/Shortlist";
import { getAuthenticatedUser } from "../../../lib/auth";

function generateId(): string {
  return Math.random().toString(36).substring(2, 10);
}

export async function GET(request: Request) {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (id) {
      const shortlist = await ShortlistModel.findOne({ id });
      if (!shortlist) {
        return NextResponse.json({ error: "Shortlist not found" }, { status: 404 });
      }
      return NextResponse.json(shortlist);
    }

    // Otherwise, retrieve the list of shortlists for the logged-in user
    const cookieStore = await cookies();
    const token = cookieStore.get("session")?.value;
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await getAuthenticatedUser(token);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const shortlists = await ShortlistModel.find({ userId: user.email }).sort({
      createdAt: -1,
    });
    return NextResponse.json(shortlists);
  } catch (error) {
    console.error("Error retrieving shortlists:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    await connectDB();

    const cookieStore = await cookies();
    const token = cookieStore.get("session")?.value;
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await getAuthenticatedUser(token);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { name, carIds } = body;

    if (!name || !Array.isArray(carIds)) {
      return NextResponse.json({ error: "Missing name or carIds array" }, { status: 400 });
    }

    const id = generateId();
    const newShortlist = await ShortlistModel.create({
      id,
      userId: user.email,
      name,
      carIds,
      createdAt: new Date(),
    });

    return NextResponse.json(newShortlist);
  } catch (error) {
    console.error("Error saving shortlist:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
