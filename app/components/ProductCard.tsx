import React from "react";
import { View, Text, TouchableOpacity, StyleSheet, Image } from "react-native";

// 🔹 Función auxiliar para formatear el precio
const formatCurrency = (value: number) => {
  if (!value) return "S/ 0.00";
  return `S/ ${value.toFixed(2)}`;
};

export default function ProductCard({ product, onAdd }: any) {
  if (!product) return null;

  return (
    <View style={styles.card}>
      {product?.imagen ? (
  <Image source={{ uri: product.imagen }} style={styles.img} />
) : (
  <View style={styles.imgPlaceholder}>
    <Text style={{ color: "#888" }}>Sin imagen</Text>
  </View>
)}


      <View style={styles.body}>
        <Text style={styles.name}>{product.nombre || "Sin nombre"}</Text>
        <Text style={styles.price}>{formatCurrency(product.precio)}</Text>
        <Text style={styles.stock}>
          Stock: {product.stock !== undefined ? product.stock : 0}
        </Text>
      </View>

      <TouchableOpacity style={styles.addBtn} onPress={() => onAdd(product)}>
        <Text style={styles.plus}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 22,
    borderRadius: 10,
    marginVertical: 5,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  img: {
    width: 60,
    height: 60,
    borderRadius: 8,
    marginRight: 10,
  },
  imgPlaceholder: {
    width: 60,
    height: 60,
    borderRadius: 8,
    backgroundColor: "#eee",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  body: { flex: 1 },
  name: { fontSize: 18, fontWeight: "bold" },
  price: { fontSize: 14, color: "#666" },
  stock: { fontSize: 12, color: "#888" },
  addBtn: {
    backgroundColor: "#2196F3",
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 50,
  },
  plus: { fontSize: 28, color: "#fff", fontWeight: "bold" },
});
