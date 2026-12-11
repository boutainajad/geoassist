import { useEffect, useState } from "react";
import { api } from "../../api.js";
import MapPicker from "../../components/MapPicker.jsx";
import { formaterDate } from "../../utils/statuts.js";

export default function Position() {
  const [profil, setProfil] = useState(null);
  const [position, setPosition] = useState(null); 
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function charger() {
    try {
      const me = await api("/auth/me");
      setProfil(me);
      setPosition(me.localisation?.coordinates || null);
      setError("");
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  }

  useEffect(() => {
    charger();
  }, []);

  function utiliserNavigateur() {
    setError("");
    setMessage("");

    if (!navigator.geolocation) {
      setError("Géolocalisation non supportée : clique sur la carte pour choisir ta position.");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        // GeoJSON : [longitude, latitude]
        setPosition([pos.coords.longitude, pos.coords.latitude]);
        setMessage("Position détectée. Clique sur « Enregistrer cette position ».");
      },
      () => {
        setError("Autorisation refusée : clique sur la carte pour choisir ta position.");
      }
    );
  }

  async function enregistrerPosition() {
    setError("");
    setMessage("");

    if (!position) {
      setError("Choisis d'abord une position (navigateur ou carte).");
      return;
    }

    try {
      await api("/techniciens/me/position", {
        method: "PATCH",
        body: { localisation: { type: "Point", coordinates: position } },
      });
      setMessage("Position enregistrée");
      charger();
    } catch (err) {
      setError(err.message);
    }
  }

  async function changerDisponibilite() {
    setError("");
    setMessage("");
    try {
      await api("/techniciens/me/disponibilite", {
        method: "PATCH",
        body: { disponibilite: !profil.disponibilite },
      });
      setMessage(profil.disponibilite ? "Tu es maintenant indisponible" : "Tu es maintenant disponible");
      charger();
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) return <p>Chargement...</p>;
  if (!profil) return <p className="error">{error}</p>;

  return (
    <div>
      <h2>Ma disponibilité et ma position</h2>

      {error && <p className="error">{error}</p>}
      {message && <p className="success">{message}</p>}

      <div className="card">
        <p>
          <strong>Statut :</strong> {profil.disponibilite ? "Disponible" : "Indisponible"}
        </p>
        <button onClick={changerDisponibilite}>
          {profil.disponibilite ? "Passer indisponible" : "Passer disponible"}
        </button>
      </div>

      <div className="card">
        <p>
          <strong>Dernière position enregistrée :</strong>{" "}
          {profil.localisation
            ? profil.localisation.coordinates.join(", ") +
              (profil.positionUpdatedAt ? " (" + formaterDate(profil.positionUpdatedAt) + ")" : "")
            : "aucune"}
        </p>

        <button onClick={utiliserNavigateur}>Utiliser ma position (navigateur)</button>
        <p>Ou clique sur la carte pour choisir manuellement :</p>
        <MapPicker position={position} onChange={setPosition} />
        {position && (
          <p>
            Point choisi : [{position[0].toFixed(4)}, {position[1].toFixed(4)}]
          </p>
        )}
        <button onClick={enregistrerPosition}>Enregistrer cette position</button>
      </div>
    </div>
  );
}
