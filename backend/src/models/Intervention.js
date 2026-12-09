import mongoose from "mongoose";
import geoPointSchema from "./geoPointSchema.js";
import STATUTS from "../utils/statuts.js";

const valeursStatut = Object.values(STATUTS);

const historiqueSchema = new mongoose.Schema(
  {
    statut: { type: String, enum: valeursStatut, required: true },
    acteur: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    date: { type: Date, default: Date.now },
  },
  { _id: false }
);

const noteSchema = new mongoose.Schema(
  {
    texte: { type: String, required: true, trim: true, minlength: 1, maxlength: 1000 },
    auteur: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    date: { type: Date, default: Date.now },
  },
  { _id: false }
);

const interventionSchema = new mongoose.Schema({
  titre: { type: String, required: true, trim: true },
  description: { type: String, required: true, trim: true },
  client: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  site: { type: mongoose.Schema.Types.ObjectId, ref: "Site", required: true },
  secteur: { type: mongoose.Schema.Types.ObjectId, ref: "Secteur", required: true },
  technicien: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  localisation: { type: geoPointSchema, required: true },
  statut: { type: String, enum: valeursStatut, default: STATUTS.A_PRENDRE },
  missionActive: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
  closedAt: { type: Date, default: null },
  historique: [historiqueSchema],
  notes: [noteSchema],
});

interventionSchema.index({ localisation: "2dsphere" });

interventionSchema.index(
  { technicien: 1 },
  { unique: true, partialFilterExpression: { missionActive: true } }
);

export default mongoose.model("Intervention", interventionSchema);