import * as secteurService from "../services/secteurService.js";

export async function list(req, res, next) {
  try {
    const secteurs = await secteurService.list(req.query.actif === "true");
    res.json(secteurs);
  } catch (err) {
    next(err);
  }
}