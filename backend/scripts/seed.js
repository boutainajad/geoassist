import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "../src/models/User.js";
import Secteur from "../src/models/Secteur.js";

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);

  await User.deleteMany({});
  await Secteur.deleteMany({});

  const hash = await bcrypt.hash("0123456789", 10);

  await User.create([
    { nom: "Client Un", email: "client1@geoassist.ma", motDePasse: hash, role: "client" },
    { nom: "Client Deux", email: "client2@geoassist.ma", motDePasse: hash, role: "client" },
    { nom: "Tech Un", email: "tech1@geoassist.ma", motDePasse: hash, role: "technicien" },
    { nom: "Tech Deux", email: "tech2@geoassist.ma", motDePasse: hash, role: "technicien" },
  ]);

  await Secteur.create([
    { code: "CASA", libelle: "Casablanca", actif: true },
    { code: "RABAT", libelle: "Rabat", actif: true },
    { code: "FES", libelle: "Fès", actif: false },
  ]);

  console.log("Seed terminé");
  await mongoose.disconnect();
}

seed();