import Secteur from "../models/Secteur.js"

export async function list(actifOnly) {
  const filter = {};
  if (actifOnly) 
    {
        filter.actif = true;
    }
    return Secteur.find(filter).sort("code");
}