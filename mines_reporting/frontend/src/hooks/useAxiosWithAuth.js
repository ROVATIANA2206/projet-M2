// src/hooks/useAxiosWithAuth.js
import { useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { isTokenValid } from '../utils/auth';

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_BASE,
  timeout: 15000,
});

export default function useAxiosWithAuth() {
  const navigate = useNavigate();

  useEffect(() => {
    const req = api.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem('accessToken') || localStorage.getItem('token');
        if (token && isTokenValid(token)) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (err) => Promise.reject(err)
    );

    const res = api.interceptors.response.use(
      (r) => r,
      (error) => {
        if (error.response?.status === 401) {
          // token invalide / expiré
          localStorage.removeItem('accessToken');
          localStorage.removeItem('token');
          localStorage.removeItem('userRole');
          navigate('/', { replace: true });
        }
        return Promise.reject(error);
      }
    );

    return () => {
      api.interceptors.request.eject(req);
      api.interceptors.response.eject(res);
    };
  }, [navigate]);

  return api;
}
