// assets/js/api.js
const BASE_URL = "http://localhost:8080/api";
const TOKEN = localStorage.getItem("accessToken");

export async function apiFetch(endpoint, options = {}) {
  const headers = options.headers || {};
  if (TOKEN) headers.Authorization = `Bearer ${TOKEN}`;

  const res = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });
  const data = await res.json();
  return { res, data };
}
