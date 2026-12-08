import Site from "../models/Site.js";
import Secteur from "../models/Secteur.js";
import createError from "../utils/createError.js";

export async function listByClient(clientId) {
  return Site.find({ client: clientId }).populate("secteur", "code libelle actif");
}

export async function create(clientId, data) {
  const secteur = await Secteur.findById(data.secteur);
  if (!secteur || !secteur.actif) {
    throw createError(400, "Secteur invalide ou inactif");
  }

  return Site.create({
    nom: data.nom,
    adresse: data.adresse,
    secteur: data.secteur,
    localisation: data.localisation,
    client: clientId,
  });
}

export async function update(siteId, clientId, data) {
  const site = await Site.findOne({ _id: siteId, client: clientId });
  if (!site) throw createError(404, "Site introuvable");

  if (data.nom !== undefined) site.nom = data.nom;
  if (data.adresse !== undefined) site.adresse = data.adresse;

  await site.save();
  return site;
}