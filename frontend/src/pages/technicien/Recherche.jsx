import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../../api.js";
import MapView from "../../components/MapView.jsx";

function zoomPourRayon(rayon) {
  if (rayon <= 3) return 13;
  if (rayon <= 10) return 12;
  if (rayon <= 25) return 10;
  return 9;
}

export default function Recherche() {
  const navigate = useNavigate();

  const [profil, setProfil] = useState(null);
  const [rayon, setRayon] = useState(10);
  const [rayonCherche, setRayonCherche] = useState(10);
  const [resultats, setResultats] = useState(null); // null = pas encore de recherche
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    api("/auth/me")
      .then((me) => setProfil(me))
      .catch((err) => setError(err.message));
  }, []);

  async function lancerRecherche(valeurRayon) {
    setError("");
    setLoading(true);
    try {
      const data = await api("/interventions/proches?rayon=" + valeurRayon);
      setResultats(data);
      setRayonCherche(Number(valeurRayon));
    } catch (err) {
      setError(err.message);
      setResultats(null);
    }
    setLoading(false);
  }

  function soumettre(e) {
    e.preventDefault();
    lancerRecherche(rayon);
  }

  async function prendre(id) {
    setError("");
    try {
      await api("/interventions/" + id + "/prise-en-charge", {
        method: "PATCH",
        body: { rayon: rayonCherche },
      });
      navigate("/technicien/missions");
    } catch (err) {
      setError(err.message);
      if (err.status === 409) lancerRecherche(rayonCherche);
    }
  }

  const markers = [];
  if (profil && profil.localisation) {
    markers.push({ position: profil.localisation.coordinates, label: "Ma position" });
  }
  if (resultats) {
    resultats.forEach((r) => {
      markers.push({ position: r.localisation?.coordinates, label: r.titre + " - " + r.distanceKm + " km" });
    });
  }

  return (
    <div>
      <h2>Interventions à proximité</h2>

      <form onSubmit={soumettre} className="card">
        <label>Rayon de recherche (km, de 0,1 à 50)</label>
        <input
          type="number"
          step="0.1"
          min="0.1"
          max="50"
          value={rayon}
          onChange={(e) => setRayon(e.target.value)}
          required
        />
        <button type="submit" disabled={loading}>
          {loading ? "Recherche..." : "Rechercher"}
        </button>
      </form>

      {error && (
        <p className="error">
          {error} — vérifie ta disponibilité et ta position dans <Link to="/technicien">Position</Link>.
        </p>
      )}

      {resultats && resultats.length === 0 && <p>Aucune intervention dans ce rayon.</p>}

      {resultats && resultats.length > 0 && (
        <table>
          <thead>
            <tr>
              <th>Titre</th>
              <th>Site</th>
              <th>Secteur</th>
              <th>Distance</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {resultats.map((r) => (
              <tr key={r._id}>
                <td>{r.titre}</td>
                <td>{r.nomSite}</td>
                <td>{r.secteur}</td>
                <td>{r.distanceKm} km</td>
                <td>
                  <button onClick={() => prendre(r._id)}>Prendre en charge</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {markers.length > 0 && (
        <div style={{ marginTop: "16px" }}>
          <MapView
            key={rayonCherche + "-" + (resultats ? resultats.length : 0)}
            markers={markers}
            height="350px"
            zoom={zoomPourRayon(rayonCherche)}
          />
        </div>
      )}
    </div>
  );
}
