import jwt from "jsonwebtoken";
import User from "../models/User.js";
import createError from "../utils/createError.js";

export async function authenticate(req, res, next) {
    try{
        const header = req.headers.authorization;
        if(!header || !header.startsWith("Bearer")){
            throw createError(401, "Connexion requise");
        }

        const token = header.split(" ")[1];
        let payload;
        try{
            payload = jwt.verify(token, process.env.JWT_SECRET);

        }catch(e){
            throw createError(401, "Session invalide ou expire ")
        }
        const user = await User.findById(payload.id);
        if (!user) throw createError(401, "utilisateur introuvable");

        req.user = user;
        next();
    }catch(err){
        next(err);
    }
}


export function authorize(...roles) {
  return function (req, res, next) {
    if (!roles.includes(req.user.role)) {
      return next(createError(403, "Acces refuse"));
    }
    next();
  };
}
