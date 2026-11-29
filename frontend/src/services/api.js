const API_URL = import.meta.env.VITE_API_URL || 'https://sharedpet.onrender.com/api';

export function getToken() {
  return localStorage.getItem('sharedpet_token');
}

export function setToken(token) {
  if (token) {
    localStorage.setItem('sharedpet_token', token);
  } else {
    localStorage.removeItem('sharedpet_token');
  }
}

export async function apiRequest(endpoint, { method = 'GET', body, token } = {}) {
  const headers = {
    'Content-Type': 'application/json',
  };

  const authToken = token ?? getToken();
  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`;
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || `Erro na requisição (${response.status})`);
  }

  return data;
}