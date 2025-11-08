// EntregaYa/utils/api.ts
import { getToken } from "./storage";

export async function apiFetch(endpoint: string, options: RequestInit = {}) {
  const token = await getToken();

  const res = await fetch(`${process.env.EXPO_PUBLIC_API_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  if (!res.ok) {
    throw new Error(`Error en API: ${res.status}`);
  }

  return res.json();
}
