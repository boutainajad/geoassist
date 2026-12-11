import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../api.js";
import { LIBELLES_STATUT, formaterDate } from "../../utils/statuts.js";

export default function Missions() {
  const [missions, setMissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function charger() {
    try {
      const data = await api("/interventions");
      setMissions(data);
      setError("");
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  }

  useEffect(() => {
    charger();
  }, []);

  async function changerStatut(id, statut) {
    setError("");
    setMessage("");
    try {
      await api("/interventions/" + id + "/statut", {
        method: "PATCH",
        body: { statut: statut },
      });
      setMessage(statut === "en_cours" ? "Mission démarrée" : "Mission terminée");
      await charger();
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) return <p>Chargement...</p>;

  return (
    <div>
      <h2>Mes missions</h2>

      {error && <p className="error">{error}</p>}
      {message && <p className="success">{message}</p>}
      {!error && missions.length === 0 && <p>Aucune mission pour le moment.</p>}

      {missions.length > 0 && (
        <table>
          <thead>
            <tr>
              <th>Titre</th>
              <th>Site</th>
              <th>Secteur</th>
              <th>Statut</th>
              <th>Créée le</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {missions.map((m) => (
              <tr key={m._id}>
                <td>{m.titre}</td>
                <td>{m.site?.nom || "Site indisponible"}</td>
                <td>{m.secteur?.code || "Secteur indisponible"}</td>
                <td>{LIBELLES_STATUT[m.statut]}</td>
                <td>{formaterDate(m.createdAt)}</td>
                <td>
                  <Link to={"/technicien/missions/" + m._id}>Détail</Link>{" "}
                  {m.statut === "affectee" && (
                    <button onClick={() => changerStatut(m._id, "en_cours")}>Démarrer</button>
                  )}{" "}
                  {m.statut === "en_cours" && (
                    <button onClick={() => changerStatut(m._id, "terminee")}>Terminer</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
