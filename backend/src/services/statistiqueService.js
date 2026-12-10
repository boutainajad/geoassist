import mongoose from "mongoose";
import Intervention from "../models/Intervention.js";
import createError from "../utils/createError.js";

function lireDate(valeur, finDeJournee) {
  if (!valeur) return null;
  const date = new Date(valeur);
  if (Number.isNaN(date.getTime())) throw createError(400, "Date invalide : " + valeur);
  if (finDeJournee && /^\d{4}-\d{2}-\d{2}$/.test(valeur)) date.setUTCHours(23, 59, 59, 999);
  return date;
}

export async function parSecteur(clientId, from, to) {
  const debut = lireDate(from, false);
  const fin = lireDate(to, true);

  const filtre = { client: new mongoose.Types.ObjectId(String(clientId)) };
  if (debut || fin) {
    filtre.createdAt = {};
    if (debut) filtre.createdAt.$gte = debut;
    if (fin) filtre.createdAt.$lte = fin;
  }

  return Intervention.aggregate([
    { $match: filtre },
    {
      $group: {
        _id: "$secteur",
        total: { $sum: 1 },
        terminees: { $sum: { $cond: [{ $eq: ["$statut", "terminee"] }, 1, 0] } },
        delaiMoyenMinutes: {
          $avg: {
            $cond: [
              { $eq: ["$statut", "terminee"] },
              { $divide: [{ $subtract: ["$closedAt", "$createdAt"] }, 60000] },
              null,
            ],
          },
        },
      },
    },
    { $lookup: { from: "secteurs", localField: "_id", foreignField: "_id", as: "secteur" } },
    {
      $project: {
        _id: 0,
        secteurId: "$_id",
        code: { $arrayElemAt: ["$secteur.code", 0] },
        libelle: { $arrayElemAt: ["$secteur.libelle", 0] },
        actif: { $arrayElemAt: ["$secteur.actif", 0] },
        total: 1,
        terminees: 1,
        delaiMoyenMinutes: { $round: ["$delaiMoyenMinutes", 1] },
      },
    },
    { $sort: { code: 1 } },
  ]);
}