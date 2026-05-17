import { Ionicons } from "@expo/vector-icons";
import { CameraView, useCameraPermissions } from "expo-camera";
import { useRouter } from "expo-router";
import { collection, onSnapshot, query, where, getDocs } from "firebase/firestore";
import React from "react";
import {
  ActivityIndicator,
  Alert,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Animated,
  Vibration,
} from "react-native";
import { Audio } from "expo-av";
import db from "../../firebase/config";
import FloatingCartBar from "../components/FloatingCartBar";
import Header from "../components/Header";
import ProductCard from "../components/ProductCard";
import { useCart } from "../context/CartContext";

export type Product = {
  id: string;
  nombre: string;
  precio: number;
  imagen: string;
  stock: number;
  categoria: string;
  codigo?: string;
};

export default function Productos() {
  const [productos, setProductos] = React.useState<Product[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [searchQuery, setSearchQuery] = React.useState("");

  const [scanning, setScanning] = React.useState(false);
  const [scanned, setScanned] = React.useState(false);
  const [flashOn, setFlashOn] = React.useState(false);
  const [permission, requestPermission] = useCameraPermissions();

  const [toastVisible, setToastVisible] = React.useState(false);
  const [toastMessage, setToastMessage] = React.useState("");
  const [toastType, setToastType] = React.useState<"success" | "error">("success");
  const toastAnim = React.useRef(new Animated.Value(0)).current;

  const { carrito, addToCart } = useCart();
  const router = useRouter();

  // 🔊 Cargar sonidos
  const [successSound, setSuccessSound] = React.useState<Audio.Sound | null>(null);
  const [errorSound, setErrorSound] = React.useState<Audio.Sound | null>(null);

  React.useEffect(() => {
    const loadSounds = async () => {
      try {
        const success = new Audio.Sound();
        const error = new Audio.Sound();
        await success.loadAsync(require("../../assets/success.mp3"));
        await error.loadAsync(require("../../assets/error.mp3"));
        setSuccessSound(success);
        setErrorSound(error);
      } catch (e) {
        console.warn("⚠️ No se pudieron cargar los sonidos");
      }
    };
    loadSounds();
    return () => {
      successSound?.unloadAsync();
      errorSound?.unloadAsync();
    };
  }, []);

  // 🔁 Cargar productos en tiempo real
  React.useEffect(() => {
    setLoading(true);
    const unsub = onSnapshot(collection(db, "productos"), (snapshot) => {
      const lista = snapshot.docs.map((doc) => ({
        id: doc.id,
        nombre: doc.data().nombre || "Sin nombre",
        precio: doc.data().precio || 0,
        imagen: doc.data().imagen || "",
        stock: doc.data().stock || 0,
        categoria: doc.data().categoria || "General",
        codigo: doc.data().codigo || "",
      }));
      setProductos(lista);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  // 🧾 Toast animado
  const showToast = (message: string, type: "success" | "error" = "success") => {
    setToastMessage(message);
    setToastType(type);
    setToastVisible(true);

    Animated.sequence([
      Animated.timing(toastAnim, { toValue: 1, duration: 250, useNativeDriver: true }),
      Animated.delay(1800),
      Animated.timing(toastAnim, { toValue: 0, duration: 250, useNativeDriver: true }),
    ]).start(() => setToastVisible(false));
  };

  const productosFiltrados = productos.filter((p) =>
    p.nombre.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // 📷 Escanear código
  const handleBarCodeScanned = async (result: any) => {
    if (scanned || !result?.data) return;

    setScanned(true);
    const codigoEscaneado = result.data;
    Vibration.vibrate(100);

    try {
      const q = query(collection(db, "productos"), where("codigo", "==", codigoEscaneado));
      const snap = await getDocs(q);

      if (!snap.empty) {
        const productoData = snap.docs[0].data();
        const producto: Product = {
          id: snap.docs[0].id,
          nombre: productoData.nombre,
          precio: productoData.precio,
          imagen: productoData.imagen,
          stock: productoData.stock,
          categoria: productoData.categoria,
          codigo: productoData.codigo,
        };

        addToCart(producto);
        successSound && (await successSound.replayAsync());
        showToast(`✓ ${producto.nombre} - S/ ${producto.precio.toFixed(2)}`, "success");
      } else {
        Vibration.vibrate([100, 50, 100]);
        errorSound && (await errorSound.replayAsync());
        showToast(`❌ Código no encontrado`, "error");
      }
    } catch (error) {
      console.error("Error buscando producto:", error);
      errorSound && (await errorSound.replayAsync());
      showToast("❌ Error al buscar producto", "error");
    } finally {
      setTimeout(() => setScanned(false), 1500);
    }
  };

  // 🚀 Abrir scanner
  const abrirScanner = async () => {
    if (!permission?.granted) {
      const result = await requestPermission();
      if (!result.granted) {
        Alert.alert("Permiso denegado", "Activa la cámara para escanear códigos");
        return;
      }
    }
    setScanned(false);
    setScanning(true);
  };

  const subtotal = carrito.reduce((s, p) => s + Number(p.precio) * p.cantidad, 0);

  if (loading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#007bff" />
        <Text>Cargando productos...</Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <Header subtotal={subtotal} itemsCount={carrito.length} />

      {/* 🔹 Toast visible en pantalla principal */}
      {toastVisible && (
        <Animated.View
          style={[
            styles.toast,
            {
              backgroundColor: toastType === "success" ? "#4CAF50" : "#F44336",
              opacity: toastAnim,
              transform: [
                {
                  translateY: toastAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [-80, 0],
                  }),
                },
              ],
            },
          ]}
        >
          <Text style={styles.toastText}>{toastMessage}</Text>
        </Animated.View>
      )}

      <TextInput
        placeholder="🔍 Buscar producto..."
        value={searchQuery}
        onChangeText={setSearchQuery}
        style={styles.searchInput}
      />

      <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 100 }}>
        {productosFiltrados.length > 0 ? (
          productosFiltrados.map((p) => (
            <ProductCard key={p.id} product={p} onAdd={() => addToCart(p)} />
          ))
        ) : (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No se encontraron productos</Text>
          </View>
        )}
      </ScrollView>

      <TouchableOpacity style={styles.scanButton} onPress={abrirScanner}>
        <Ionicons name="scan" size={28} color="#fff" />
      </TouchableOpacity>

      <FloatingCartBar
        total={subtotal}
        count={carrito.reduce((s, p) => s + p.cantidad, 0)}
        onOpen={() => router.push("/carrito")}
      />

      {/* 📸 Modal Scanner */}
      <Modal visible={scanning} animationType="slide">
        <View style={{ flex: 1, backgroundColor: "#000" }}>
          <CameraView
            style={{ flex: 1 }}
            facing="back"
            enableTorch={flashOn}
            barcodeScannerSettings={{
              barcodeTypes: ["qr", "ean13", "ean8", "code128", "code39", "upc_a", "upc_e"],
            }}
            onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
          />

          {/* 👇 Toast también dentro del escáner */}
          {toastVisible && (
            <Animated.View
              style={[
                styles.toast,
                {
                  backgroundColor: toastType === "success" ? "#4CAF50" : "#F44336",
                  opacity: toastAnim,
                  transform: [
                    {
                      translateY: toastAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [-80, 0],
                      }),
                    },
                  ],
                },
              ]}
            >
              <Text style={styles.toastText}>{toastMessage}</Text>
            </Animated.View>
          )}

          <TouchableOpacity
            style={styles.closeButton}
            onPress={() => {
              setScanning(false);
              setScanned(false);
            }}
          >
            <Ionicons name="close" size={32} color="#fff" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.flashButton} onPress={() => setFlashOn((prev) => !prev)}>
            <Ionicons name={flashOn ? "flash" : "flash-off"} size={28} color="#fff" />
          </TouchableOpacity>

          <View style={styles.scanOverlay}>
            <View style={styles.scanFrame} />
            <Text style={styles.scanText}>
              {scanned ? "✓ Escaneando..." : "Apunta al código de barras"}
            </Text>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 12 },
  loading: { flex: 1, justifyContent: "center", alignItems: "center" },
  searchInput: {
    backgroundColor: "#fff",
    padding: 10,
    margin: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#ccc",
  },
  emptyContainer: { padding: 40, alignItems: "center" },
  emptyText: { fontSize: 16, color: "#999" },
  scanButton: {
    position: "absolute",
    bottom: 90,
    right: 20,
    backgroundColor: "#007bff",
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center",
    elevation: 8,
  },
  closeButton: {
    position: "absolute",
    top: 50,
    right: 20,
    backgroundColor: "rgba(0, 0, 0, 0.7)",
    borderRadius: 25,
    padding: 10,
    zIndex: 10,
  },
  flashButton: {
    position: "absolute",
    top: 50,
    left: 20,
    backgroundColor: "rgba(0, 0, 0, 0.7)",
    borderRadius: 25,
    padding: 10,
    zIndex: 10,
  },
  scanOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: "center",
    alignItems: "center",
  },
  scanFrame: {
    width: 250,
    height: 250,
    borderWidth: 3,
    borderColor: "#fff",
    borderRadius: 20,
  },
  scanText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "600",
    backgroundColor: "rgba(0, 0, 0, 0.7)",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
    marginTop: 30,
  },
  toast: {
    position: "absolute",
    top: 60,
    left: 20,
    right: 20,
    padding: 14,
    borderRadius: 10,
    zIndex: 1000,
  },
  toastText: { color: "#fff", fontSize: 16, fontWeight: "600", textAlign: "center" },
});
