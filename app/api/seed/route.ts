import { NextResponse } from "next/server";
import connectDB from "../../../lib/db";
import CarModel from "../../../models/Car";

const INDIAN_CARS = [
  {
    "id": "maruti-swift",
    "make": "Maruti Suzuki",
    "model": "Swift",
    "variant": "VXI MT",
    "price": 6.49,
    "type": "Hatchback",
    "fuelType": "Petrol",
    "image": "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=600&q=80",
    "specs": {
      "horsepower": 89,
      "acceleration": "11.6s",
      "seating": 5,
      "cargo": 265,
      "mileage": "22.38 kmpl",
      "safety": 3
    },
    "features": ["Power Windows", "SmartPlay Infotainment", "Dual Airbags", "ABS with EBD", "Hill Hold Assist"],
    "useCases": ["Commute", "Value"],
    "values": ["Fuel Efficiency", "Value"],
    "scores": {
      "performance": 7.0,
      "comfort": 7.5,
      "value": 9.5,
      "tech": 7.0,
      "safety": 6.5
    },
    "reviews": [
      {
        "rating": 5,
        "title": "King of Mileage",
        "content": "Swift has been my daily commuter in Bangalore. Consistently gives 20+ kmpl. Maintenance cost is virtually zero.",
        "author": "Rohan S."
      },
      {
        "rating": 4,
        "title": "Peppy hatchback but build quality is average",
        "content": "Engine is super silent and peppy in traffic. Suspension is good. Build quality is somewhat light compared to European hatchbacks.",
        "author": "Amit P."
      }
    ],
    "sentiment": {
      "positives": ["Excellent city mileage", "Low maintenance cost", "High resale value"],
      "negatives": ["Average sheet metal build quality", "Cabin noise at higher speeds"]
    }
  },
  {
    "id": "hyundai-creta",
    "make": "Hyundai",
    "model": "Creta",
    "variant": "SX Tech Petrol",
    "price": 15.98,
    "type": "SUV",
    "fuelType": "Petrol",
    "image": "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=600&q=80",
    "specs": {
      "horsepower": 113,
      "acceleration": "10.8s",
      "seating": 5,
      "cargo": 433,
      "mileage": "17.4 kmpl",
      "safety": 3
    },
    "features": ["Panoramic Sunroof", "10.25-inch Touchscreen", "ADARS Safety Suite", "Wireless Charging", "Ventilated Front Seats", "Bose Sound System"],
    "useCases": ["Commute", "Family"],
    "values": ["Technology", "Comfort"],
    "scores": {
      "performance": 7.8,
      "comfort": 9.2,
      "value": 8.5,
      "tech": 9.5,
      "safety": 7.5
    },
    "reviews": [
      {
        "rating": 5,
        "title": "A complete package SUV",
        "content": "The panoramic sunroof and Bose system feel super premium. Ventilated seats are a lifesaver in Delhi heat. Quiet cabin.",
        "author": "Vikram K."
      },
      {
        "rating": 4,
        "title": "Excellent comfort, fuel economy is average",
        "content": "Back seat comfort is the best in this segment. Infotainment is stellar. Getting about 12 kmpl in heavy city traffic.",
        "author": "Neha M."
      }
    ],
    "sentiment": {
      "positives": ["Feature-loaded interior", "Superb ride comfort", "Excellent sound insulation"],
      "negatives": ["Thirsty petrol engine in city", "ADAS can be aggressive in traffic"]
    }
  },
  {
    "id": "tata-nexon",
    "make": "Tata",
    "model": "Nexon",
    "variant": "Creative+ S Petrol",
    "price": 11.70,
    "type": "SUV",
    "fuelType": "Petrol",
    "image": "https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?auto=format&fit=crop&w=600&q=80",
    "specs": {
      "horsepower": 118,
      "acceleration": "10.2s",
      "seating": 5,
      "cargo": 382,
      "mileage": "17.44 kmpl",
      "safety": 5
    },
    "features": ["5-Star Global NCAP", "Express Cooling", "Digital Instrument Cluster", "360 Degree Camera", "Voice Enabled Sunroof"],
    "useCases": ["Commute", "Family"],
    "values": ["Safety", "Value"],
    "scores": {
      "performance": 8.0,
      "comfort": 8.4,
      "value": 9.0,
      "tech": 8.8,
      "safety": 10.0
    },
    "reviews": [
      {
        "rating": 5,
        "title": "Tank-like build quality",
        "content": "Tata build is unmatched. Had a minor scratch incident, but the car body absorbed it like nothing. Feel very safe driving with family.",
        "author": "Suresh R."
      },
      {
        "rating": 4,
        "title": "Stellar safety but slightly jerky gearbox",
        "content": "Ride and safety are 10/10. The AMT transmission can sometimes feel laggy under quick overtaking maneuvers.",
        "author": "Priya D."
      }
    ],
    "sentiment": {
      "positives": ["Unparalleled safety & build", "Robust suspension for potholes", "Futuristic console design"],
      "negatives": ["AMT lag", "Tata service experience can be hit-or-miss"]
    }
  },
  {
    "id": "mahindra-xuv700",
    "make": "Mahindra",
    "model": "XUV700",
    "variant": "AX7 Diesel AT 7S",
    "price": 22.99,
    "type": "SUV",
    "fuelType": "Diesel",
    "image": "https://images.unsplash.com/photo-1606016159991-dfe4f2746ad5?auto=format&fit=crop&w=600&q=80",
    "specs": {
      "horsepower": 182,
      "acceleration": "9.2s",
      "seating": 7,
      "cargo": 220,
      "mileage": "15.5 kmpl",
      "safety": 5
    },
    "features": ["Dual 10.25-inch Screens", "Smart Door Handles", "AdrenoX Connectivity", "Panoramic Skyroof", "7 Airbags", "Level 2 ADAS"],
    "useCases": ["Family", "Adventure", "Performance"],
    "values": ["Performance", "Safety", "Comfort"],
    "scores": {
      "performance": 9.2,
      "comfort": 9.4,
      "value": 8.8,
      "tech": 9.2,
      "safety": 9.8
    },
    "reviews": [
      {
        "rating": 5,
        "title": "Rocket SUV for highways",
        "content": "The diesel engine has insane torque. Pulls cleanly at triple digit speeds. Very stable. 3rd row is decent for kids on long trips.",
        "author": "Gaurav B."
      },
      {
        "rating": 5,
        "title": "Luxury and safety combined",
        "content": "The ADAS works perfectly on national highways. The double screens look like they are pulled out of a Mercedes. Amazing value.",
        "author": "Rajesh T."
      }
    ],
    "sentiment": {
      "positives": ["Extremely powerful diesel engine", "High-tech dual screen layout", "Five-star crash safety"],
      "negatives": ["Tough to park in city spaces", "Long waiting periods"]
    }
  },
  {
    "id": "toyota-fortuner",
    "make": "Toyota",
    "model": "Fortuner",
    "variant": "4x4 Diesel AT",
    "price": 42.35,
    "type": "SUV",
    "fuelType": "Diesel",
    "image": "https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?auto=format&fit=crop&w=600&q=80",
    "specs": {
      "horsepower": 201,
      "acceleration": "9.8s",
      "seating": 7,
      "cargo": 296,
      "mileage": "12.0 kmpl",
      "safety": 5
    },
    "features": ["Sigma 4 Offroad Gear", "Active Traction Control", "18-inch Alloy Wheels", "Ventilated Front Seats", "Power Tailgate"],
    "useCases": ["Adventure"],
    "values": ["Performance", "Safety"],
    "scores": {
      "performance": 9.0,
      "comfort": 7.5,
      "value": 6.8,
      "tech": 7.2,
      "safety": 9.6
    },
    "reviews": [
      {
        "rating": 5,
        "title": "Ultimate road presence and reliability",
        "content": "Nothing matches the respect and road presence of Fortuner in India. Bulletproof reliability. I did off-roading in Leh-Ladakh without a hiccup.",
        "author": "Abhishek Y."
      },
      {
        "rating": 3,
        "title": "Indestructible but bumpy ride quality",
        "content": "Off-road capability is superb, engine is strong. However, the suspension is stiff and bumpy. For a 45 Lakh car, it lacks premium tech.",
        "author": "Karan S."
      }
    ],
    "sentiment": {
      "positives": ["Dominating road presence", "Bulletproof Toyota reliability", "Superb off-road capability"],
      "negatives": ["Bumpy, stiff ride", "Pricey and basic interior features"]
    }
  },
  {
    "id": "tata-punch",
    "make": "Tata",
    "model": "Punch",
    "variant": "Adventure Rhythm",
    "price": 7.25,
    "type": "Hatchback",
    "fuelType": "Petrol",
    "image": "https://images.unsplash.com/photo-1563720223185-11003d516935?auto=format&fit=crop&w=600&q=80",
    "specs": {
      "horsepower": 86,
      "acceleration": "14.1s",
      "seating": 5,
      "cargo": 366,
      "mileage": "20.09 kmpl",
      "safety": 5
    },
    "features": ["5-Star Safety NCAP", "7-inch Touchscreen", "Reverse Parking Camera", "High Ground Clearance (187mm)", "90-degree Door Opening"],
    "useCases": ["Commute", "Value"],
    "values": ["Safety", "Value"],
    "scores": {
      "performance": 6.5,
      "comfort": 8.0,
      "value": 9.2,
      "tech": 7.5,
      "safety": 9.8
    },
    "reviews": [
      {
        "rating": 5,
        "title": "Safest car in this budget",
        "content": "I bought this for my parents. It is high seating, has great visibility, and is very safe. Very comfortable to get in and out.",
        "author": "Ravi K."
      },
      {
        "rating": 4,
        "title": "Great package, slightly sluggish engine",
        "content": "Ground clearance is excellent - crawls over speedbreakers easily. The 3-cylinder engine vibrates slightly at idle but smooths out.",
        "author": "Sandip S."
      }
    ],
    "sentiment": {
      "positives": ["Superb 5-star crash rating", "Excellent ground clearance", "Spacious cabin"],
      "negatives": ["Engine lacks high-speed punch", "Minor 3-cylinder engine vibration"]
    }
  },
  {
    "id": "kia-seltos",
    "make": "Kia",
    "model": "Seltos",
    "variant": "HTX Petrol MT",
    "price": 15.30,
    "type": "SUV",
    "fuelType": "Petrol",
    "image": "https://images.unsplash.com/photo-1619767886558-efdc259cde1a?auto=format&fit=crop&w=600&q=80",
    "specs": {
      "horsepower": 113,
      "acceleration": "10.9s",
      "seating": 5,
      "cargo": 433,
      "mileage": "17.0 kmpl",
      "safety": 3
    },
    "features": ["Panoramic Sunroof", "Dual Zone Climate Control", "LED Headlamps", "Ambient Mood Lighting", "10.25-inch HD Screen", "Air Purifier"],
    "useCases": ["Commute", "Family"],
    "values": ["Technology", "Comfort"],
    "scores": {
      "performance": 7.6,
      "comfort": 8.8,
      "value": 8.6,
      "tech": 9.6,
      "safety": 7.0
    },
    "reviews": [
      {
        "rating": 5,
        "title": "Futuristic cabin and looks",
        "content": "Seltos is the best looking SUV in India. The ambient lighting synced with music is very cool. Very premium infotainment panel.",
        "author": "Aditya V."
      },
      {
        "rating": 4,
        "title": "Feature loaded but ride is slightly firm",
        "content": "Technology is outstanding. The cabin smells clean thanks to the smart air purifier. Suspension is slightly on the firmer side.",
        "author": "Pankaj G."
      }
    ],
    "sentiment": {
      "positives": ["Best-in-class tech features", "Very stylish exterior design", "Refined petrol engine"],
      "negatives": ["Ride quality can be stiff on broken roads", "Safety rating is 3 stars"]
    }
  },
  {
    "id": "honda-city",
    "make": "Honda",
    "model": "City",
    "variant": "VX Petrol MT",
    "price": 13.92,
    "type": "Sedan",
    "fuelType": "Petrol",
    "image": "https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=600&q=80",
    "specs": {
      "horsepower": 119,
      "acceleration": "9.9s",
      "seating": 5,
      "cargo": 506,
      "mileage": "17.8 kmpl",
      "safety": 5
    },
    "features": ["Honda Sensing ADAS", "LaneWatch Camera", "Electric Sunroof", "i-VTEC Engine", "Suede Leather Seats"],
    "useCases": ["Commute", "Family"],
    "values": ["Comfort", "Fuel Efficiency", "Safety"],
    "scores": {
      "performance": 8.0,
      "comfort": 9.4,
      "value": 8.8,
      "tech": 8.2,
      "safety": 9.5
    },
    "reviews": [
      {
        "rating": 5,
        "title": "The legendary i-VTEC is amazing",
        "content": "Honda City back seat is like a sofa. The i-VTEC engine screams past 4000 RPM, so fun to drive. Mileage is solid around 15 kmpl in city.",
        "author": "Anish B."
      },
      {
        "rating": 5,
        "title": "Comfort benchmark",
        "content": "Very spacious legroom in the rear. Driving position is excellent. ADAS safety features work well even with Indian lane markings.",
        "author": "Riddhi D."
      }
    ],
    "sentiment": {
      "positives": ["Unmatched back seat comfort", "Smooth and peppy i-VTEC engine", "Large boot space (506L)"],
      "negatives": ["Low ground clearance on fully loaded speedbreakers", "Infotainment UI looks a bit aged"]
    }
  },
  {
    "id": "mahindra-thar",
    "make": "Mahindra",
    "model": "Thar",
    "variant": "LX Hard Top Diesel",
    "price": 15.50,
    "type": "SUV",
    "fuelType": "Diesel",
    "image": "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=600&q=80",
    "specs": {
      "horsepower": 130,
      "acceleration": "12.4s",
      "seating": 4,
      "cargo": 150,
      "mileage": "15.2 kmpl",
      "safety": 4
    },
    "features": ["4x4 Low-Range Gearbox", "M-Hawk Diesel Engine", "Removable Roof Option", "Roll Cage Protection", "Touchscreen with Adventure Stats"],
    "useCases": ["Adventure"],
    "values": ["Performance"],
    "scores": {
      "performance": 8.4,
      "comfort": 6.0,
      "value": 8.0,
      "tech": 6.8,
      "safety": 8.0
    },
    "reviews": [
      {
        "rating": 5,
        "title": "Goes absolutely anywhere",
        "content": "Takes me to remote trekking routes. Handles sludge, rocks, rivers easily. The pride of driving a Thar is something else.",
        "author": "Devendra D."
      },
      {
        "rating": 3,
        "title": "Fun weekend cruiser, bad daily commuter",
        "content": "Amazing trail vehicle. But the boot space is non-existent, and the ride is super bouncy. Not suited for daily family runs.",
        "author": "Shreyas G."
      }
    ],
    "sentiment": {
      "positives": ["Extreme off-road capability", "Stunning retro military looks", "Torquey diesel engine"],
      "negatives": ["Very bumpy ride", "Poor rear seat entry & boot space", "Low highway mileage"]
    }
  },
  {
    "id": "toyota-hycross",
    "make": "Toyota",
    "model": "Innova Hycross",
    "variant": "VX Hybrid 7S",
    "price": 25.97,
    "type": "SUV",
    "fuelType": "Hybrid",
    "image": "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=600&q=80",
    "specs": {
      "horsepower": 184,
      "acceleration": "9.5s",
      "seating": 7,
      "cargo": 300,
      "mileage": "23.24 kmpl",
      "safety": 5
    },
    "features": ["Strong Hybrid System", "Captain Seats with Ottoman", "Dual Zone AC", "Panoramic Sunroof", "Toyota Safety Sense ADAS"],
    "useCases": ["Family", "Commute"],
    "values": ["Fuel Efficiency", "Comfort", "Safety"],
    "scores": {
      "performance": 8.2,
      "comfort": 9.8,
      "value": 9.0,
      "tech": 8.8,
      "safety": 9.8
    },
    "reviews": [
      {
        "rating": 5,
        "title": "Mileage of a hatchback, luxury of a lounge",
        "content": "Getting 21 kmpl from a massive 7-seater! The captain seats in the second row are extremely comfortable with ottoman legs. Family loves it.",
        "author": "Manoj C."
      },
      {
        "rating": 4,
        "title": "Excellent cruiser but long waiting times",
        "content": "The ride is silent in EV mode. Very plush. My only complaint was waiting 1 year for delivery.",
        "author": "Nisha J."
      }
    ],
    "sentiment": {
      "positives": ["Spectacular hybrid fuel economy", "Ultra-luxurious middle row", "Refined EV-like city drive"],
      "negatives": ["Extremely long waiting periods", "Interior plastics could be premium for ₹30L"]
    }
  },
  {
    "id": "tata-curvv-ev",
    "make": "Tata",
    "model": "Curvv EV",
    "variant": "Empowered+ 55kWh",
    "price": 21.99,
    "type": "SUV",
    "fuelType": "Electric",
    "image": "https://images.unsplash.com/photo-1563720223185-11003d516935?auto=format&fit=crop&w=600&q=80",
    "specs": {
      "horsepower": 165,
      "acceleration": "8.6s",
      "seating": 5,
      "cargo": 500,
      "mileage": "585 km range",
      "safety": 5
    },
    "features": ["SUV Coupe Styling", "55 kWh Battery Packet", "V2L & V2D Power Outlets", "12.3-inch Cinematic Display", "Powered Tailgate with Gesture"],
    "useCases": ["Commute", "Performance", "Family"],
    "values": ["Technology", "Performance", "Safety"],
    "scores": {
      "performance": 8.6,
      "comfort": 8.5,
      "value": 8.8,
      "tech": 9.5,
      "safety": 9.9
    },
    "reviews": [
      {
        "rating": 5,
        "title": "Stunning SUV Coupe looks",
        "content": "Looks like an Lamborghini Urus from the back. The digital console is crystal clear. I drive 400km easily on a single charge.",
        "author": "Pradeep R."
      },
      {
        "rating": 4,
        "title": "Incredible EV tech but sloping roof headroom",
        "content": "Charging is very fast. The V2L feature ran my hair dryer on a trip! The coupe roof makes entry slightly tight for tall people.",
        "author": "Srinivas K."
      }
    ],
    "sentiment": {
      "positives": ["Head-turning coupe design", "Stellar real-world range (420+ km)", "Feature rich digital cockpit"],
      "negatives": ["Sloping roofline limits rear entry headroom", "Firm low speed ride"]
    }
  }
];

export async function GET() {
  try {
    await connectDB();

    // Clear existing cars and seed new Indian cars
    await CarModel.deleteMany({});
    const seeded = await CarModel.insertMany(INDIAN_CARS);

    return NextResponse.json({
      success: true,
      message: `Database seeded successfully with ${seeded.length} CarDekho Indian models.`,
      cars: seeded
    });
  } catch (error: any) {
    console.error("Database seeding error:", error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
