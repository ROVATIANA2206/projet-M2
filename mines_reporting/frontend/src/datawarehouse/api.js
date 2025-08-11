// src/datawarehouse/api.js
import axios from "axios";

const API_BASE = "/api/exportations";

export const fetchParProduit = () =>
  axios.get(`${API_BASE}/par-produit/`);

export const fetchParSociete = () =>
  axios.get(`${API_BASE}/par-societe/`);

export const fetchParAnnee = () =>
  axios.get(`${API_BASE}/par-annee/`);
