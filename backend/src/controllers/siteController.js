import * as siteService from "../services/siteService.js";

export async function list(req, res, next) {
  try {
    res.json(await siteService.listByClient(req.user._id));
  } catch (err) {
    next(err);
  }
}

export async function create(req, res, next) {
  try {
    const site = await siteService.create(req.user._id, req.body);
    res.status(201).json(site);
  } catch (err) {
    next(err);
  }
}

export async function update(req, res, next) {
  try {
    const site = await siteService.update(req.params.id, req.user._id, req.body);
    res.json(site);
  } catch (err) {
    next(err);
  }
}