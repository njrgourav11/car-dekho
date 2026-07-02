import mongoose, { Schema, Model } from "mongoose";

export interface IShortlist {
  id: string; // unique short ID
  userId: string; // scoped to user
  name: string;
  carIds: string[];
  createdAt: Date;
}

const ShortlistSchema: Schema = new Schema({
  id: { type: String, required: true, unique: true },
  userId: { type: String, required: true, index: true },
  name: { type: String, required: true },
  carIds: [{ type: String, required: true }],
  createdAt: { type: Date, default: Date.now },
});

const ShortlistModel: Model<IShortlist> =
  mongoose.models.Shortlist ||
  mongoose.model<IShortlist>("Shortlist", ShortlistSchema);

export default ShortlistModel;
