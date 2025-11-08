import React, { useEffect, useState } from "react";
import { View, Text, Button, StyleSheet, FlatList, TouchableOpacity, Image, Alert } from "react-native";
import { apiFetch } from "../../utils/api";
import * as Storage from "../../utils/storage";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";

interface Ruta {
  id: number;
  fecha: string;
  estado: string;
}

interface PuntoEntrega {
  id: number;
  nombre_punto: string;
  direccion: string;
}

export default function ListaRutasScreen() {
  const insets = useSafeAreaInsets();
  const [rutas, setRutas] = useState<Ruta[]>([]);
  const [puntosPorRuta, setPuntosPorRuta] = useState<Record<number, PuntoEntrega[]>>({});
  const [expandedRuta, setExpandedRuta] = useState<number | null>(null);
  const [qrBase64, setQrBase64] = useState<string | null>(null);

  useEffect(() => {
    fetchRutas();
  }, []);

  async function fetchRutas() {
    try {
      const userId = await Storage.getUserId();
      if (!userId) {
        Alert.alert("Error", "No se encontró el usuario");
        return;
      }
      const data = await apiFetch(`/rutas/${userId}`);
      setRutas(data.rutas);
    } catch (err) {
      console.error("Error cargando rutas:", err);
      Alert.alert("Error", "No se pudieron cargar las rutas");
    }
  }

  async function fetchPuntos(rutaId: number) {
    try {
      if (expandedRuta === rutaId) {
        setExpandedRuta(null);
        return;
      }
      if (!puntosPorRuta[rutaId]) {
        const data = await apiFetch(`/puntosEntrega/${rutaId}`);
        setPuntosPorRuta((prev) => ({ ...prev, [rutaId]: data.puntos }));
      }
      setExpandedRuta(rutaId);
    } catch (err) {
      console.error("Error cargando puntos:", err);
    }
  }

  async function generarQR(puntoId: number, rutaId: number) {
    try {
      const data = await apiFetch("/qr/generar", {
        method: "POST",
        body: JSON.stringify({ routeId: rutaId, puntoId, productoId: 1 }),
      });
      setQrBase64(data.qr);
    } catch (err) {
      Alert.alert("Error", "No se pudo generar el QR");
      console.error(err);
    }
  }

  async function generarReportePDF(rutaId: number) {
    try {
      const data = await apiFetch(`/reportes/${rutaId}`);
      const { resumen, detalle } = data;

      const html = `
        <h1 style="text-align:center;">Reporte de Entregas - Ruta ${rutaId}</h1>
        <h3>Resumen</h3>
        <p>Total: ${resumen.total}</p>
        <p>Exitosas: ${resumen.exitosas}</p>
        <p>Fallidas: ${resumen.fallidas}</p>
        <h3>Detalle</h3>
        <table border="1" cellspacing="0" cellpadding="5" width="100%">
          <tr>
            <th>Punto</th>
            <th>Dirección</th>
            <th>Producto</th>
            <th>Estado</th>
            <th>Fecha</th>
            <th>Observaciones</th>
          </tr>
          ${detalle.map((d: any) => `
            <tr>
              <td>${d.nombre_punto}</td>
              <td>${d.direccion}</td>
              <td>${d.producto}</td>
              <td>${d.estado}</td>
              <td>${new Date(d.timestamp).toLocaleString()}</td>
              <td>${d.observaciones || ''}</td>
            </tr>
          `).join('')}
        </table>
      `;

      const { uri } = await Print.printToFileAsync({ html });
      await Sharing.shareAsync(uri);
    } catch (err) {
      Alert.alert("Error", "No se pudo generar el reporte");
      console.error(err);
    }
  }

  async function crearRuta() {
    try {
      const userId = await Storage.getUserId();
      if (!userId) {
        Alert.alert("Error", "No se encontró el usuario");
        return;
      }

      const hoy = new Date().toISOString().split("T")[0]; // YYYY-MM-DD
      await apiFetch("/rutas", {
        method: "POST",
        body: JSON.stringify({ usuario_id: userId, fecha: hoy }),
      });

      Alert.alert("Confirmación", "Ruta creada con éxito");
      fetchRutas(); // refrescar lista
    } catch (err) {
      Alert.alert("Error", "No se pudo crear la ruta");
      console.error(err);
    }
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <View style={[styles.container, { paddingTop: insets.top + 12 }]}>
        <Text style={styles.title}>Listado de Rutas</Text>
        <FlatList
          data={rutas}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <View style={styles.rutaContainer}>
              <TouchableOpacity style={styles.item} onPress={() => fetchPuntos(item.id)}>
                <Text style={styles.rutaTitle}>Ruta #{item.id}</Text>
                <Text>Estado: {item.estado}</Text>
                <Text>Fecha: {new Date(item.fecha).toLocaleDateString()}</Text>
              </TouchableOpacity>

              {expandedRuta === item.id && (
                item.estado === "finalizada" ? (
                  <View style={{ marginTop: 10 }}>
                    <Button title="Generar Reporte" onPress={() => generarReportePDF(item.id)} />
                  </View>
                ) : (
                  puntosPorRuta[item.id] && (
                    <FlatList
                      data={puntosPorRuta[item.id]}
                      keyExtractor={(punto) => punto.id.toString()}
                      renderItem={({ item: punto }) => (
                        <View style={styles.puntoItem}>
                          <Text>{punto.nombre_punto}</Text>
                          <Text>{punto.direccion}</Text>
                          <Button title="Generar QR" onPress={() => generarQR(punto.id, item.id)} />
                        </View>
                      )}
                    />
                  )
                )
              )}
            </View>
          )}
        />

        {qrBase64 && (
          <View style={styles.qrContainer}>
            <Text style={styles.title}>QR generado:</Text>
            <Image source={{ uri: qrBase64 }} style={{ width: 200, height: 200 }} />
          </View>
        )}

        {/* 👇 Botón flotante para crear ruta */}
        <TouchableOpacity style={styles.fab} onPress={crearRuta}>
          <Ionicons name="add" size={32} color="#fff" />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#fff",
  },
  container: { flex: 1, paddingHorizontal: 20 },
  title: { fontSize: 18, fontWeight: "bold", marginVertical: 10, textAlign: "center" },
  rutaContainer: { marginBottom: 20 },
  rutaTitle: { fontSize: 16, fontWeight: "bold" },
  item: {
    padding: 10,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 5,
    backgroundColor: "#f9f9f9",
  },
  puntoItem: {
    padding: 8,
    marginLeft: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  qrContainer: { alignItems: "center", marginTop: 20 },
  fab: {
    position: "absolute",
    bottom: 30,
    right: 30,
    backgroundColor: "#007AFF",
    borderRadius: 50,
    width: 60,
    height: 60,
    justifyContent: "center",
    alignItems: "center",
  },
});