import STATUTS from "../utils/statuts.js";
import createError from "../utils/createError.js";
import creerEntree from "../utils/historique.js";

export function verifierEligibilite(technicien, aMissionActive) {
  if (!technicien.disponibilite) {
    throw createError(403, "Technicien indisponible");
  }
  if (!technicien.localisation || !technicien.localisation.coordinates) {
    throw createError(403, "Position non renseignee");
  }
  if (aMissionActive) { 
    throw createError(409, "Une mission est deja active");
  }
}

export function preparerPriseEnCharge(technicien) {
  return {
    $set: {
      statut: STATUTS.AFFECTEE,
      technicien: technicien._id,
      missionActive: true,
    },
    $push: { historique: creerEntree(STATUTS.AFFECTEE, technicien._id) },
  };
}

export function verifierTransition(statutActuel, statutCible) {
  const autorisees = {
    [STATUTS.AFFECTEE]: STATUTS.EN_COURS,
    [STATUTS.EN_COURS]: STATUTS.TERMINEE,
  };
  if (autorisees[statutActuel] !== statutCible) {
    throw createError(409, "Transition de statut invalide");
  }
}