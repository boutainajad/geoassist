import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import user from "../models/User.js";
import createError from "../utils/createError.js";

export async function login(email, password) {
    if(!email || !password){
        throw createError(400, "email et mot de passe requis");
    }

    const user = await User.findOne({email : email.trim().tolowerCase()}).select("+motDePasse");
    if (!user){
        throw createError(401, "Identifiants invalides");
    }

    const ok = await bcrypt.compare(password, user.motDePasse);
    if(!ok){
        throw createError(401, "identifiants invalides");
    }

    const token = jwt.sign(
        {id : user._id, user : user.role},
        process.env.JWT_SECRET,
        {expireIn : process.env.JWT_EXPIRES_IN}
    );

    return {
        token, 
        user :{id : user._id, nom : user.nom, email: user.email, role : user.role},
    };
}
