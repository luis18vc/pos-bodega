import React from "react";
import { StyleSheet, Text, View } from "react-native";

export default function Header({ storeName = "Mi Bodega A&E", subtitle = "Punto de Venta", subtotal = 0, itemsCount = 0 }) {
  return (
    <View style={styles.container}>
      <View>
        <Text style={styles.title}>{storeName}</Text>
        <Text style={styles.subtitle}>{subtitle}</Text>
      </View>
      <View style={styles.right}>
        <Text style={styles.chip}>Subtotal {itemsCount > 0 ? `(${itemsCount})` : ''}</Text>
        <Text style={styles.amount}>S/ {Number(subtotal || 0).toFixed(2)}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {marginTop:25, padding: 12, paddingTop:50, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#0b1020' },
  title: { color: '#fff', fontSize: 20, fontWeight: '700' },
  subtitle: { color: '#cbd5e1', fontSize: 12 },
  right: { alignItems: 'flex-end' },
  chip: { backgroundColor: '#222632', color: '#fff', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12, overflow: 'hidden' },
  amount: { color: '#fff', marginTop: 6, fontWeight: '700' , fontSize: 18}
});

