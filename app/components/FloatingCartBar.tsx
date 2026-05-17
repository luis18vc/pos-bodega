import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";

type FloatingCartBarProps = {
  total?: number;
  count?: number;
  onOpen: () => void;
};

export default function FloatingCartBar({ total = 0, count = 0, onOpen }: FloatingCartBarProps) {
  return (
    <TouchableOpacity style={styles.bar} onPress={onOpen}>
      <Text style={styles.txt}>🛒 Subtotal ({count})</Text>
      <Text style={styles.amount}>S/ {Number(total).toFixed(2)}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  bar: { position: 'absolute', left: 12, right: 12, bottom: 12, backgroundColor: '#0b1020', padding: 18, borderRadius: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  txt: { color: '#fff', fontWeight: '600' },
  amount: { color: '#fff', fontWeight: '700',fontSize: 16 }
});