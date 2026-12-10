import mongoose from "mongoose";
import Intervention from "../models/Intervention.js";
import STATUTS from "../utils/statuts.js";
import createError from "../utils/createError.js";
import creerEntree from "../utils/historique.js";
import {
  verifierEligibilite,
  preparerPriseEnCharge,
  verifierTransition,
} from "./interventionRules.js";
import { lireRayon, chercherProches } from "./proximiteService.js";

export async function prendreEnCharge(id, technicien, rayonBrut) {
  if (!mongoose.isValidObjectId(id)) throw createError(400, "Identifiant invalide");

  const rayon = lireRayon(rayonBrut);

  const occupe = await Intervention.exists({ technicien: technicien._id, missionActive: true });
  verifierEligibilite(technicien, Boolean(occupe));

  const intervention = await Intervention.findById(id);
  if (!intervention) throw createError(404, "Intervention introuvable");
  if (intervention.statut !== STATUTS.A_PRENDRE) {
    throw createError(409, "Intervention deja prise en charge");
  }
     
  const trouvees = await chercherProches(technicien, rayon, { _id: intervention._id }, 1);
  if (trouvees.length === 0) throw createError(400, "Intervention hors du rayon");

  const update = preparerPriseEnCharge(technicien);
  let resultat;
  try {
    resultat = await Intervention.findOneAndUpdate(
      { _id: id, statut: STATUTS.A_PRENDRE },
      update,
      { new: true }
    );
  } catch (err) {
    if (err.code === 11000) throw createError(409, "Une mission est deja active");
    throw err;
  }

  if (!resultat) throw createError(409, "Intervention deja prise en charge");
  return resultat;
}