import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Layout({ liens }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function deconnecter() {
    logout();
    navigate("/login");
  }

  return (
    <div>
      <nav className="navbar">
        <strong>GeoAssist</strong>
        {liens.map((lien) => (
          <NavLink key={lien.to} to={lien.to}>
            {lien.label}
          </NavLink>
        ))}
        <span className="spacer"></span>
        <span>
          {user.nom} ({user.role})
        </span>
        <button onClick={deconnecter}>Déconnexion</button>
      </nav>
      <main className="container">
        <Outlet />
      </main>
    </div>
  );
}