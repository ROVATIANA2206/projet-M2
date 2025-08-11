// src/layout/AgentLayout.jsx
import React, { useEffect } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { isTokenValid, logout, getTokenPayload } from '../utils/auth';

export default function AgentLayout() {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (!isTokenValid()) {
      logout();
    }
  }, []);

  const payload = getTokenPayload() || {};
  const username = payload.username || 'Agent';

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <header className="bg-white shadow px-6 py-4 flex justify-between items-center">
        <div className="text-lg font-bold">Portail Agent</div>
        <div className="flex items-center gap-4">
          <div className="text-sm">
            Bonjour, <span className="font-semibold">{username}</span>
          </div>
          <button
            onClick={() => logout()}
            className="text-red-600 text-sm px-3 py-1 border border-red-600 rounded hover:bg-red-50"
          >
            Déconnexion
          </button>
        </div>
      </header>

      <main className="flex-1 p-6">
        <Outlet />
      </main>
    </div>
  );
}
