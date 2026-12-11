import * as authService from "../services/authService.js";

export async function  login(req, res, next) {
    try{
        const result = await authService.login(req.body?.email, req.body?.password);
        res.json(result);
    }
    catch(err){
        next(err);
    }
}

export function me(req, res){
    const u = req.user;
    res.json({
        id : u._id,
        nom : u.nom,
        email : u.email,
        role : u.role,
        disponibilite : u.disponibilite,
        localisation : u.localisation,
        positionUpdatedAt: u.positionUpdatedAt,
    });
}
