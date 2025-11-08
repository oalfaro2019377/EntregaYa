// EntregaYa/app/index.tsx
import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, ActivityIndicator, TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";
import { getToken, isSessionActive, setSessionActive } from "../../utils/storage";
import { Ionicons } from "@expo/vector-icons";

export default function HomeScreen() {
  const [loading, setLoading] = useState(true);
  const [sessionActive, setSessionActiveState] = useState(false);
  const router = useRouter();

  useEffect(() => {
    async function checkAuth() {
      const active = await isSessionActive();
      setSessionActiveState(active);
      setLoading(false);
    }
    checkAuth();
  }, []);

  // 👇 useEffect para manejar redirección cuando la sesión no está activa
  useEffect(() => {
    if (!loading && !sessionActive) {
      router.replace("/login");
    }
  }, [loading, sessionActive]);

  async function handleLogout() {
    await setSessionActive(false);
    setSessionActiveState(false);
    // 👇 ya no llamamos router.replace aquí, porque el useEffect lo hará
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Ícono de logout */}
      <TouchableOpacity style={styles.logoutIcon} onPress={handleLogout}>
        <Ionicons name="log-out-outline" size={28} color="#333" />
      </TouchableOpacity>

      <Text style={styles.title}>Bienvenido, Oscar 👋</Text>
      <Text style={styles.subtitle}>EntregaYa listo para tus rutas</Text>

      <View style={{ marginTop: 20 }}>
        <TouchableOpacity
          style={styles.routeButton}
          onPress={() => router.push("/route")}
        >
          <Text style={styles.routeButtonText}>Ver ruta activa</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  container: { flex: 1, justifyContent: "center", alignItems: "center", padding: 20 },
  title: { fontSize: 28, fontWeight: "bold", marginBottom: 10 },
  subtitle: { fontSize: 16, color: "#555" },
  logoutIcon: {
    position: "absolute",
    top: 40,
    right: 20,
  },
  routeButton: {
    backgroundColor: "#007AFF",
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  routeButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});
