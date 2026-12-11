import assert from "node:assert/strict";
import { after, before, beforeEach, test } from "node:test";
import { fileURLToPath } from "node:url";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { randomUUID } from "node:crypto";
import { createServer } from "vite";

const root = fileURLToPath(new URL("../", import.meta.url));
const serveurs = [];
let api;
let requete;
let evenements;
let reponse;
const ancienFetch = globalThis.fetch;
const ancienStorage = globalThis.localStorage;
const ancienneWindow = globalThis.window;

async function chargerApi(adresse) {
  const serveur = await createServer({
    root,
    configFile: false,
    envDir: false,
    cacheDir: join(tmpdir(), "geoassist-api-tests-" + randomUUID()),
    optimizeDeps: { noDiscovery: true },
    define: { "import.meta.env.VITE_API_URL": JSON.stringify(adresse) },
    server: { middlewareMode: true, watch: null, hmr: false, ws: false },
  });
  serveurs.push(serveur);
  return (await serveur.ssrLoadModule("/src/api.js")).api;
}

before(async () => { api = await chargerApi(""); });
beforeEach(() => {
  const stockage = new Map();
  globalThis.localStorage = {
    getItem: (cle) => stockage.get(cle) ?? null,
    setItem: (cle, valeur) => stockage.set(cle, valeur),
    removeItem: (cle) => stockage.delete(cle),
  };
  evenements = 0;
  globalThis.window = new EventTarget();
  window.addEventListener("auth:expired", () => { evenements += 1; });
  reponse = new Response("[]", { headers: { "Content-Type": "application/json" } });
  globalThis.fetch = async (url, options) => {
    requete = { url, ...options };
    return reponse;
  };
});
after(async () => {
  await Promise.all(serveurs.map((serveur) => serveur.close()));
  globalThis.fetch = ancienFetch;
  if (ancienStorage === undefined) delete globalThis.localStorage;
  else globalThis.localStorage = ancienStorage;
  if (ancienneWindow === undefined) delete globalThis.window;
  else globalThis.window = ancienneWindow;
});

test("sans adresse configurée, /api est utilisé et la liste reste une liste", async () => {
  const sites = [{ _id: "site-1", nom: "Site MongoDB" }];
  reponse = Response.json(sites);
  localStorage.setItem("token", "session-test");
  assert.deepEqual(await api("/sites"), sites);
  assert.equal(requete.url, "/api/sites");
  assert.equal(requete.headers.Authorization, "Bearer session-test");
  assert.equal(requete.headers["Content-Type"], undefined);
});

test("une URL personnalisée avec un slash final reste correcte", async () => {
  const apiDistante = await chargerApi(" https://api.example.test/api/ ");
  await apiDistante("/secteurs?actif=true");
  assert.equal(requete.url, "https://api.example.test/api/secteurs?actif=true");
});

test("la connexion envoie le corps JSON attendu par le backend", async () => {
  const corps = { email: "client@example.test", password: "test" };
  reponse = Response.json({ token: "jwt", user: { role: "client" } });
  assert.equal((await api("/auth/login", { method: "POST", body: corps })).token, "jwt");
  assert.equal(requete.method, "POST");
  assert.equal(requete.headers["Content-Type"], "application/json");
  assert.deepEqual(JSON.parse(requete.body), corps);
});

test("401 ferme une session expirée et prévient React", async () => {
  localStorage.setItem("token", "expire");
  reponse = Response.json({ message: "Session invalide" }, { status: 401 });
  await assert.rejects(api("/sites"), { status: 401, message: "Session invalide" });
  assert.equal(localStorage.getItem("token"), null);
  assert.equal(evenements, 1);
});

test("403 conserve la session et affiche le refus du backend", async () => {
  localStorage.setItem("token", "valide");
  reponse = Response.json({ message: "Acces refuse" }, { status: 403 });
  await assert.rejects(api("/sites"), { status: 403, message: "Acces refuse" });
  assert.equal(localStorage.getItem("token"), "valide");
  assert.equal(evenements, 0);
});

test("une ancienne réponse 401 ne supprime pas une nouvelle session", async () => {
  localStorage.setItem("token", "ancienne");
  globalThis.fetch = async () => {
    localStorage.setItem("token", "nouvelle");
    return Response.json({ message: "Session expiree" }, { status: 401 });
  };
  await assert.rejects(api("/auth/me"), { status: 401 });
  assert.equal(localStorage.getItem("token"), "nouvelle");
  assert.equal(evenements, 0);
});

test("un mauvais mot de passe n'émet pas une expiration de session", async () => {
  localStorage.setItem("token", "valide");
  reponse = Response.json({ message: "Identifiants invalides" }, { status: 401 });
  await assert.rejects(api("/auth/login", { method: "POST", body: {} }), { status: 401 });
  assert.equal(localStorage.getItem("token"), "valide");
  assert.equal(evenements, 0);
});

test("une panne réseau explique le problème sans supprimer le jeton", async () => {
  localStorage.setItem("token", "valide");
  globalThis.fetch = async () => { throw new TypeError("Failed to fetch"); };
  await assert.rejects(api("/auth/me"), /Impossible de joindre l'API/);
  assert.equal(localStorage.getItem("token"), "valide");
});

test("une page HTML reçue à la place du JSON signale une mauvaise adresse", async () => {
  reponse = new Response("<!doctype html><html></html>");
  await assert.rejects(api("/sites"), /JSON valide/);
});

test("une erreur serveur conserve la session", async () => {
  localStorage.setItem("token", "valide");
  reponse = new Response("", { status: 500 });
  await assert.rejects(api("/auth/me"), { status: 500 });
  assert.equal(localStorage.getItem("token"), "valide");
});

test("une annulation de filtre reste une annulation, pas une erreur réseau", async () => {
  const controleur = new AbortController();
  controleur.abort();
  globalThis.fetch = async (_url, options) => {
    assert.equal(options.signal, controleur.signal);
    options.signal.throwIfAborted();
  };
  await assert.rejects(api("/interventions", { signal: controleur.signal }), { name: "AbortError" });
});

test("une annulation pendant la lecture JSON reste une annulation", async () => {
  reponse = { json: async () => { throw new DOMException("Annulation", "AbortError"); } };
  await assert.rejects(api("/interventions"), { name: "AbortError" });
});
