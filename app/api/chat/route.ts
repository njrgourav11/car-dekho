import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { Car } from "../../types";

export async function POST(request: Request) {
  try {
    const { message } = await request.json();
    if (!message || typeof message !== "string") {
      return NextResponse.json({ error: "Invalid message" }, { status: 400 });
    }

    const query = message.toLowerCase().trim();

    // Load database
    const filePath = path.join(process.cwd(), "data", "cars.json");
    const fileData = fs.readFileSync(filePath, "utf8");
    const cars: Car[] = JSON.parse(fileData);

    let responseText = "";

    // 1. Detect Comparison Queries (e.g. "compare X and Y", "X vs Y")
    const matchedCarsForCompare: Car[] = [];
    cars.forEach((car) => {
      const carName = `${car.make} ${car.model}`.toLowerCase();
      // Check if query contains the model or make + model
      if (query.includes(car.model.toLowerCase()) || (query.includes(car.make.toLowerCase()) && query.includes(car.model.toLowerCase()))) {
        if (!matchedCarsForCompare.some(c => c.id === car.id)) {
          matchedCarsForCompare.push(car);
        }
      }
    });

    // If query has "vs" or "compare" and we found matches, do a comparison
    if ((query.includes("vs") || query.includes("compare") || query.includes("difference")) && matchedCarsForCompare.length >= 2) {
      const [c1, c2] = matchedCarsForCompare.slice(0, 2);
      
      responseText = `### Comparison: **${c1.make} ${c1.model}** vs **${c2.make} ${c2.model}**\n\n`;
      responseText += `Here is a side-by-side comparison to help you choose:\n\n`;
      
      responseText += `| Feature | ${c1.model} (${c1.variant}) | ${c2.model} (${c2.variant}) | Winner |\n`;
      responseText += `| :--- | :--- | :--- | :--- |\n`;
      responseText += `| **Price** | $${c1.price.toLocaleString()} | $${c2.price.toLocaleString()} | ${c1.price < c2.price ? c1.model : c2.model} (Cheaper) |\n`;
      responseText += `| **Fuel Type** | ${c1.fuelType} | ${c2.fuelType} | - |\n`;
      responseText += `| **Horsepower** | ${c1.specs.horsepower} HP | ${c2.specs.horsepower} HP | ${c1.specs.horsepower > c2.specs.horsepower ? c1.model : c2.model} |\n`;
      responseText += `| **0-60 mph** | ${c1.specs.acceleration} | ${c2.specs.acceleration} | ${parseFloat(c1.specs.acceleration) < parseFloat(c2.specs.acceleration) ? c1.model : c2.model} |\n`;
      responseText += `| **Seating** | ${c1.specs.seating} seats | ${c2.specs.seating} seats | ${c1.specs.seating > c2.specs.seating ? c1.model : (c1.specs.seating === c2.specs.seating ? "Tie" : c2.model)} |\n`;
      responseText += `| **Cargo Space** | ${c1.specs.cargo} cu ft | ${c2.specs.cargo} cu ft | ${c1.specs.cargo > c2.specs.cargo ? c1.model : c2.model} |\n`;
      responseText += `| **Safety Rating** | ${c1.specs.safety}/5 Stars | ${c2.specs.safety}/5 Stars | ${c1.specs.safety > c2.specs.safety ? c1.model : (c1.specs.safety === c2.specs.safety ? "Tie" : c2.model)} |\n\n`;

      responseText += `#### Rating Breakdown (out of 10)\n`;
      responseText += `- **Performance**: ${c1.model} (${c1.scores.performance}) vs ${c2.model} (${c2.scores.performance})\n`;
      responseText += `- **Comfort**: ${c1.model} (${c1.scores.comfort}) vs ${c2.model} (${c2.scores.comfort})\n`;
      responseText += `- **Value**: ${c1.model} (${c1.scores.value}) vs ${c2.model} (${c2.scores.value})\n`;
      responseText += `- **Technology**: ${c1.model} (${c1.scores.tech}) vs ${c2.model} (${c2.scores.tech})\n\n`;

      responseText += `#### Key Summary:\n`;
      if (c1.scores.performance > c2.scores.performance && c1.scores.tech > c2.scores.tech) {
        responseText += `* **${c1.make} ${c1.model}** is the stronger choice for performance and tech-oriented drivers.\n`;
      }
      if (c2.scores.performance > c1.scores.performance && c2.scores.tech > c1.scores.tech) {
        responseText += `* **${c2.make} ${c2.model}** is the stronger choice for performance and tech-oriented drivers.\n`;
      }
      if (c1.scores.comfort > c2.scores.comfort && c1.scores.safety >= c2.scores.safety) {
        responseText += `* **${c1.make} ${c1.model}** offers a more comfortable and secure ride.\n`;
      }
      if (c2.scores.comfort > c1.scores.comfort && c2.scores.safety >= c1.scores.safety) {
        responseText += `* **${c2.make} ${c2.model}** offers a more comfortable and secure ride.\n`;
      }
      if (c1.price < c2.price - 10000) {
        responseText += `* **${c1.make} ${c1.model}** provides a substantial financial saving of $${(c2.price - c1.price).toLocaleString()}.\n`;
      } else if (c2.price < c1.price - 10000) {
        responseText += `* **${c2.make} ${c2.model}** provides a substantial financial saving of $${(c1.price - c2.price).toLocaleString()}.\n`;
      }
      
      responseText += `\nWould you like me to add either of these to your shortlist comparison dashboard?`;
      return NextResponse.json({ text: responseText });
    }

    // 2. Single Car Detail Queries (e.g. "tell me about Model Y", "Prius specs")
    const matchedSingleCar = cars.find((car) => {
      const carName = `${car.make} ${car.model}`.toLowerCase();
      return query.includes(car.model.toLowerCase()) || (query.includes(car.make.toLowerCase()) && query.includes(car.model.toLowerCase()));
    });

    if (matchedSingleCar && (query.includes("detail") || query.includes("tell me") || query.includes("spec") || query.includes("review") || query.includes("about") || query.includes("what is"))) {
      const car = matchedSingleCar;
      responseText = `### **${car.make} ${car.model}** (${car.variant})\n`;
      responseText += `**Base Price:** $${car.price.toLocaleString()} | **Type:** ${car.type} | **Fuel:** ${car.fuelType}\n\n`;
      
      responseText += `#### Specifications:\n`;
      responseText += `- **Engine/Power:** ${car.specs.horsepower} HP\n`;
      responseText += `- **Acceleration (0-60 mph):** ${car.specs.acceleration}\n`;
      responseText += `- **Seating Capacity:** ${car.specs.seating} passengers\n`;
      responseText += `- **Cargo Space:** ${car.specs.cargo} cu ft\n`;
      responseText += `- **Fuel Economy/Range:** ${car.specs.mileage}\n`;
      responseText += `- **Safety Rating:** ${car.specs.safety}/5 Stars NHTSA\n\n`;

      responseText += `#### Pros and Cons (aggregated from reviews):\n`;
      responseText += `**Pros:**\n`;
      car.sentiment.positives.forEach((pos) => {
        responseText += `- 👍 ${pos}\n`;
      });
      responseText += `\n**Cons:**\n`;
      car.sentiment.negatives.forEach((neg) => {
        responseText += `- 👎 ${neg}\n`;
      });

      responseText += `\nWould you like to add the ${car.model} to your shortlist?`;
      return NextResponse.json({ text: responseText });
    }

    // 3. Search and Filtering Queries
    // Detect Budget
    let budgetFilter: number | null = null;
    const underMatch = query.match(/under\s*\$?\s*(\d+)\s*k/i) || query.match(/under\s*\$?\s*(\d{4,6})/i);
    const budgetKeywordMatch = query.includes("budget") || query.includes("cheap") || query.includes("affordable");

    if (underMatch) {
      const value = parseInt(underMatch[1]);
      budgetFilter = value < 1000 ? value * 1000 : value;
    } else if (query.includes("under 30k") || query.includes("below 30k")) {
      budgetFilter = 30000;
    } else if (query.includes("under 50k") || query.includes("below 50k")) {
      budgetFilter = 50000;
    } else if (query.includes("under 80k") || query.includes("below 80k")) {
      budgetFilter = 80000;
    }

    // Detect Seating
    let seatingFilter: number | null = null;
    if (query.includes("7 seat") || query.includes("7-seat") || query.includes("third row") || query.includes("3 row") || query.includes("3-row")) {
      seatingFilter = 7;
    } else if (query.includes("5 seat") || query.includes("5-seat")) {
      seatingFilter = 5;
    }

    // Detect Fuel Type
    let fuelFilter: string | null = null;
    if (query.includes("electric") || query.includes("ev") || query.includes("battery")) {
      fuelFilter = "Electric";
    } else if (query.includes("hybrid") || query.includes("phev")) {
      fuelFilter = "Hybrid";
    } else if (query.includes("petrol") || query.includes("gas") || query.includes("diesel")) {
      fuelFilter = "Petrol";
    }

    // Detect Category
    let categoryFilter: string | null = null;
    if (query.includes("suv") || query.includes("crossover")) {
      categoryFilter = "SUV";
    } else if (query.includes("sedan") || query.includes("saloon")) {
      categoryFilter = "Sedan";
    } else if (query.includes("hatchback") || query.includes("hatch")) {
      categoryFilter = "Hatchback";
    } else if (query.includes("truck") || query.includes("pickup") || query.includes("utility")) {
      categoryFilter = "Pickup";
    }

    // Filter Cars
    let matches = cars;
    if (budgetFilter) matches = matches.filter((c) => c.price <= budgetFilter!);
    if (seatingFilter) matches = matches.filter((c) => c.specs.seating >= seatingFilter!);
    if (fuelFilter) matches = matches.filter((c) => c.fuelType === fuelFilter);
    if (categoryFilter) matches = matches.filter((c) => c.type === categoryFilter);

    if (matches.length > 0 && (budgetFilter || seatingFilter || fuelFilter || categoryFilter)) {
      responseText = `I found **${matches.length}** cars matching your criteria:\n\n`;
      matches.forEach((car) => {
        responseText += `- **${car.make} ${car.model}** (${car.fuelType} ${car.type}) - **$${car.price.toLocaleString()}**\n`;
        responseText += `  *Specs: ${car.specs.seating} seats, ${car.specs.horsepower} HP, ${car.specs.safety}⭐ Safety. Key: ${car.features.slice(0, 3).join(", ")}*\n`;
      });
      responseText += `\nWould you like to narrow these down by adding any to your shortlist, or compare them directly?`;
      return NextResponse.json({ text: responseText });
    }

    // 4. Fallback Recommendations based on use case / priority
    if (query.includes("family")) {
      const familyCars = cars.filter(c => c.useCases.includes("Family")).sort((a,b) => b.scores.safety - a.scores.safety);
      responseText = `### Recommended for **Families**:\n\n`;
      responseText += `Families prioritize space, safety, and comfort. Here are the top family picks:\n\n`;
      familyCars.slice(0, 3).forEach((car) => {
        responseText += `1. **${car.make} ${car.model}** ($${car.price.toLocaleString()})\n`;
        responseText += `   - **Why:** ${car.specs.seating} seats, massive ${car.specs.cargo} cu ft cargo space, and a top ${car.specs.safety}/5 safety rating.\n`;
        responseText += `   - **Highlight:** ${car.features.includes("3-Row Seating") ? "Has 3-row seating." : ""} ${car.features.slice(0, 3).join(", ")}.\n\n`;
      });
      responseText += `Would you like me to compare any of these side-by-side?`;
      return NextResponse.json({ text: responseText });
    }

    if (query.includes("commute") || query.includes("mileage") || query.includes("efficient") || query.includes("saver")) {
      const commuterCars = cars.filter(c => c.useCases.includes("Commute")).sort((a,b) => b.scores.value - a.scores.value);
      responseText = `### Recommended for **Daily Commuters**:\n\n`;
      responseText += `Commuters prioritize fuel savings, parking agility, and daily comfort. Here are the top efficiency picks:\n\n`;
      commuterCars.slice(0, 3).forEach((car) => {
        responseText += `1. **${car.make} ${car.model}** ($${car.price.toLocaleString()})\n`;
        responseText += `   - **Efficiency:** ${car.specs.mileage}\n`;
        responseText += `   - **Why:** Rated ${car.scores.value}/10 for value. Zippy, comfortable, and cheap to run.\n\n`;
      });
      responseText += `Would you like to shortlist these and compare their monthly costs?`;
      return NextResponse.json({ text: responseText });
    }

    if (query.includes("offroad") || query.includes("adventure") || query.includes("camping")) {
      const adventureCars = cars.filter(c => c.useCases.includes("Adventure"));
      responseText = `### Recommended for **Adventure & Outdoor Utility**:\n\n`;
      responseText += `For trails, camping, and snowy conditions, AWD/4WD and rugged specs are key:\n\n`;
      adventureCars.slice(0, 3).forEach((car) => {
        responseText += `1. **${car.make} ${car.model}** ($${car.price.toLocaleString()})\n`;
        responseText += `   - **Capability:** Equipped with ${car.features.find(f => f.includes("WD") || f.includes("AWD") || f.includes("Off-Road")) || "AWD/4WD"}.\n`;
        responseText += `   - **Specs:** ${car.specs.horsepower} HP, ${car.specs.cargo} cu ft cargo space.\n\n`;
      });
      responseText += `Let me know if you want to inspect the details of the Jeep Wrangler or Subaru Outback!`;
      return NextResponse.json({ text: responseText });
    }

    // 5. Default General Response
    responseText = `Hello! I'm your **DriveDecision Advisor**. I can help you cut through the noise and build your perfect car shortlist.\n\n`;
    responseText += `Here is what you can ask me:\n`;
    responseText += `- **Compare models:** "Compare RAV4 and Model Y" or "Telluride vs Outback"\n`;
    responseText += `- **Filter by requirements:** "Electric SUV under $50k" or "Cars with 7 seats"\n`;
    responseText += `- **Analyze specific cars:** "Tell me about the Toyota Prius" or "Pros and cons of Jeep Wrangler"\n`;
    responseText += `- **Find cars by lifestyle:** "What are the best cars for a long commute?" or "Best cars for camping"\n\n`;
    responseText += `What kind of car needs are you thinking about today?`;

    return NextResponse.json({ text: responseText });
  } catch (error) {
    console.error("Error in /api/chat:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
