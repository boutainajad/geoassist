import { Routes, Route, Navigate } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import Layout from "./components/Layout.jsx";
import Login from "./pages/Login.jsx";
import Accueil from "./pages/Accueil.jsx";
import InterventionDetail from "./pages/InterventionDetail.jsx";
import Sites from "./pages/client/Sites.jsx";
import Signaler from "./pages/client/Signaler.jsx";
import Interventions from "./pages/client/Interventions.jsx";
import Position from "./pages/technicien/Position.jsx";


const liensClient = [
  { to: "/client/sites", label: "Mes sites" },
  { to: "/client/signaler", label: "Signaler une panne" },
  { to: "/client/interventions", label: "Mes interventions" },
];

const liensTechnicien = [{ to: "/technicien", label: "Accueil" }];

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={<Accueil />} />

      <Route
        path="/client"
        element={
          <ProtectedRoute role="client">
            <Layout liens={liensClient} />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="sites" replace />} />
        <Route path="sites" element={<Sites />} />
        <Route path="signaler" element={<Signaler />} />
        <Route path="interventions" element={<Interventions />} />
        <Route path="interventions/:id" element={<InterventionDetail />} />
      </Route>

      <Route
        path="/technicien"
        element={
          <ProtectedRoute role="technicien">
            <Layout liens={liensTechnicien} />
          </ProtectedRoute>
        }
      >
        <Route index element={<p>Espace technicien (J4)</p>} />
      </Route>
      <Route index element={<Position />} />
    </Routes>
  );
}