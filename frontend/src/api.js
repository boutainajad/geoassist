// En local, Vite transmet /api au backend (voir vite.config.js).
const API_URL = (import.meta.env.VITE_API_URL?.trim() || "/api").replace(/\/+$/, "");

export async function api(path, options = {}) {
  const token = localStorage.getItem("token");

  const headers = { Accept: "application/json" };
  if (options.body !== undefined) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = "Bearer " + token;

  let response;
  try {
    response = await fetch(API_URL + path, {
      method: options.method || "GET",
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      signal: options.signal,
    });
  } catch (err) {
    if (err.name === "AbortError") throw err;
    throw new Error("Impossible de joindre l'API. Vérifie que le backend est démarré et que l'adresse VITE_API_URL est correcte.");
  }

  const data = await response.json().catch((err) => {
    if (err.name === "AbortError") throw err;
    return null;
  });

  if (response.status === 401 && token && path !== "/auth/login" && localStorage.getItem("token") === token) {
    localStorage.removeItem("token");
    window.dispatchEvent(new Event("auth:expired"));
  }

  if (!response.ok) {
    const erreur = new Error(data?.message || (response.status === 403
      ? "Tu n'as pas l'autorisation d'accéder à ces données."
      : "Erreur API (" + response.status + "). Vérifie que le backend et MongoDB sont démarrés."));
    erreur.status = response.status;
    throw erreur;
  }

  if (data === null && response.status !== 204) {
    throw new Error("L'API n'a pas renvoyé de JSON valide. Vérifie l'adresse VITE_API_URL (elle doit se terminer par /api).");
  }

  return data;
}
