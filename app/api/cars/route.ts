import { NextResponse } from "next/server";
import connectDB from "../../../lib/db";
import CarModel from "../../../models/Car";

export async function GET(request: Request) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (id) {
      const car = await CarModel.findOne({ id });
      if (!car) {
        return NextResponse.json({ error: "Car not found" }, { status: 404 });
      }
      return NextResponse.json(car);
    }

    const query = searchParams.get("q")?.toLowerCase() || "";
    const make = searchParams.get("make");
    const fuelType = searchParams.get("fuelType");
    const type = searchParams.get("type");
    const maxPrice = searchParams.get("maxPrice") ? Number(searchParams.get("maxPrice")) : null;

    let filter: any = {};

    if (query) {
      filter.$or = [
        { make: { $regex: query, $options: "i" } },
        { model: { $regex: query, $options: "i" } },
        { features: { $regex: query, $options: "i" } },
      ];
    }

    if (make && make !== "all") {
      filter.make = { $regex: new RegExp(`^${make}$`, "i") };
    }

    if (fuelType && fuelType !== "all") {
      filter.fuelType = { $regex: new RegExp(`^${fuelType}$`, "i") };
    }

    if (type && type !== "all") {
      filter.type = { $regex: new RegExp(`^${type}$`, "i") };
    }

    if (maxPrice) {
      filter.price = { $lte: maxPrice };
    }

    const cars = await CarModel.find(filter);
    return NextResponse.json(cars);
  } catch (error) {
    console.error("Error in /api/cars:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
