// EntregaYa/app/_layout.tsx
import React, { useEffect, useState } from "react";
import { Slot, Redirect } from "expo-router";
import { getToken } from "../utils/storage";
import { ActivityIndicator, View } from "react-native";

export default function RootLayout() {
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    async function checkAuth() {
      try {
        const storedToken = await getToken();
        console.log("¿Tengo token?", storedToken);
        setToken(storedToken);
      } catch {
        setToken(null);
      } finally {
        setLoading(false);
      }
    }
    checkAuth();
  }, []);

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return <Slot />;
}
