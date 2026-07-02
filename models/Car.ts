import mongoose, { Schema, Model } from "mongoose";

export interface ICar {
  id: string; // unique slug e.g. 'maruti-swift'
  make: string;
  model: string;
  variant: string;
  price: number; // in Lakhs, e.g. 6.49
  type: string; // SUV, Sedan, Hatchback, MUV
  fuelType: string; // Petrol, Diesel, CNG, Electric, Hybrid
  image: string;
  specs: {
    horsepower: number;
    acceleration: string;
    seating: number;
    cargo: number; // in Litres or cu ft
    mileage: string; // e.g. '22.3 kmpl'
    safety: number; // 1-5 Global NCAP rating
  };
  features: string[];
  useCases: string[]; // Commute, Family, Adventure, Performance
  values: string[]; // Fuel Efficiency, Safety, Value, Technology, Comfort, Performance
  scores: {
    performance: number;
    comfort: number;
    value: number;
    tech: number;
    safety: number;
  };
  reviews: Array<{
    rating: number;
    title: string;
    content: string;
    author: string;
  }>;
  sentiment: {
    positives: string[];
    negatives: string[];
  };
}

const CarSchema: Schema = new Schema({
  id: { type: String, required: true, unique: true },
  make: { type: String, required: true },
  model: { type: String, required: true },
  variant: { type: String, required: true },
  price: { type: Number, required: true },
  type: { type: String, required: true },
  fuelType: { type: String, required: true },
  image: { type: String, required: true },
  specs: {
    horsepower: { type: Number, required: true },
    acceleration: { type: String, required: true },
    seating: { type: Number, required: true },
    cargo: { type: Number, required: true },
    mileage: { type: String, required: true },
    safety: { type: Number, required: true },
  },
  features: [{ type: String }],
  useCases: [{ type: String }],
  values: [{ type: String }],
  scores: {
    performance: { type: Number, required: true },
    comfort: { type: Number, required: true },
    value: { type: Number, required: true },
    tech: { type: Number, required: true },
    safety: { type: Number, required: true },
  },
  reviews: [
    {
      rating: { type: Number, required: true },
      title: { type: String, required: true },
      content: { type: String, required: true },
      author: { type: String, required: true },
    },
  ],
  sentiment: {
    positives: [{ type: String }],
    negatives: [{ type: String }],
  },
});

const CarModel: Model<ICar> =
  mongoose.models.Car || mongoose.model<ICar>("Car", CarSchema);

export default CarModel;
