import express from "express";
import cors from 'cors';
import errorHandler from "./middlewares/errorHandler.js";
import authRoutes from "./routes/authRoutes.js";

const app = express();

app.use(cors({origin: process.env.CLIENT_URL}));
app.use(express.json());

app.get("/api/health", (req, res)=> {
    res.json({status : "ok"});
});

app.use("/api/auth", authRoutes);


app.use(errorHandler);
export default app;