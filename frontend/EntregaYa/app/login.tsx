import React, { useState, useEffect } from "react";
import { View, Text, TextInput, Button, StyleSheet, ActivityIndicator, Alert } from "react-native";
import { useRouter } from "expo-router";
import * as LocalAuthentication from "expo-local-authentication";
import  * as Storage from "../utils/storage";

export default function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(true);
  const [hasToken, setHasToken] = useState(false);
  const [biometricEnabled, setBiometricEnabledState] = useState(false);

  useEffect(() => {
    async function checkStoredToken() {
      const token = await Storage.getToken();
      const enabled = await Storage.getBiometricEnabled();
      setHasToken(!!token);
      setBiometricEnabledState(enabled);
      setLoading(false);
    }
    checkStoredToken();
  }, []);

  async function handleLogin() {
  try {
    const res = await fetch(`${process.env.EXPO_PUBLIC_API_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    if (!res.ok) {
      throw new Error("Credenciales Inválidas");
    }

    const { token, usuario } = await res.json();

    await Storage.saveToken(token);
    await Storage.saveUserId(String(usuario.id));
    await Storage.setBiometricEnabled(true);
    await Storage.setSessionActive(true);

    router.replace("/(tabs)");
  } catch (err: any) {
    Alert.alert("Error en login", err?.message ?? String(err));
  }
}


  async function handleBiometricLogin() {
    try {
      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      const isEnrolled = await LocalAuthentication.isEnrolledAsync();

      if (!hasHardware || !isEnrolled) {
        Alert.alert("Biometría no disponible", "Configura FaceID/TouchID en tu dispositivo.");
        return;
      }

      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: "Iniciar sesión con FaceID/TouchID",
        fallbackLabel: "Usar contraseña",
      });

      if (result.success) {
        await Storage.setSessionActive(true);
        router.replace("/(tabs)");
      } else {
        Alert.alert("Autenticación fallida", "Intenta de nuevo o usa tus credenciales.");
      }
    } catch (err) {
      Alert.alert("Error", "No se pudo iniciar sesión con biometría.");
    }
  }

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>EntregaYa - Login</Text>
      <TextInput
        style={styles.input}
        placeholder="Correo electrónico"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
      />
      <TextInput
        style={styles.input}
        placeholder="Contraseña"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />
      <Button title="Ingresar" onPress={handleLogin} />

      {hasToken && biometricEnabled && (
        <View style={{ marginTop: 20 }}>
          <Button title="Ingresar con FaceID" onPress={handleBiometricLogin} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", padding: 20 },
  title: { fontSize: 24, marginBottom: 20, textAlign: "center" },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 10,
    marginBottom: 15,
    borderRadius: 5,
  },
});
