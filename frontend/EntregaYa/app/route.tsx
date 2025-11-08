import React, { useEffect, useState } from "react";
import MapView, { Marker, Polyline } from "react-native-maps";
import { View, Text, ActivityIndicator, StyleSheet, ScrollView, Button, TouchableOpacity, Alert } from "react-native";
import { router } from "expo-router";
import { apiFetch } from "../utils/api";
import { getOptimizedRoute } from "../utils/maps";
import { Linking } from "react-native";
import * as Location from "expo-location";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import * as Storage from "../utils/storage";
import { Ionicons } from "@expo/vector-icons";

interface Ruta {
  id: number;
  fecha: string;
  estado: string;
}

interface PuntoEntrega {
  id: number;
  nombre_punto: string;
  direccion: string;
  latitude: number;
  longitude: number;
  orden: number;
  entrega_estado?: string | null;
}

interface EntregaDetalle {
  nombre_punto: string;
  direccion: string;
  producto: string;
  estado: string;
  timestamp: string;
  observaciones?: string;
}

export default function RouteScreen() {
  const [puntos, setPuntos] = useState<PuntoEntrega[]>([]);
  const [rutaActual, setRutaActual] = useState<Ruta | null>(null);
  const [rutaPolyline, setRutaPolyline] = useState<{ latitude: number; longitude: number }[]>([]);
  const [legs, setLegs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [userLocation, setUserLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const colors = ["#FF0000", "#00AA00", "#0000FF", "#FFA500", "#800080"];

  useEffect(() => {
    async function fetchRoute() {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== "granted") {
          Alert.alert("Permiso de ubicación denegado");
          return;
        }

        const userId = await Storage.getUserId();
        if (!userId) {
          console.log("No se encontró el id del usuario");
          return;
        }

        const respuesta = await apiFetch(`/rutas/${userId}/activas`);

        if (!respuesta || !Array.isArray(respuesta.rutas)) {
          console.log("Respuesta de rutas inválida:", respuesta);
          return;
        }

        // Filtrar solo rutas en curso
        const rutasEnCurso = respuesta.rutas.filter((r: any) => r.estado === "en_curso");

        if (rutasEnCurso.length === 0) {
          console.log("No hay rutas en curso para el usuario", userId);
          return;
        }
        
        // Tomar la primera ruta en curso de forma segura
        const primeraRuta = rutasEnCurso[0];
        if (!primeraRuta || primeraRuta.id == null) {
          console.log("La primera ruta en curso no tiene id válido:", primeraRuta);
          return;
        }

        const rutaObtenida: Ruta = {
          id: primeraRuta.id,
          fecha: primeraRuta.fecha,
          estado: primeraRuta.estado,
        };
        setRutaActual(rutaObtenida);

        const loc = await Location.getCurrentPositionAsync({});
        const currentPos = {
          latitude: loc.coords.latitude,
          longitude: loc.coords.longitude,
        };
        setUserLocation(currentPos);

        const data = await apiFetch(`/puntosEntrega/${rutaObtenida.id}`);
        if (!data || !Array.isArray(data.puntos)) {
          console.log("Respuesta de puntos inválida:", data);
          return;
        }
        console.log(data);
        const puntosNormalizados: PuntoEntrega[] = data.puntos.map((p: any) => ({
  id: p.id,
  nombre_punto: p.nombre_punto,
  direccion: p.direccion,
  latitude: parseFloat(p.latitud),
  longitude: parseFloat(p.longitud),
  orden: p.orden,
  entrega_estado: p.entrega_estado,
}));

        // Solo puntos en curso
        const puntosEnCurso = puntosNormalizados;

        // Si no hay puntos en curso, no falles por índices
        if (puntosEnCurso.length === 0) {
          setPuntos([]);
          setRutaPolyline([]);
          setLegs([]);
          return;
        }

        const { polylineCoords, legs, waypointOrder } = await getOptimizedRoute(
          currentPos,
          puntosEnCurso
        );

        const puntosOrdenados =
          Array.isArray(waypointOrder) && waypointOrder.length > 0
            ? waypointOrder.map((i) => puntosEnCurso[i]).filter(Boolean)
            : puntosEnCurso;

        setPuntos(puntosOrdenados);
        setRutaPolyline(polylineCoords || []);
        setLegs(legs || []);
      } catch (err: any) {
        console.error("Error cargando ruta:", err);
        Alert.alert("Error", "No se pudo cargar la ruta. Intenta más tarde.");
      } finally {
        setLoading(false);
      }
    }
    fetchRoute();
  }, []);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
        <Text>Cargando ruta...</Text>
      </View>
    );
  }

  // Si no hay ruta en curso, mostrar mensaje y botón Home
  if (!rutaActual) {
    return (
      <View style={styles.center}>
        <TouchableOpacity
          style={styles.homeButton}
          onPress={() => router.replace("/")}
        >
          <Ionicons name="home" size={28} color="#fff" />
        </TouchableOpacity>
        <Text>No hay rutas en curso</Text>
      </View>
    );
  }

  // Si no hay puntos para la ruta en curso
  if (!Array.isArray(puntos) || puntos.length === 0) {
    return (
      <View style={styles.center}>
        <TouchableOpacity
          style={styles.homeButton}
          onPress={() => router.replace("/")}
        >
          <Ionicons name="home" size={28} color="#fff" />
        </TouchableOpacity>
        <Text>No hay puntos de entrega para esta ruta</Text>
        <Button
          title="Generar Reporte"
          onPress={() => generarReportePDFSafe(rutaActual)}
        />
        <Button
          title="Finalizar Ruta"
          onPress={() => finalizarRuta(rutaActual)}
        />
      </View>
    );
  }

  function abrirEnWaze(lat: number, lon: number) {
    const url = `waze://?ll=${lat},${lon}&navigate=yes`;
    Linking.canOpenURL(url)
      .then((supported) => {
        if (supported) {
          Linking.openURL(url);
        } else {
          const webUrl = `https://waze.com/ul?ll=${lat},${lon}&navigate=yes`;
          Linking.openURL(webUrl);
        }
      })
      .catch((err) => console.error("Error abriendo Waze:", err));
  }

  async function finalizarRuta(ruta: Ruta | null) {
    if (!ruta || ruta.id == null) {
      Alert.alert("Error", "Ruta inválida para finalizar");
      return;
    }
    const result = await apiFetch(`/rutas/${ruta.id}`, {
          method: "PUT"
        });
        Alert.alert("Confirmación", `Ruta finalizada con exito`);
        router.replace("/");
  }

  async function generarReportePDFSafe(ruta: Ruta | null) {
    if (!ruta || ruta.id == null) {
      Alert.alert("Error", "Ruta inválida para generar reporte.");
      return;
    }
    await generarReportePDF(ruta.id);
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
          ${detalle
            .map(
              (d: EntregaDetalle) => `
            <tr>
              <td>${d.nombre_punto}</td>
              <td>${d.direccion}</td>
              <td>${d.producto}</td>
              <td>${d.estado}</td>
              <td>${new Date(d.timestamp).toLocaleString()}</td>
              <td>${d.observaciones || ""}</td>
            </tr>
          `
            )
            .join("")}
        </table>
      `;

      const { uri } = await Print.printToFileAsync({ html });
      await Sharing.shareAsync(uri);
    } catch (err) {
      console.error("Error generando reporte PDF:", err);
      Alert.alert("Error", "No se pudo generar el reporte.");
    }
  }

  return (
    <View style={{ flex: 1 }}>
      <TouchableOpacity
        style={styles.homeButton}
        onPress={() => router.replace("/")}
      >
        <Ionicons name="home" size={28} color="#fff" />
      </TouchableOpacity>

      <MapView
        style={styles.map}
        initialRegion={{
          latitude: userLocation ? userLocation.latitude : puntos[0]?.latitude ?? 14.613, // fallback seguro
          longitude: userLocation ? userLocation.longitude : puntos[0]?.longitude ?? -90.535,
          latitudeDelta: 0.05,
          longitudeDelta: 0.05,
        }}
      >
        {userLocation && (
          <Marker coordinate={userLocation} title="Tu ubicación" pinColor="#000000" />
        )}

        {puntos.map((p, idx) => {
          let acumulado = 0;
          for (let i = 0; i <= idx; i++) {
            acumulado += legs[i]?.duration?.value || 0;
          }
          const etaAcumuladoMin = Math.ceil(acumulado / 60);
          const etaTramoSeg = legs[idx]?.duration?.value || 0;
          const etaTramoMin = Math.ceil(etaTramoSeg / 60);

          return (
            <Marker
              key={p.id}
              coordinate={{ latitude: p.latitude, longitude: p.longitude }}
              title={`${idx + 1}. ${p.nombre_punto}`}
              description={`ETA tramo: ${etaTramoMin} min | ETA acumulado: ${etaAcumuladoMin} min`}
              pinColor={colors[idx % colors.length]}
            />
          );
        })}

        {rutaPolyline.length > 0 && (
          <Polyline coordinates={rutaPolyline} strokeColor="#00AAFF" strokeWidth={4} />
        )}
      </MapView>

      <ScrollView style={styles.list}>
        {puntos.map((p, idx) => {
          let acumulado = 0;
          for (let i = 0; i <= idx; i++) {
            acumulado += legs[i]?.duration?.value || 0;
          }
          const etaAcumuladoMin = Math.ceil(acumulado / 60);
          const etaTramoSeg = legs[idx]?.duration?.value || 0;
          const etaTramoMin = Math.ceil(etaTramoSeg / 60);

          return (
            <View key={p.id} style={styles.listItem}>
              <View style={[styles.colorBox, { backgroundColor: colors[idx % colors.length] }]} />
              <View style={{ flex: 1 }}>
                <Text style={styles.listText}>
                  {idx + 1}. {p.nombre_punto}
                  {"\n"}Dirección: {p.direccion}
                  {"\n"}ETA tramo: {etaTramoMin} min | ETA acumulado: {etaAcumuladoMin} min
                </Text>
                <Button
                  title="Escanear QR"
                  onPress={() => router.push(`/qrscanner?puntoId=${p.id}`)}
                  disabled={!!p.entrega_estado}
                />
                <Button title="Abrir en Waze" onPress={() => abrirEnWaze(p.latitude, p.longitude)} />
              </View>
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  map: { flex: 2 },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  list: { flex: 1, backgroundColor: "#f9f9f9", padding: 10 },
  listItem: { flexDirection: "row", alignItems: "center", marginBottom: 10 },
  colorBox: { width: 15, height: 15, marginRight: 10 },
  listText: { fontSize: 14, color: "#333" },
  homeButton: {
    position: "absolute",
    top: 50,
    left: 20,
    zIndex: 10,
    backgroundColor: "rgba(0,0,0,0.5)",
    borderRadius: 20,
    padding: 6,
  },
});
