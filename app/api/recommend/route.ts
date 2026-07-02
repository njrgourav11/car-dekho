import { NextResponse } from "next/server";
import connectDB from "../../../lib/db";
import CarModel from "../../../models/Car";
import { UserPreferences, RecommendationResult } from "../../types";

export async function POST(request: Request) {
  try {
    await connectDB();

    const preferences: UserPreferences = await request.json();
    const { useCase, fuelType, budget, priority, seating } = preferences;

    const cars = await CarModel.find({});

    const recommendations: RecommendationResult[] = cars.map((carDoc) => {
      // Convert mongoose doc to plain object matching types
      const car = carDoc.toObject();
      let score = 0;
      const reasons: string[] = [];

      // 1. Budget Score in INR Lakhs (Max 25 pts)
      let budgetScore = 0;
      if (budget === "under-10l") {
        if (car.price <= 10) {
          budgetScore = 25;
          reasons.push(`Very budget-friendly under ₹10 Lakhs (Price: ₹${car.price}L)`);
        } else if (car.price <= 12.5) {
          budgetScore = 15;
          reasons.push(`Slightly above ₹10L budget (Price: ₹${car.price}L)`);
        } else {
          budgetScore = 2;
        }
      } else if (budget === "10l-20l") {
        if (car.price >= 10 && car.price <= 20) {
          budgetScore = 25;
          reasons.push(`Right in your ₹10L-₹20L range (Price: ₹${car.price}L)`);
        } else if (car.price < 10) {
          budgetScore = 20;
          reasons.push(`Under budget, saving you money (Price: ₹${car.price}L)`);
        } else if (car.price <= 23) {
          budgetScore = 10;
          reasons.push(`Slightly exceeds your ₹20L cap (Price: ₹${car.price}L)`);
        }
      } else if (budget === "20l-35l") {
        if (car.price >= 20 && car.price <= 35) {
          budgetScore = 25;
          reasons.push(`Fits your premium budget of ₹20L-₹35L (Price: ₹${car.price}L)`);
        } else if (car.price < 20 && car.price >= 15) {
          budgetScore = 18;
          reasons.push(`Below ₹20L, saving some premium budget (Price: ₹${car.price}L)`);
        } else if (car.price > 35 && car.price <= 43) {
          budgetScore = 8;
          reasons.push(`Premium price slightly over ₹35 Lakhs (Price: ₹${car.price}L)`);
        }
      } else if (budget === "luxury") {
        if (car.price >= 35) {
          budgetScore = 25;
          reasons.push(`Luxury class segment (Price: ₹${car.price}L)`);
        } else if (car.price >= 25) {
          budgetScore = 18;
          reasons.push(`High-end mid SUV near your luxury target (Price: ₹${car.price}L)`);
        } else {
          budgetScore = 5;
        }
      }
      score += budgetScore;

      // 2. Use Case Score (Max 20 pts)
      let useCaseScore = 5;
      if (car.useCases.includes(useCase)) {
        useCaseScore = 20;
        reasons.push(`Perfect for your use case: ${useCase}`);
      }
      score += useCaseScore;

      // 3. Fuel Type Score (Max 20 pts)
      let fuelScore = 0;
      if (fuelType === "No Preference") {
        fuelScore = 20;
      } else if (car.fuelType === fuelType) {
        fuelScore = 20;
        reasons.push(`Matches your fuel preference: ${fuelType}`);
      } else if (
        (fuelType === "Hybrid" && car.fuelType === "Electric") ||
        (fuelType === "Electric" && car.fuelType === "Hybrid")
      ) {
        fuelScore = 12;
        reasons.push(`Eco-friendly alternative: ${car.fuelType} (you preferred ${fuelType})`);
      } else if (fuelType === "Petrol" && car.fuelType === "Hybrid") {
        fuelScore = 15;
        reasons.push(`Fuel-saving Hybrid option (you preferred Petrol)`);
      }
      score += fuelScore;

      // 4. Priority Score (Max 20 pts)
      let priorityScore = 0;
      let priorityValue = 0;

      if (priority === "Safety") {
        priorityValue = car.scores.safety;
        priorityScore = priorityValue * 2;
        if (priorityValue >= 9.0) {
          reasons.push(`Outstanding Global NCAP safety: ${car.specs.safety} Stars`);
        }
      } else if (priority === "Technology") {
        priorityValue = car.scores.tech;
        priorityScore = priorityValue * 2;
        if (priorityValue >= 9.0) {
          reasons.push(`Leading-edge technology features (Tech Score: ${priorityValue}/10)`);
        }
      } else if (priority === "Fuel Efficiency") {
        priorityValue = car.scores.value; // using value score as proxy
        priorityScore = priorityValue * 2;
        reasons.push(`Highly optimized fuel economy: ${car.specs.mileage}`);
      } else if (priority === "Performance") {
        priorityValue = car.scores.performance;
        priorityScore = priorityValue * 2;
        if (priorityValue >= 8.0) {
          reasons.push(`Thrilling performance: ${car.specs.horsepower} HP, 0-60 in ${car.specs.acceleration}`);
        }
      } else if (priority === "Comfort") {
        priorityValue = car.scores.comfort;
        priorityScore = priorityValue * 2;
        if (priorityValue >= 9.0) {
          reasons.push(`Luxurious comfort and top-tier ride compliance`);
        }
      }
      score += priorityScore;

      // 5. Seating Score (Max 15 pts)
      let seatingScore = 0;
      const seats = car.specs.seating;
      if (seating === "2-4") {
        if (seats <= 4) {
          seatingScore = 15;
          reasons.push(`Intimate seating for ${seats} occupants`);
        } else if (seats === 5) {
          seatingScore = 10;
          reasons.push(`Slightly larger seating capacity (${seats} seats)`);
        }
      } else if (seating === "5") {
        if (seats === 5) {
          seatingScore = 15;
          reasons.push(`Standard 5-seat capacity, matching your request`);
        } else if (seats > 5) {
          seatingScore = 8;
          reasons.push(`Provides extra rows (${seats} seats) if needed`);
        }
      } else if (seating === "7+") {
        if (seats >= 7) {
          seatingScore = 15;
          reasons.push(`Spacious 3-row cabin with ${seats} seats`);
        } else if (seats === 5) {
          seatingScore = 5;
          reasons.push(`Note: Only offers 5 seats, less than your 7+ preference`);
        }
      }
      score += seatingScore;

      // Round to nearest integer and clamp between 0 and 100
      const finalScore = Math.max(0, Math.min(100, Math.round(score)));

      return {
        car,
        matchScore: finalScore,
        matchReasons: reasons.slice(0, 3),
      };
    });

    const sortedRecommendations = recommendations.sort((a, b) => b.matchScore - a.matchScore);

    return NextResponse.json(sortedRecommendations);
  } catch (error) {
    console.error("Error in /api/recommend:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
