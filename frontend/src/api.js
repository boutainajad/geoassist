const API_URL = import.meta.env.VITE_API_URL;

export async function api(path, options = {}) {
  const token = localStorage.getItem("token");

  const headers = { "Content-Type": "application/json" };
  if (token) headers.Authorization = "Bearer " + token;

  const response = await fetch(API_URL + path, {
    method: options.method || "GET",
    headers: headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  const data = await response.json().catch(() => null);

  if (response.status === 401 && token && path !== "/auth/login") {
    localStorage.removeItem("token");
    window.location.href = "/login";
  }

  if (!response.ok) {
    const erreur = new Error((data && data.message) || "Erreur serveur");
    erreur.status = response.status;
    throw erreur;
  }

  return data;
}