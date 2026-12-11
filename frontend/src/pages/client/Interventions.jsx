import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../api.js";
import { LIBELLES_STATUT, formaterDate } from "../../utils/statuts.js";

export default function Interventions() {
  const [interventions, setInterventions] = useState([]);
  const [secteurs, setSecteurs] = useState([]);
  const [statut, setStatut] = useState("");
  const [secteur, setSecteur] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [erreurSecteurs, setErreurSecteurs] = useState("");

  useEffect(() => {
    api("/secteurs")
      .then((liste) => setSecteurs(liste))
      .catch((err) => setErreurSecteurs(err.message));
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");
    const params = new URLSearchParams();
    if (statut) params.append("statut", statut);
    if (secteur) params.append("secteur", secteur);

    api("/interventions?" + params.toString(), { signal: controller.signal })
      .then((liste) => {
        setInterventions(liste);
        setError("");
      })
      .catch((err) => {
        if (err.name !== "AbortError") setError(err.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [statut, secteur]);

  return (
    <div>
      <h2>Mes interventions</h2>

      <div className="row">
        <div style={{ flex: 1 }}>
          <label>Statut</label>
          <select value={statut} onChange={(e) => setStatut(e.target.value)}>
            <option value="">Tous</option>
            {Object.keys(LIBELLES_STATUT).map((cle) => (
              <option key={cle} value={cle}>
                {LIBELLES_STATUT[cle]}
              </option>
            ))}
          </select>
        </div>
        <div style={{ flex: 1 }}>
          <label>Secteur</label>
          <select value={secteur} onChange={(e) => setSecteur(e.target.value)}>
            <option value="">Tous</option>
            {secteurs.map((s) => (
              <option key={s._id} value={s._id}>
                {s.code}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && <p className="error">{error}</p>}
      {erreurSecteurs && <p className="error">{erreurSecteurs}</p>}
      {loading && <p>Chargement...</p>}
      {!loading && !error && interventions.length === 0 && <p>Aucune intervention.</p>}

      {!loading && interventions.length > 0 && (
        <table style={{ marginTop: "16px" }}>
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
            {interventions.map((i) => (
              <tr key={i._id}>
                <td>{i.titre}</td>
                <td>{i.site?.nom || "Site indisponible"}</td>
                <td>{i.secteur?.code || "Secteur indisponible"}</td>
                <td>{LIBELLES_STATUT[i.statut]}</td>
                <td>{formaterDate(i.createdAt)}</td>
                <td><Link to={"/client/interventions/" + i._id}>Détail</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
