export default function errorHandler(err, req, res, next){
    let status = err.status || 500;
    let message = err.message || "erreur srveur";

    if (err.name === "ValidationError") {
        status = 400;
    }
    if(err.name === "CastError"){
        status = 400;
        message = "Identifiant invalide";
    }
    if(err.code ===11000){
        status = 409;
        message = "Valeur deja utiliser";
    }
    if(status === 500){
        console.error(err);
    }
    res.status(status).json({message});
}
