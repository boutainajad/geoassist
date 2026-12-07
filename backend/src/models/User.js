import mongoose from "mongoose";
import geoPointSchema from "./geoPointSchema.js";

const userSchema = new mongoose.Schema(
  {
    nom: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    motDePasse: { type: String, required: true, select: false },
    role: { type: String, enum: ["client", "technicien"], required: true },
    disponibilite: { type: Boolean, default: false },
    localisation: { type: geoPointSchema },
    positionUpdatedAt: { type: Date },
  },
  { timestamps: true }
);

export default mongoose.model("User", userSchema);