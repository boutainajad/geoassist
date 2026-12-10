import * as statistiqueService from "../services/statistiqueService.js";

export async function parSecteur(req, res, next) {
  try {
    res.json(await statistiqueService.parSecteur(req.user._id, req.query.from, req.query.to));
  } catch (err) {
    next(err);
  }
}