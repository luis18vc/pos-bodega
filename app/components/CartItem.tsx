import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { formatCurrency } from "../utils/format";

type CartItemProps = {
  item: {
    nombre: string;
    precio: number;
    cantidad: number;
    [key: string]: any;
  };
  onIncrease: (item: any) => void;
  onDecrease: (item: any) => void;
  onRemove: (item: any) => void;
};

export default function CartItem({ item, onIncrease, onDecrease, onRemove }: CartItemProps) {
  return (
    <View style={styles.row}>
      <View style={{ flex: 1 }}>
        <Text style={styles.name}>{item.nombre}</Text>
        <Text style={styles.sub}>{formatCurrency(item.precio)} x {item.cantidad}</Text>
      </View>

      <View style={styles.controls}>
        <TouchableOpacity onPress={() => onDecrease(item)} style={styles.ctrl}><Text>-</Text></TouchableOpacity>
        <Text style={{ marginHorizontal: 8 }}>{item.cantidad}</Text>
        <TouchableOpacity onPress={() => onIncrease(item)} style={styles.ctrl}><Text>+</Text></TouchableOpacity>
        <TouchableOpacity onPress={() => onRemove(item)} style={styles.remove}><Text>✕</Text></TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', padding: 10, backgroundColor: '#fff', borderRadius: 8, marginVertical: 6, alignItems: 'center' },
  name: { fontWeight: '600' },
  sub: { color: '#6b7280', fontSize: 12 },
  controls: { flexDirection: 'row', alignItems: 'center' },
  ctrl: { padding: 6, borderRadius: 6, backgroundColor: '#eef2ff' },
  remove: { marginLeft: 8, padding: 6 }
});
