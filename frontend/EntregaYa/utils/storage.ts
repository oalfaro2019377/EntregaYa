// EntregaYa/utils/storage.ts
import * as SecureStore from "expo-secure-store";

const TOKEN_KEY = "token";
const BIOMETRIC_ENABLED_KEY = "biometric_enabled";
const SESSION_ACTIVE_KEY = "session_active";
const USER_ID_KEY = "id";

// Guarda el token de sesión
export async function saveToken(token: string) {
  await SecureStore.setItemAsync(TOKEN_KEY, token);
}

// Obtiene el token
export async function getToken(): Promise<string | null> {
  return await SecureStore.getItemAsync(TOKEN_KEY);
}

// (Opcional) Borra el token — NO lo usaremos en logout para permitir FaceID después
export async function deleteToken() {
  await SecureStore.deleteItemAsync(TOKEN_KEY);
}

// Habilita/deshabilita biometría (se establece tras primer login exitoso)
export async function setBiometricEnabled(enabled: boolean) {
  await SecureStore.setItemAsync(BIOMETRIC_ENABLED_KEY, enabled ? "1" : "0");
}

export async function getBiometricEnabled(): Promise<boolean> {
  const v = await SecureStore.getItemAsync(BIOMETRIC_ENABLED_KEY);
  return v === "1";
}

// Marca la sesión local activa/inactiva (UI/estado), sin borrar token
export async function setSessionActive(active: boolean) {
  await SecureStore.setItemAsync(SESSION_ACTIVE_KEY, active ? "1" : "0");
}

export async function isSessionActive(): Promise<boolean> {
  const v = await SecureStore.getItemAsync(SESSION_ACTIVE_KEY);
  return v === "1";
}

export async function saveUserId(id: string) {
  await SecureStore.setItemAsync(USER_ID_KEY, id);
}

export async function getUserId(): Promise<string | null> {
  return await SecureStore.getItemAsync(USER_ID_KEY);
}