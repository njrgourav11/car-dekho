import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { Car } from "../../types";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    const filePath = path.join(process.cwd(), "data", "cars.json");
    const fileData = fs.readFileSync(filePath, "utf8");
    const cars: Car[] = JSON.parse(fileData);

    if (id) {
      const car = cars.find((c) => c.id === id);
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

    let filteredCars = cars;

    if (query) {
      filteredCars = filteredCars.filter(
        (c) =>
          c.make.toLowerCase().includes(query) ||
          c.model.toLowerCase().includes(query) ||
          c.features.some((f) => f.toLowerCase().includes(query))
      );
    }

    if (make && make !== "all") {
      filteredCars = filteredCars.filter(
        (c) => c.make.toLowerCase() === make.toLowerCase()
      );
    }

    if (fuelType && fuelType !== "all") {
      filteredCars = filteredCars.filter(
        (c) => c.fuelType.toLowerCase() === fuelType.toLowerCase()
      );
    }

    if (type && type !== "all") {
      filteredCars = filteredCars.filter(
        (c) => c.type.toLowerCase() === type.toLowerCase()
      );
    }

    if (maxPrice) {
      filteredCars = filteredCars.filter((c) => c.price <= maxPrice);
    }

    return NextResponse.json(filteredCars);
  } catch (error) {
    console.error("Error in /api/cars:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
