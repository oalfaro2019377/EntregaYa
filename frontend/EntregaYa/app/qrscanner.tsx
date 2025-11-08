import React, { useState } from "react";
import { View, Text, Button, StyleSheet, Alert } from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import { useLocalSearchParams, router } from "expo-router";
import { apiFetch } from "../utils/api";
import { Ionicons } from "@expo/vector-icons";
import { TouchableOpacity } from "react-native";

export default function QrScanner() {
  const [scanned, setScanned] = useState(false);
  const [qrData, setQrData] = useState<any>(null);
  const [permission, requestPermission] = useCameraPermissions();

  const { puntoId } = useLocalSearchParams<{ puntoId: string }>();
  const puntoIdNum = parseInt(puntoId, 10);

  if (!permission) return <Text>Solicitando permisos...</Text>;
  if (!permission.granted) {
    return (
      <View style={styles.center}>
        <Button title="Dar permiso de cámara" onPress={requestPermission} />
      </View>
    );
  }

  const handleBarCodeScanned = (result: { type: string; data: string }) => {
  if (scanned) return;
  setScanned(true);

  try {
    const parsed = JSON.parse(result.data);

    if (parsed.punto_id !== puntoIdNum) {
      Alert.alert("Error", `El QR corresponde al punto ${parsed.punto_id}, no al seleccionado ${puntoIdNum}`);
      setTimeout(() => setScanned(false), 1000);
      return;
    }

    setQrData(parsed);
    Alert.alert("QR Escaneado", `QR válido para punto ${parsed.punto_id}`);
  } catch {
    Alert.alert("Error", "QR inválido o malformado");
    setTimeout(() => setScanned(false), 1000);
  }
};




  const confirmarEntrega = async (estado: "exitosa" | "fallida") => {
  if (!qrData) {
    Alert.alert("Error", "Primero escanea un QR válido");
    return;
  }
  try {
    const body = {
      estado,
      observaciones: estado === "fallida" ? "Entrega fallida manual" : "Entrega exitosa",
    };
    const result = await apiFetch(`/puntosEntrega/${qrData.punto_id}/confirmar`, {
      method: "POST",
      body: JSON.stringify(body),
    });
    Alert.alert("Confirmación", `Entrega registrada con estado: ${result.estado}`);
    router.replace("/route");
  } catch (err) {
    Alert.alert("Error", "No se pudo confirmar la entrega");
    console.error(err);
  }
};


  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.backButton}
        onPress={() => router.replace("/route")}
      >
        <Ionicons name="arrow-back" size={28} color="#fff" />
      </TouchableOpacity>

      <CameraView
        style={StyleSheet.absoluteFillObject}
        facing="back"
        onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
      />

      {scanned && (
        <View style={styles.actions}>
          <Button title="Confirmar Éxito" onPress={() => confirmarEntrega("exitosa")} />
          <Button title="Confirmar Fallo" onPress={() => confirmarEntrega("fallida")} />
          <Button title="Escanear de nuevo" onPress={() => setScanned(false)} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: {flex: 1, justifyContent: "center", alignItems: "center"},
  actions: {
    position: "absolute",
    bottom: 40,
    left: 20,
    right: 20,
    flexDirection: "column",
    gap: 10,
  },
  backButton: {
    position: "absolute",
    top: 50,
    left: 20,
    zIndex: 10,
    backgroundColor: "rgba(0,0,0,0.5)",
    borderRadius: 20,
    padding: 6,
  },
});
