import * as interventionService from "../services/interventionService.js";
import * as proximiteService from "../services/proximiteService.js";
import * as missionService from "../services/missionService.js";

export async function create(req, res, next) {
  try {
    const intervention = await interventionService.create(req.user._id, req.body);
    res.status(201).json(intervention);
  } catch (err) {
    next(err);
  }
}

export async function list(req, res, next) {
  try {
    res.json(await interventionService.list(req.user, req.query));
  } catch (err) {
    next(err);
  }
}

export async function getById(req, res, next) {
  try {
    res.json(await interventionService.getById(req.params.id, req.user));
  } catch (err) {
    next(err);
  }
}

export async function proches(req, res, next) {
  try {
    res.json(await proximiteService.rechercher(req.user, req.query.rayon));
  } catch (err) {
    next(err);
  }
}

export async function priseEnCharge(req, res, next) {
  try {
    res.json(await missionService.prendreEnCharge(req.params.id, req.user, req.body?.rayon));
  } catch (err) {
    next(err);
  }
}

export async function changerStatut(req, res, next) {
  try {
    res.json(await missionService.changerStatut(req.params.id, req.user, req.body?.statut));
  } catch (err) {
    next(err);
  }
}

export async function ajouterNote(req, res, next) {
  try {
    const note = await interventionService.ajouterNote(req.params.id, req.user, req.body?.texte);
    res.status(201).json(note);
  } catch (err) {
    next(err);
  }
}