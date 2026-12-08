import * as authService from "../services/authService.js";

export async function  login(req, res, next) {
    try{
        const result = await authServicelogin(req.body.email, req.body.password);
        res.json(result);
    }
    catch(err){
        next(err);
    }
}

export function me(req, res){
    const u = req.user;
    res.jeson({
        id : u._id,
        nom : u.nom,
        email : u.email,
        role : u.role,
        disponibilite : u.disponibilite,
        localisation : u.localisation,
    });
}