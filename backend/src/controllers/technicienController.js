import * as technicienService from "../services/technicienService.js";

export async function updatePosition(req, res, next) {
  try {
    const user = await technicienService.updatePosition(req.user, req.body.localisation);
    res.json({ localisation: user.localisation, positionUpdatedAt: user.positionUpdatedAt });
  } catch (err) {
    next(err);
  }
}

export async function updateDisponibilite(req, res, next) {
  try {
    const user = await technicienService.updateDisponibilite(req.user, req.body.disponibilite);
    res.json({ disponibilite: user.disponibilite });
  } catch (err) {
    next(err);
  }
}