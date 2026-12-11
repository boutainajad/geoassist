import { useEffect, useState } from "react";
import { api } from "../../api.js";

export default function Statistiques() {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [lignes, setLignes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    if (from && to && from > to) {
      setError("La date de début doit précéder la date de fin");
      setLoading(false);
      setLignes([]);
      return;
    }

    setLoading(true);
    setError("");
    const params = new URLSearchParams();
    if (from) params.append("from", from);
    if (to) params.append("to", to);

    api("/statistiques/secteurs?" + params.toString(), { signal: controller.signal })
      .then((data) => {
        setLignes(data);
        setError("");
      })
      .catch((err) => {
        if (err.name !== "AbortError") setError(err.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [from, to]);

  return (
    <div>
      <h2>Tableau de bord par secteur</h2>

      <div className="row">
        <div style={{ flex: 1 }}>
          <label>Du</label>
          <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
        </div>
        <div style={{ flex: 1 }}>
          <label>Au</label>
          <input type="date" value={to} onChange={(e) => setTo(e.target.value)} />
        </div>
      </div>

      {error && <p className="error">{error}</p>}
      {loading && <p>Chargement...</p>}
      {!loading && !error && lignes.length === 0 && <p>Aucune intervention sur cette période.</p>}

      {!loading && !error && lignes.length > 0 && (
        <table style={{ marginTop: "16px" }}>
          <thead>
            <tr>
              <th>Secteur</th>
              <th>Total</th>
              <th>Terminées</th>
              <th>Délai moyen de résolution</th>
            </tr>
          </thead>
          <tbody>
            {lignes.map((l) => (
              <tr key={l.secteurId}>
                <td>
                  {l.code} - {l.libelle}
                  {l.actif === false ? " (inactif)" : ""}
                </td>
                <td>{l.total}</td>
                <td>{l.terminees}</td>
                <td>{l.delaiMoyenMinutes === null ? "—" : l.delaiMoyenMinutes + " min"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
