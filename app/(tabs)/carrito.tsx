import { Ionicons } from "@expo/vector-icons";
import { addDoc, collection, Timestamp } from "firebase/firestore";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Animated,
  Button,
  Easing,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import db from "../../firebase/config";
import { useCart } from "../context/CartContext";

export default function Carrito() {
  const { carrito, addToCart, removeFromCart, decreaseFromCart, clearCart } = useCart();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const fadeAnim = new Animated.Value(0);

  const total = carrito.reduce((sum, p) => sum + p.precio * p.cantidad, 0);

  const guardarCompra = async () => {
    if (carrito.length === 0) {
      Alert.alert("Aviso", "No hay productos en el carrito.");
      return;
    }

    try {
      setLoading(true);

      await addDoc(collection(db, "ventas"), {
        fecha: Timestamp.now(),
        productos: carrito.map((p) => ({
          id: p.id,
          nombre: p.nombre,
          cantidad: p.cantidad,
          precio: p.precio,
        })),
        total,
      });

      clearCart();

      // Mostrar animación de éxito
      setSuccess(true);
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        easing: Easing.ease,
        useNativeDriver: true,
      }).start();

      Alert.alert("Éxito 🎉", "La compra ha sido registrada correctamente.");

      // Ocultar animación
      setTimeout(() => {
        setSuccess(false);
      }, 1200);
    } catch (error) {
      console.error("Error al guardar compra:", error);
      Alert.alert("Error", "No se pudo guardar la compra.");
    } finally {
      setLoading(false);
    }
  };

  if (carrito.length === 0) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyText}>🛒 Tu carrito está vacío</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Modal de carga / éxito */}
      <Modal transparent visible={loading || success} animationType="fade">
        <View style={styles.loadingOverlay}>
          {loading && (
            <>
              <ActivityIndicator size="large" color="#fff" />
              <Text style={styles.loadingText}>Guardando compra...</Text>
            </>
          )}
          {success && (
            <Animated.View style={[styles.successBox, { opacity: fadeAnim }]}>
              <Text style={styles.successCheck}>✅</Text>
              <Text style={styles.successText}>Compra registrada</Text>
            </Animated.View>
          )}
        </View>
      </Modal>

<ScrollView contentContainerStyle={{ paddingBottom: 100 }}>
  <Text style={{ fontSize: 26, fontWeight: "700", marginBottom: 22, paddingTop:30, textAlign:"center" }}>Carrito de compras</Text>
  {carrito.map((item) => (
    <View key={item.id} style={styles.card}>
      {/* Botón de borrar en la esquina superior derecha */}
      <TouchableOpacity
        onPress={() => removeFromCart(item.id)}
        style={styles.deleteButton}
      >
        <Ionicons name="trash-outline" size={22} color="#fff" />
      </TouchableOpacity>

      {/* Nombre y precio */}
      <View style={{ flex: 1 }}>
        <Text style={styles.name}>{item.nombre}</Text>
        <Text style={{fontSize:14}}> S/ {item.precio.toFixed(2)}</Text>

        {/* Cantidad con botones + y - */}
        <View style={styles.quantityRow}>
          <TouchableOpacity
            onPress={() => decreaseFromCart(item.id)}
            style={[styles.qtyBtn, { backgroundColor: "#FF9500" }]}
          >
            <Text style={styles.btnText}>-</Text>
          </TouchableOpacity>

          <Text style={styles.quantity}>{item.cantidad}</Text>

          <TouchableOpacity
            onPress={() => addToCart(item)}
            style={[styles.qtyBtn, { backgroundColor: "#34C759" }]}
          >
            <Text style={styles.btnText}>+</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Subtotal en la esquina inferior derecha */}
      <Text style={styles.subtotal}>
        S/ {(item.precio * item.cantidad).toFixed(2)}
      </Text>
    </View>
  ))}
</ScrollView>


      <View style={styles.footer}>
        <Text style={styles.total}>Total: S/ {total.toFixed(2)}</Text>
        <Button title="Guardar compra" onPress={guardarCompra} color="#007AFF" disabled={loading} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff", padding: 10 },
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8F8F8",
    padding: 25,
    borderRadius: 10,
    marginBottom: 10,
    elevation: 1,
  },
  deleteButton: {
    position: "absolute",
    top: 20,
    right: 20,
    backgroundColor: "#ff2525ff",
    borderRadius: 20,
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1,
  },
  name: { fontSize: 18, fontWeight: "bold"},
  price: { fontSize: 15, color: "#444", marginTop: 2 },
  buttons: { flexDirection: "row", alignItems: "center", gap: 6 },
  btn: { paddingVertical: 6, paddingHorizontal: 10, borderRadius: 8 },
  qtyBtn: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginHorizontal: 4,
    alignItems: "center",
    justifyContent: "center",
    fontWeight: "bold",
    fontSize: 20,
  },
  quantityRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 8,
  },
  btnText: { color: "#fff", fontSize: 16 },
  total: { fontSize: 18, fontWeight: "bold", marginBottom: 10 },
  footer: { borderTopWidth: 1, borderColor: "#ccc", paddingTop: 10 },
  empty: { flex: 1, justifyContent: "center", alignItems: "center" },
  emptyText: { fontSize: 18, color: "#777" },
  loadingOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: { color: "#fff", marginTop: 10, fontSize: 16 },
  successBox: { alignItems: "center", justifyContent: "center" },
  successCheck: { fontSize: 70 },
  successText: { color: "#fff", marginTop: 10, fontSize: 18, fontWeight: "600" },
  quantity: {
    fontSize: 16,
    fontWeight: "bold",
    marginHorizontal: 8,
    color: "#333",
  },
  subtotal: {
    position: "absolute",
    bottom: 20,
    right: 20,
    fontWeight: "bold",
    color: "#333",
    fontSize: 16,
  },
});
