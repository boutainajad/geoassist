import mongoose from "mongoose";

const secteurSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true, uppercase: true, trim: true },
  libelle: { type: String, required: true, trim: true },
  actif: { type: Boolean, default: true },
});

export default mongoose.model("Secteur", secteurSchema);