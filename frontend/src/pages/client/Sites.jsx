import { useEffect, useState } from "react";
import { api } from "../../api.js";
import MapPicker from "../../components/MapPicker.jsx";

export default function Sites() {
  const [sites, setSites] = useState([]);
  const [secteurs, setSecteurs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [nom, setNom] = useState("");
  const [adresse, setAdresse] = useState("");
  const [secteur, setSecteur] = useState("");
  const [position, setPosition] = useState(null);

  const [editId, setEditId] = useState(null);
  const [editNom, setEditNom] = useState("");
  const [editAdresse, setEditAdresse] = useState("");

  async function charger() {
    setError("");
    try {
      const [resultatSites, resultatSecteurs] = await Promise.allSettled([
        api("/sites"),
        api("/secteurs?actif=true"),
      ]);
      if (resultatSites.status === "fulfilled") setSites(resultatSites.value);
      if (resultatSecteurs.status === "fulfilled") setSecteurs(resultatSecteurs.value);
      const erreurs = [resultatSites, resultatSecteurs]
        .filter((resultat) => resultat.status === "rejected")
        .map((resultat) => resultat.reason.message);
      setError(erreurs.join(" "));
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  }

  useEffect(() => {
    charger();
  }, []);

  async function creerSite(e) {
    e.preventDefault();
    setError("");
    setMessage("");

    if (!position) {
      setError("Clique sur la carte pour placer le site");
      return;
    }

    try {
      await api("/sites", {
        method: "POST",
        body: {
          nom: nom,
          adresse: adresse,
          secteur: secteur,
          localisation: { type: "Point", coordinates: position },
        },
      });
      setMessage("Site créé");
      setNom("");
      setAdresse("");
      setSecteur("");
      setPosition(null);
      charger();
    } catch (err) {
      setError(err.message);
    }
  }

  function commencerModification(site) {
    setEditId(site._id);
    setEditNom(site.nom);
    setEditAdresse(site.adresse);
  }

  async function enregistrerModification() {
    setError("");
    setMessage("");
    try {
      await api("/sites/" + editId, {
        method: "PATCH",
        body: { nom: editNom, adresse: editAdresse },
      });
      setMessage("Site modifié");
      setEditId(null);
      charger();
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) return <p>Chargement...</p>;

  return (
    <div>
      <h2>Mes sites</h2>

      {error && <p className="error">{error}</p>}
      {message && <p className="success">{message}</p>}

      {!error && sites.length === 0 && <p>Aucun site pour le moment.</p>}

      <table>
        <thead>
          <tr>
            <th>Nom</th>
            <th>Adresse</th>
            <th>Secteur</th>
            <th>Position [lng, lat]</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {sites.map((site) => (
            <tr key={site._id}>
              {editId === site._id ? (
                <>
                  <td><input value={editNom} onChange={(e) => setEditNom(e.target.value)} /></td>
                  <td><input value={editAdresse} onChange={(e) => setEditAdresse(e.target.value)} /></td>
                  <td>{site.secteur?.code || "Secteur indisponible"}</td>
                  <td>{site.localisation?.coordinates?.join(", ") || "Position indisponible"}</td>
                  <td>
                    <button onClick={enregistrerModification}>Enregistrer</button>
                    <button onClick={() => setEditId(null)}>Annuler</button>
                  </td>
                </>
              ) : (
                <>
                  <td>{site.nom}</td>
                  <td>{site.adresse}</td>
                  <td>{site.secteur?.code || "Secteur indisponible"}</td>
                  <td>{site.localisation?.coordinates?.join(", ") || "Position indisponible"}</td>
                  <td><button onClick={() => commencerModification(site)}>Modifier</button></td>
                </>
              )}
            </tr>
          ))}
        </tbody>
      </table>

      <div className="card" style={{ marginTop: "24px" }}>
        <h3>Nouveau site</h3>
        <form onSubmit={creerSite}>
          <label>Nom</label>
          <input value={nom} onChange={(e) => setNom(e.target.value)} required />

          <label>Adresse</label>
          <input value={adresse} onChange={(e) => setAdresse(e.target.value)} required />

          <label>Secteur (actifs uniquement)</label>
          <select value={secteur} onChange={(e) => setSecteur(e.target.value)} required>
            <option value="">-- Choisir --</option>
            {secteurs.map((s) => (
              <option key={s._id} value={s._id}>
                {s.code} - {s.libelle}
              </option>
            ))}
          </select>

          <label>Position (clique sur la carte)</label>
          <MapPicker position={position} onChange={setPosition} />
          {position && <p>Point : [{position[0].toFixed(4)}, {position[1].toFixed(4)}]</p>}

          <button type="submit">Créer le site</button>
        </form>
      </div>
    </div>
  );
}
