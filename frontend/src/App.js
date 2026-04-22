import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AppProvider, useApp } from "@/context/AppContext";
import Login from "@/pages/Login";
import AdminLayout from "@/pages/AdminLayout";
import ClientPanel from "@/pages/admin/ClientPanel";
import ContratPanel from "@/pages/admin/ContratPanel";
import ModulesPanel from "@/pages/admin/ModulesPanel";
import TarifsPanel from "@/pages/admin/TarifsPanel";
import TVAPanel from "@/pages/admin/TVAPanel";
import RemisesPanel from "@/pages/admin/RemisesPanel";
import DevisesPanel from "@/pages/admin/DevisesPanel";
import ApercuPanel from "@/pages/admin/ApercuPanel";
import DevisList from "@/pages/admin/DevisList";
import Prospect from "@/pages/Prospect";
import ProForma from "@/pages/ProForma";

function RequireAuth({ children }) {
  const { auth } = useApp();
  if (!auth) return <Navigate to="/login" replace />;
  return children;
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<Login />} />

          <Route
            path="/admin"
            element={
              <RequireAuth>
                <AdminLayout />
              </RequireAuth>
            }
          >
            <Route index element={<Navigate to="devis" replace />} />
            <Route path="devis" element={<DevisList />} />
            <Route path="client" element={<ClientPanel />} />
            <Route path="contrat" element={<ContratPanel />} />
            <Route path="modules" element={<ModulesPanel />} />
            <Route path="tarifs" element={<TarifsPanel />} />
            <Route path="tva" element={<TVAPanel />} />
            <Route path="remises" element={<RemisesPanel />} />
            <Route path="devises" element={<DevisesPanel />} />
            <Route path="apercu" element={<ApercuPanel />} />
          </Route>

          <Route
            path="/prospect"
            element={
              <RequireAuth>
                <Prospect />
              </RequireAuth>
            }
          />
          <Route
            path="/proforma"
            element={
              <RequireAuth>
                <ProForma />
              </RequireAuth>
            }
          />

          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}
