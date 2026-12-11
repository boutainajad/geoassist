import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../../api.js";

export default function Signaler() {
  const navigate = useNavigate();

  const [sites, setSites] = useState([]);
  const [site, setSite] = useState("");
  const [titre, setTitre] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api("/sites")
      .then((liste) => setSites(liste))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  async function signaler(e) {
    e.preventDefault();
    setError("");
    try {
      const intervention = await api("/interventions", {
        method: "POST",
        body: { site: site, titre: titre, description: description },
      });
      navigate("/client/interventions/" + intervention._id);
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) return <p>Chargement...</p>;

  return (
    <div className="card">
      <h2>Signaler une panne</h2>

      {!error && sites.length === 0 && <p>Crée d'abord un site dans « Mes sites ».</p>}

      <form onSubmit={signaler}>
        <label>Site</label>
        <select value={site} onChange={(e) => setSite(e.target.value)} required>
          <option value="">-- Choisir un site --</option>
          {sites.map((s) => (
            <option key={s._id} value={s._id} disabled={!s.secteur?.actif}>
              {s.nom} ({s.secteur?.code || "secteur indisponible"}){!s.secteur?.actif ? " - secteur inactif ou indisponible" : ""}
            </option>
          ))}
        </select>

        <label>Titre</label>
        <input value={titre} onChange={(e) => setTitre(e.target.value)} required />

        <label>Description</label>
        <textarea rows="4" value={description} onChange={(e) => setDescription(e.target.value)} required />

        {error && <p className="error">{error}</p>}

        <button type="submit" disabled={!sites.some((s) => s.secteur?.actif)}>Envoyer le signalement</button>
      </form>
    </div>
  );
}
