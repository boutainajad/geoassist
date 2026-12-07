import mongoose from "mongoose";
import geoPointSchema from "./geoPointSchema.js";

const siteSchema = new mongoose.Schema(
  {
    nom: { type: String, required: true, trim: true },
    adresse: { type: String, required: true, trim: true },
    client: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    secteur: { type: mongoose.Schema.Types.ObjectId, ref: "Secteur", required: true },
    localisation: { type: geoPointSchema, required: true },
  },
  { timestamps: true }
);

export default mongoose.model("Site", siteSchema);