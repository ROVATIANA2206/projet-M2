// src/App.jsx
import React, { Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';

import Login from './pages/Login';
import Register from './pages/Register';

import AdminLayout from './layout/AdminLayout';
import AdminDashboard from './pages/AdminDashboard';
import UserManagement from './pages/UserManagement';
import ExportAddPage from './exportation/ExportAddPage';
import ExportList from './exportation/ExportList';
import ExportDashboard from './exportation/ExportDashboard';
import OrdreVersementList from './ov/OrdreVersementList';
import DirectionList from './ov/DirectionList';

import AgentLayout from './layout/AgentLayout';
import AgentDashboard from './pages/AgentDashboard';
import AgentExports from './pages/AgentExports'; // <--- ajouté

import AnalystDashboard from './pages/AnalystDashboard';
import WarehouseDashboard from './datawarehouse/WarehouseDashboard';
import DashboardWarehouse from './datawarehouse/DashboardWarehouse';
import FactsTable from './datawarehouse/FactsTable';

import { isTokenValid, getTokenPayload } from './utils/auth'; // utilitaires JWT

// Wrapper de protection
function RequireAuth({ children, allowedRoles }) {
  const location = useLocation();
  const token = localStorage.getItem('accessToken') || localStorage.getItem('token');
  if (!isTokenValid(token)) {
    return <Navigate to="/" state={{ from: location }} replace />;
  }
  const payload = getTokenPayload(token);
  const role = payload?.role || localStorage.getItem('userRole') || localStorage.getItem('userType');
  if (allowedRoles && !allowedRoles.includes(role)) {
    return <Navigate to="/unauthorized" replace />;
  }
  return children;
}

export default function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<div className="p-4 text-center">Chargement...</div>}>
        <Routes>
          {/* Auth */}
          <Route path="/" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Admin Section */}
          <Route
            path="/admin/*"
            element={
              <RequireAuth allowedRoles={['admin', 'superadmin']}>
                <AdminLayout />
              </RequireAuth>
            }
          >
            <Route index element={<AdminDashboard />} />
            <Route path="users" element={<UserManagement />} />
            <Route path="exports" element={<ExportList />} />
            <Route path="exports/add" element={<ExportAddPage />} />
            <Route path="exports/dashboard" element={<ExportDashboard />} />
            <Route path="ordre-versement" element={<OrdreVersementList />} />
            <Route path="directions" element={<DirectionList />} />
            <Route path="warehouse" element={<WarehouseDashboard />} />
            <Route path="warehouse/reports" element={<DashboardWarehouse />} />
            <Route path="warehouse/facts" element={<FactsTable />} />
          </Route>

          {/* Agent Section */}
          <Route
            path="/agent/*"
            element={
              <RequireAuth allowedRoles={['agent']}>
                <AgentLayout />
              </RequireAuth>
            }
          >
            <Route index element={<AgentDashboard />} />
            <Route path="export" element={<AgentExports />} />
          </Route>

          {/* Analyst Section */}
          <Route
            path="/analyst"
            element={
              <RequireAuth allowedRoles={['analyst']}>
                <AnalystDashboard />
              </RequireAuth>
            }
          />

          {/* Unauthorized */}
          <Route
            path="/unauthorized"
            element={
              <div className="p-6 text-center">
                <h1 className="text-xl font-bold mb-2">Accès refusé</h1>
                <p>Vous n’avez pas les permissions nécessaires pour voir cette page.</p>
              </div>
            }
          />

          {/* Catch-all */}
          <Route path="*" element={<p className="p-4 text-center">Page non trouvée</p>} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
