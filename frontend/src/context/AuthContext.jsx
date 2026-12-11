import { createContext, useContext, useEffect, useState } from "react";
import { api } from "../api.js";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [tentative, setTentative] = useState(0);

  useEffect(() => {
    function sessionExpiree() {
      setUser(null);
      setError("");
    }
    window.addEventListener("auth:expired", sessionExpiree);
    return () => window.removeEventListener("auth:expired", sessionExpiree);
  }, []);

  useEffect(() => {
    let actif = true;
    const token = localStorage.getItem("token");
    if (!token) {
      setLoading(false);
      return;
    }
    api("/auth/me")
      .then((profil) => {
        if (actif) setUser(profil);
      })
      .catch((err) => {
        if (actif && err.status !== 401) setError(err.message);
      })
      .finally(() => {
        if (actif) setLoading(false);
      });
    return () => { actif = false; };
  }, [tentative]);

  async function login(email, password) {
    const data = await api("/auth/login", {
      method: "POST",
      body: { email: email, password: password },
    });
    localStorage.setItem("token", data.token);
    setUser(data.user);
    return data.user;
  }

  function logout() {
    localStorage.removeItem("token");
    setUser(null);
    setError("");
  }

  if (error) {
    return (
      <div className="container">
        <p className="error" role="alert">{error}</p>
        <button onClick={() => {
          setError("");
          setLoading(true);
          setTentative((valeur) => valeur + 1);
        }}>Réessayer la connexion</button>{" "}
        <button onClick={logout}>Se déconnecter</button>
      </div>
    );
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
