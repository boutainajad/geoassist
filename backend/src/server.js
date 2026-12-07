import "dotenv/config";
import app from "./app.js";
import connectDB from "./config/db.js";

const PORT = process.env.PORT|| 5000;

connectDB()
    .then(()=> {
        app.listen(PORT, ()=> console.log("server sur port" + PORT));
    })
    .catch((err)=>{
        console.error("Erreur mongoDB :", err.message);
        process.exit(1);
    })