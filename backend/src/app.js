import express from "express";
import cors from "cors";
import errorHandler from "./middlewares/errorHandler.js";
import authRoutes from "./routes/authRoutes.js";
import secteurRoutes from "./routes/secteurRoutes.js";
import siteRoutes from "./routes/siteRoutes.js";
import interventionRoutes from "./routes/interventionRoutes.js";
import technicienRoutes from "./routes/technicienRoutes.js";
import statistiqueRoutes from "./routes/statistiqueRoutes.js";

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/auth", authRoutes);
app.use("/api/secteurs", secteurRoutes);
app.use("/api/sites", siteRoutes);
app.use("/api/interventions", interventionRoutes);
app.use("/api/techniciens", technicienRoutes);
app.use("/api/statistiques", statistiqueRoutes);

app.use((req, res) => {
  res.status(404).json({ message: "Route introuvable" });
});

app.use(errorHandler);

export default app;
