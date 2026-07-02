export interface CarSpecs {
  horsepower: number;
  acceleration: string;
  seating: number;
  cargo: number; // in cu ft
  mileage: string;
  safety: number; // 1-5 rating
}

export interface CarScores {
  performance: number;
  comfort: number;
  value: number;
  tech: number;
  safety: number;
}

export interface CarReview {
  rating: number;
  title: string;
  content: string;
  author: string;
}

export interface CarSentiment {
  positives: string[];
  negatives: string[];
}

export interface Car {
  id: string;
  make: string;
  model: string;
  variant: string;
  price: number;
  type: string; // SUV, Sedan, Hatchback, Pickup
  fuelType: string; // Electric, Hybrid, Petrol, Diesel
  image: string;
  specs: CarSpecs;
  features: string[];
  useCases: string[]; // Commute, Family, Adventure, Performance, Utility
  values: string[]; // Fuel Efficiency, Safety, Value, Technology, Performance, Comfort
  scores: CarScores;
  reviews: CarReview[];
  sentiment: CarSentiment;
}

export interface UserPreferences {
  useCase: string; // Commute, Family, Adventure, Performance
  fuelType: string; // Electric, Hybrid, Petrol, No Preference
  budget: string; // under-30k, 30k-50k, 50k-80k, luxury
  priority: string; // Safety, Technology, Fuel Efficiency, Performance, Comfort
  seating: string; // 2-4, 5, 7+
}

export interface RecommendationResult {
  car: Car;
  matchScore: number; // 0 to 100
  matchReasons: string[];
}

export interface Shortlist {
  id: string;
  name: string;
  carIds: string[];
  createdAt: string;
}
