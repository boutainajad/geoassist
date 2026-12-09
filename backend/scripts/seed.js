import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "../src/models/User.js";
import Secteur from "../src/models/Secteur.js";
import Site from "../src/models/Site.js";
import Intervention from "../src/models/Intervention.js";

function ajouterMinutes(date, n) {
  return new Date(date.getTime() + n * 60000);
}

function construire(titre, client, site, statut, technicien, duree) {
  const debut = new Date("2026-11-10T09:00:00Z");
  const historique = [{ statut: "a_prendre_en_charge", acteur: client._id, date: debut }];

  const data = {
    titre: titre,
    description: "Panne signalée : " + titre,
    client: client._id,
    site: site._id,
    secteur: site.secteur,
    localisation: { type: "Point", coordinates: site.localisation.coordinates },
    statut: statut,
    createdAt: debut,
    historique: historique,
  };

  if (statut !== "a_prendre_en_charge") {
    data.technicien = technicien._id;
    historique.push({ statut: "affectee", acteur: technicien._id, date: ajouterMinutes(debut, 5) });
  }
  if (statut === "affectee" || statut === "en_cours") {
    data.missionActive = true;
  }
  if (statut === "en_cours" || statut === "terminee") {
    historique.push({ statut: "en_cours", acteur: technicien._id, date: ajouterMinutes(debut, 10) });
  }
  if (statut === "terminee") {
    const fin = ajouterMinutes(debut, duree);
    historique.push({ statut: "terminee", acteur: technicien._id, date: fin });
    data.closedAt = fin;
  }
  return data;
}

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log("Base :", mongoose.connection.host, mongoose.connection.port, mongoose.connection.name);

  await Intervention.deleteMany({});
  await Site.deleteMany({});
  await Secteur.deleteMany({});
  await User.deleteMany({});

  await Intervention.syncIndexes();

  const hash = await bcrypt.hash("Password123", 10);

  const [client1, client2, tech1, tech2] = await User.create([
    { nom: "Client Un", email: "client1@geoassist.ma", motDePasse: hash, role: "client" },
    { nom: "Client Deux", email: "client2@geoassist.ma", motDePasse: hash, role: "client" },
    { nom: "Tech Un", email: "tech1@geoassist.ma", motDePasse: hash, role: "technicien" },
    { nom: "Tech Deux", email: "tech2@geoassist.ma", motDePasse: hash, role: "technicien" },
  ]);

  const [casa, peri, ancien] = await Secteur.create([
    { code: "CASA", libelle: "Casablanca centre", actif: true },
    { code: "PERI", libelle: "Périphérie", actif: true },
    { code: "ANCIEN", libelle: "Ancien secteur", actif: false },
  ]);

  // position de référence du technicien : [-7.5898, 33.5731]
  const [s1, s2, s3, s4, s5, s6] = await Site.create([
    { nom: "Usine Maarif", adresse: "Maarif, Casablanca", client: client1._id, secteur: casa._id,
      localisation: { type: "Point", coordinates: [-7.635, 33.585] } },     // ~4.4 km
    { nom: "Entrepôt Ain Sebaa", adresse: "Ain Sebaa, Casablanca", client: client1._id, secteur: casa._id,
      localisation: { type: "Point", coordinates: [-7.538, 33.606] } },     // ~6.0 km
    { nom: "Dépôt Mohammedia", adresse: "Mohammedia", client: client1._id, secteur: peri._id,
      localisation: { type: "Point", coordinates: [-7.383, 33.686] } },     // ~22.9 km
    { nom: "Magasin Centre", adresse: "Centre-ville, Casablanca", client: client2._id, secteur: casa._id,
      localisation: { type: "Point", coordinates: [-7.599, 33.589] } },     // ~2.0 km
    { nom: "Atelier Berrechid", adresse: "Berrechid", client: client2._id, secteur: peri._id,
      localisation: { type: "Point", coordinates: [-7.587, 33.265] } },     // ~34 km
    { nom: "Site Settat", adresse: "Settat", client: client2._id, secteur: ancien._id,
      localisation: { type: "Point", coordinates: [-7.62, 33.001] } },      // ~63 km
  ]);

  await Intervention.create([
    construire("Panne climatisation", client1, s1, "terminee", tech1, 30),
    construire("Panne compresseur", client1, s2, "terminee", tech1, 90),
    construire("Panne éclairage", client1, s1, "a_prendre_en_charge"),
    construire("Panne chaudière", client1, s3, "a_prendre_en_charge"),
    construire("Panne ascenseur", client2, s4, "a_prendre_en_charge"),
    construire("Panne groupe froid", client2, s5, "a_prendre_en_charge"),
    construire("Panne onduleur", client2, s6, "a_prendre_en_charge"),
    construire("Panne pompe", client2, s4, "en_cours", tech2),
    construire("Panne ventilation", client2, s5, "terminee", tech1, 40),
    construire("Panne alarme", client2, s6, "terminee", tech1, 20),
  ]);

  console.log("Seed terminé");
  await mongoose.disconnect();
}

seed();