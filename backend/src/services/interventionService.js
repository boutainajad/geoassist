import Intervention from "../models/Intervention.js";
import Site from "../models/Site.js";
import STATUTS from "../utils/statuts.js";
import createError from "../utils/createError.js";
import creerEntree from "../utils/historique.js";

export function estParticipant(intervention, userId) {
  const clientId = String(intervention.client);
  let technicienId = null;
  if (intervention.technicien) {
    technicienId = String(intervention.technicien._id || intervention.technicien);
  }
  return clientId === String(userId) || technicienId === String(userId);
}

export async function create(clientId, data) {
  if (!data.site) throw createError(400, "Site requis");

  const site = await Site.findOne({ _id: data.site, client: clientId }).populate("secteur");
  if (!site) throw createError(404, "Site introuvable");
  if (!site.secteur.actif) throw createError(400, "Secteur inactif");

  return Intervention.create({
    titre: data.titre,
    description: data.description,
    client: clientId,
    site: site._id,
    secteur: site.secteur._id,
    localisation: { type: "Point", coordinates: [...site.localisation.coordinates] },
    historique: [creerEntree(STATUTS.A_PRENDRE, clientId)],
  });
}

export async function list(user, query) {
  const filtre = {};
  if (user.role === "client") {
    filtre.client = user._id;
  } else {
    filtre.technicien = user._id;
  }
  if (query.statut) filtre.statut = query.statut;
  if (query.secteur) filtre.secteur = query.secteur;

  return Intervention.find(filtre)
    .select("-notes -historique")
    .populate("site", "nom adresse")
    .populate("secteur", "code libelle")
    .sort({ createdAt: -1 });
}

export async function getById(id, user) {
  const intervention = await Intervention.findById(id)
    .populate("site", "nom adresse localisation")
    .populate("secteur", "code libelle")
    .populate("technicien", "nom")
    .populate("historique.acteur", "nom")
    .populate("notes.auteur", "nom");

  if (!intervention) throw createError(404, "Intervention introuvable");
  if (!estParticipant(intervention, user._id)) throw createError(403, "Accès refusé");

  return intervention;
}

export async function ajouterNote(id, user, texte) {
  const intervention = await Intervention.findById(id);
  if (!intervention) throw createError(404, "Intervention introuvable");
  if (!estParticipant(intervention, user._id)) throw createError(403, "Accès refusé");

  if (typeof texte !== "string" || texte.trim().length < 1 || texte.trim().length > 1000) {
    throw createError(400, "La note doit contenir entre 1 et 1000 caractères");
  }

  const resultat = await Intervention.findOneAndUpdate(
    { _id: id, statut: { $ne: STATUTS.TERMINEE } },
    { $push: { notes: { texte: texte.trim(), auteur: user._id } } },
    { new: true }
  );
  if (!resultat) throw createError(409, "Intervention clôturée");

  return resultat.notes[resultat.notes.length - 1];
}