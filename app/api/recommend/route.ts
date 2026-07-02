import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { Car, UserPreferences, RecommendationResult } from "../../types";

export async function POST(request: Request) {
  try {
    const preferences: UserPreferences = await request.json();
    const { useCase, fuelType, budget, priority, seating } = preferences;

    const filePath = path.join(process.cwd(), "data", "cars.json");
    const fileData = fs.readFileSync(filePath, "utf8");
    const cars: Car[] = JSON.parse(fileData);

    const recommendations: RecommendationResult[] = cars.map((car) => {
      let score = 0;
      const reasons: string[] = [];

      // 1. Budget Score (Max 25 pts)
      let budgetScore = 0;
      if (budget === "under-30k") {
        if (car.price <= 30000) {
          budgetScore = 25;
          reasons.push(`Highly affordable choice under $30k (Price: $${car.price.toLocaleString()})`);
        } else if (car.price <= 35000) {
          budgetScore = 15;
          reasons.push(`Slightly above your $30k budget (Price: $${car.price.toLocaleString()})`);
        } else {
          budgetScore = 2;
        }
      } else if (budget === "30k-50k") {
        if (car.price >= 30000 && car.price <= 50000) {
          budgetScore = 25;
          reasons.push(`Right in your $30k-$50k sweet spot (Price: $${car.price.toLocaleString()})`);
        } else if (car.price < 30000) {
          budgetScore = 20;
          reasons.push(`Under budget, saving you money (Price: $${car.price.toLocaleString()})`);
        } else if (car.price <= 58000) {
          budgetScore = 10;
          reasons.push(`Slightly exceeds your $50k cap (Price: $${car.price.toLocaleString()})`);
        }
      } else if (budget === "50k-80k") {
        if (car.price >= 50000 && car.price <= 80000) {
          budgetScore = 25;
          reasons.push(`Fits your premium budget of $50k-$80k (Price: $${car.price.toLocaleString()})`);
        } else if (car.price < 50000 && car.price >= 40000) {
          budgetScore = 18;
          reasons.push(`Below your $50k budget floor, providing value (Price: $${car.price.toLocaleString()})`);
        } else if (car.price > 80000 && car.price <= 90000) {
          budgetScore = 8;
          reasons.push(`Premium price slightly over $80k (Price: $${car.price.toLocaleString()})`);
        }
      } else if (budget === "luxury") {
        if (car.price >= 80000) {
          budgetScore = 25;
          reasons.push(`Luxury class vehicle (Price: $${car.price.toLocaleString()})`);
        } else if (car.price >= 60000) {
          budgetScore = 18;
          reasons.push(`High-end vehicle near your luxury expectations (Price: $${car.price.toLocaleString()})`);
        } else {
          budgetScore = 5;
        }
      }
      score += budgetScore;

      // 2. Use Case Score (Max 20 pts)
      let useCaseScore = 5;
      if (car.useCases.includes(useCase)) {
        useCaseScore = 20;
        reasons.push(`Excellent match for your primary use case: ${useCase}`);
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
          reasons.push(`Outstanding safety rating: ${car.specs.safety}/5 stars (Safety Score: ${priorityValue}/10)`);
        }
      } else if (priority === "Technology") {
        priorityValue = car.scores.tech;
        priorityScore = priorityValue * 2;
        if (priorityValue >= 9.0) {
          reasons.push(`Leading-edge technology features (Tech Score: ${priorityValue}/10)`);
        }
      } else if (priority === "Fuel Efficiency") {
        priorityValue = car.scores.value; // using value score as proxy or checking MPG/range
        priorityScore = priorityValue * 2;
        reasons.push(`Highly optimized for fuel efficiency and range: ${car.specs.mileage}`);
      } else if (priority === "Performance") {
        priorityValue = car.scores.performance;
        priorityScore = priorityValue * 2;
        if (priorityValue >= 8.5) {
          reasons.push(`Thrilling performance: ${car.specs.horsepower} HP, 0-60 in ${car.specs.acceleration}`);
        }
      } else if (priority === "Comfort") {
        priorityValue = car.scores.comfort;
        priorityScore = priorityValue * 2;
        if (priorityValue >= 9.0) {
          reasons.push(`Luxurious comfort and top-tier ride quality (Comfort Score: ${priorityValue}/10)`);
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
          reasons.push(`Slightly larger seating capacity (${seats} seats) than requested`);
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
        matchReasons: reasons.slice(0, 3) // Return top 3 reasons
      };
    });

    // Sort by match score descending
    const sortedRecommendations = recommendations.sort((a, b) => b.matchScore - a.matchScore);

    return NextResponse.json(sortedRecommendations);
  } catch (error) {
    console.error("Error in /api/recommend:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
