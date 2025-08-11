// src/utils/auth.js
export function isTokenValid(token = localStorage.getItem('accessToken')) {
    if (!token) return false;
    try {
      const parts = token.split('.');
      if (parts.length !== 3) return false;
      const payload = JSON.parse(atob(parts[1].replaceAll('-', '+').replaceAll('_', '/')));
      const now = Math.floor(Date.now() / 1000);
      return typeof payload.exp === 'number' && payload.exp > now;
    } catch {
      return false;
    }
  }
  
  export function getTokenPayload(token = localStorage.getItem('accessToken')) {
    if (!token) return null;
    try {
      const parts = token.split('.');
      if (parts.length !== 3) return null;
      return JSON.parse(atob(parts[1].replaceAll('-', '+').replaceAll('_', '/')));
    } catch {
      return null;
    }
  }
  
  export function logout() {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('userRole');
    window.location.href = '/';
  }
  