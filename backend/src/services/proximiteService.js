import Intervention from "../models/Intervention.js";
import STATUTS from "../utils/statuts.js";
import createError from "../utils/createError.js";
import { verifierEligibilite } from "./interventionRules.js";

export function lireRayon(valeur) {
  const rayon = Number(valeur);
  if (valeur === undefined || Number.isNaN(rayon) || rayon < 0.1 || rayon > 50) {
    throw createError(400, "rayon doit etre compris entre 0.1 et 50 km");
  }
  return rayon;
}

export async function chercherProches(technicien, rayon, filtreSupplementaire, limite) {
  return Intervention.aggregate([
    {
      $geoNear: {
        near: { type: "Point", coordinates: technicien.localisation.coordinates },
        distanceField: "distanceKm",
        distanceMultiplier: 0.001,       // metres -> km
        maxDistance: rayon * 1000,       // km -> metres
        spherical: true,
        query: { statut: STATUTS.A_PRENDRE, ...filtreSupplementaire },
      },
    },
    { $limit: limite },
    { $lookup: { from: "sites", localField: "site", foreignField: "_id", as: "siteInfo" } },
    { $lookup: { from: "secteurs", localField: "secteur", foreignField: "_id", as: "secteurInfo" } },
    {
      $project: {
        titre: 1,
        localisation: 1,
        nomSite: { $arrayElemAt: ["$siteInfo.nom", 0] },
        secteur: { $arrayElemAt: ["$secteurInfo.libelle", 0] },
        distanceKm: { $round: ["$distanceKm", 2] },
      },
    },
  ]);
}

export async function rechercher(technicien, rayonBrut) {
  const rayon = lireRayon(rayonBrut);
  const occupe = await Intervention.exists({ technicien: technicien._id, missionActive: true });
  verifierEligibilite(technicien, Boolean(occupe));
  return chercherProches(technicien, rayon, {}, 5);
}