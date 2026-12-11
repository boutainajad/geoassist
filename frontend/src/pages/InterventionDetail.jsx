import { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { api } from "../api.js";
import MapView from "../components/MapView.jsx";
import { LIBELLES_STATUT, formaterDate } from "../utils/statuts.js";

export default function InterventionDetail() {
  const { id } = useParams();

  const [intervention, setIntervention] = useState(null);
  const [texte, setTexte] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const charger = useCallback(async (signal) => {
    setLoading(true);
    setError("");
    try {
      const data = await api("/interventions/" + id, { signal });
      setIntervention(data);
    } catch (err) {
      if (err.name !== "AbortError") {
        setIntervention(null);
        setError(err.message);
      }
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    const controller = new AbortController();
    charger(controller.signal);
    return () => controller.abort();
  }, [charger]);

  async function ajouterNote(e) {
    e.preventDefault();
    setError("");
    setMessage("");
    try {
      await api("/interventions/" + id + "/notes", {
        method: "POST",
        body: { texte: texte },
      });
      setTexte("");
      setMessage("Note ajoutée");
      charger();
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) return <p>Chargement...</p>;
  if (!intervention) return <p className="error">{error || "Introuvable"}</p>;

  const cloturee = intervention.statut === "terminee";

  return (
    <div>
      <h2>{intervention.titre}</h2>

      <div className="card">
        <p>{intervention.description}</p>
        <p><strong>Statut :</strong> {LIBELLES_STATUT[intervention.statut]}</p>
        <p><strong>Site :</strong> {intervention.site?.nom || "Site indisponible"} - {intervention.site?.adresse || "Adresse indisponible"}</p>
        <p><strong>Secteur :</strong> {intervention.secteur?.code || "Secteur indisponible"} ({intervention.secteur?.libelle || "-"})</p>
        <p><strong>Technicien :</strong> {intervention.technicien ? intervention.technicien.nom : "Pas encore affectée"}</p>
        <p><strong>Créée le :</strong> {formaterDate(intervention.createdAt)}</p>
        {intervention.closedAt && <p><strong>Clôturée le :</strong> {formaterDate(intervention.closedAt)}</p>}
      </div>

      <MapView
        markers={[{ position: intervention.localisation?.coordinates, label: intervention.site?.nom || intervention.titre }]}
      />

      <div className="card" style={{ marginTop: "16px" }}>
        <h3>Historique</h3>
        <ul>
          {(intervention.historique || []).map((h, index) => (
            <li key={index}>
              {formaterDate(h.date)} : <strong>{LIBELLES_STATUT[h.statut]}</strong> par {h.acteur?.nom || "Utilisateur indisponible"}
            </li>
          ))}
        </ul>
      </div>

      <div className="card">
        <h3>Notes</h3>
        {!intervention.notes?.length && <p>Aucune note.</p>}
        <ul>
          {(intervention.notes || []).map((n, index) => (
            <li key={index}>
              {formaterDate(n.date)} - {n.auteur?.nom || "Utilisateur indisponible"} : {n.texte}
            </li>
          ))}
        </ul>

        {error && <p className="error">{error}</p>}
        {message && <p className="success">{message}</p>}

        {cloturee ? (
          <p>Intervention clôturée : plus de nouvelle note.</p>
        ) : (
          <form onSubmit={ajouterNote}>
            <label>Nouvelle note (1 à 1000 caractères)</label>
            <textarea rows="3" value={texte} onChange={(e) => setTexte(e.target.value)} maxLength={1000} required />
            <button type="submit">Ajouter la note</button>
          </form>
        )}
      </div>
    </div>
  );
}
