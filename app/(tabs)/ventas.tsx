import { collection, onSnapshot, orderBy, query, Timestamp } from "firebase/firestore";
import React, { useEffect, useState } from "react";
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import db from "../../firebase/config";
import { formatDate } from "../utils/format";

type Producto = {
  id: string;
  nombre: string;
  cantidad: number;
  precio: number;
};

type Venta = {
  id: string;
  fecha: any;
  total: number;
  productos?: Producto[];
};

export default function VentasScreen() {
  const [ventas, setVentas] = useState<Venta[]>([]);
  const [expandedVentaId, setExpandedVentaId] = useState<string | null>(null);

  const toggleExpand = (id: string) => {
    setExpandedVentaId(prev => (prev === id ? null : id));
  };

  const parseFecha = (fecha: any) => {
    if (!fecha) return "Sin fecha";
    let date: Date;
    if (fecha instanceof Timestamp) date = fecha.toDate();
    else if (typeof fecha === "string") date = new Date(fecha);
    else date = new Date(fecha);
    return isNaN(date.getTime()) ? "Sin fecha" : date.toISOString();
  };

  useEffect(() => {
    const q = query(collection(db, "ventas"), orderBy("fecha", "desc"));
    
    // 🔹 Escucha en tiempo real
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const ventasData = snapshot.docs.map(d => {
        const data = d.data();
        return {
          id: d.id,
          fecha: data.fecha,
          total: data.total,
          productos: data.productos || [],
        };
      });
      setVentas(ventasData);
    });

    // 🔹 Limpia la suscripción al desmontar el componente
    return () => unsubscribe();
  }, []);

  return (
    <View style={{ flex: 1, padding: 30, paddingTop: 80 }}>
      <Text style={{ fontSize: 26, fontWeight: "700", marginBottom: 22 }}>Historial de Ventas</Text>

      <FlatList
        data={ventas}
        keyExtractor={v => v.id}
        renderItem={({ item }) => {
          const isExpanded = item.id === expandedVentaId;

          return (
            <View style={styles.row}>
              <TouchableOpacity onPress={() => toggleExpand(item.id)}>
                <Text style={{ fontWeight: "800" , fontSize:17, marginBottom:4}}>
                  📃  {formatDate(parseFecha(item.fecha))}     ⌄
                </Text>
                <Text style={{  fontSize:16, marginBottom:4}}>Total: S/ {Number(item.total).toFixed(2)}</Text>
              </TouchableOpacity>

              {isExpanded && item.productos && (
                <View style={styles.detalles}>
                  {item.productos.map((p, i) => (
                    <Text key={i} style={{ fontSize: 14, marginTop: 5 }}>
                     🔸 {p.nombre} ({p.cantidad}) --  S/ {Number(p.precio).toFixed(2)}
                    </Text>
                  ))}
                </View>
              )}
            </View>
          );
        }}
        ListEmptyComponent={() => (
          <Text style={{ marginTop: 20 }}>No hay ventas aún</Text>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    padding: 25,
    backgroundColor: "#fff",
    borderRadius: 8,
    marginVertical: 6,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
    
  },
  detalles: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: "#eee",
    
  },
});
