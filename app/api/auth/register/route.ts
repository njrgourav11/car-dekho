import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import connectDB from "../../../../lib/db";
import UserModel from "../../../../models/User";
import { hashPassword, signJwt } from "../../../../lib/auth";

export async function POST(request: Request) {
  try {
    await connectDB();
    const { email, password, name } = await request.json();

    if (!email || !password || !name) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const existingUser = await UserModel.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return NextResponse.json({ error: "User already exists" }, { status: 400 });
    }

    const passwordHash = hashPassword(password);
    const newUser = await UserModel.create({
      email: email.toLowerCase(),
      passwordHash,
      name,
    });

    const token = signJwt({ email: newUser.email, name: newUser.name });

    const cookieStore = await cookies();
    cookieStore.set("session", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 86400, // 1 day
      path: "/",
    });

    return NextResponse.json({
      success: true,
      user: {
        email: newUser.email,
        name: newUser.name,
      },
    });
  } catch (error) {
    console.error("Error in register:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
