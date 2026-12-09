import createError from "../utils/createError.js";

export async function updatePosition(user, localisation) {
  if (
    !localisation ||
    localisation.type !== "Point" ||
    !Array.isArray(localisation.coordinates)
  ) {
    throw createError(400, "Point GeoJSON invalide");
  }

  user.localisation = { type: "Point", coordinates: localisation.coordinates };
  user.positionUpdatedAt = new Date();
  await user.save();
  return user;
}

export async function updateDisponibilite(user, valeur) {
  if (typeof valeur !== "boolean") {
    throw createError(400, "disponibilite doit être un booléen");
  }
  user.disponibilite = valeur;
  await user.save();
  return user;
}