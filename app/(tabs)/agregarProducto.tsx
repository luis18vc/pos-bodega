import React, { useEffect, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import {
  ActivityIndicator,
  Alert,
  Button,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Animated,
  Modal,
  Platform,
} from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import { addDoc, collection, getDocs, deleteDoc, doc, updateDoc, query, where } from "firebase/firestore";
import db from "../../firebase/config";

export default function AgregarProductoScreen() {
  const [modo, setModo] = useState<"agregar" | "listar" | "editar">("agregar");
  const [productos, setProductos] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const [idEdit, setIdEdit] = useState("");
  const [codigo, setCodigo] = useState("");
  const [nombre, setNombre] = useState("");
  const [precio, setPrecio] = useState("");
  const [categoria, setCategoria] = useState("");
  const [imagen, setImagen] = useState("");
  const [stock, setStock] = useState("");

  // Escáner - usamos el hook de expo-camera
  const [permission, requestPermission] = useCameraPermissions();
  const [scanning, setScanning] = useState(false);
  const [scanned, setScanned] = useState(false);

  // Animación
  const fadeAnim = useState(new Animated.Value(0))[0];
  const fadeIn = () => {
    fadeAnim.setValue(0);
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();
  };

  useEffect(() => {
    fadeIn();
    if (modo === "listar") cargarProductos();
  }, [modo]);

  const cargarProductos = async () => {
    setLoading(true);
    try {
      const snap = await getDocs(collection(db, "productos"));
      setProductos(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    } catch (error) {
      console.error("Error cargando productos:", error);
      Alert.alert("Error", "No se pudieron cargar los productos");
    } finally {
      setLoading(false);
    }
  };

  const handleGuardar = async () => {
    if (!nombre || !precio || !categoria || !imagen || !stock) {
      Alert.alert("Campos incompletos", "Por favor, completa todos los campos.");
      return;
    }

    setLoading(true);
    try {
      // Verificar si el código ya existe (solo si hay código ingresado)
      if (codigo.trim()) {
        const q = query(collection(db, "productos"), where("codigo", "==", codigo.trim()));
        const snap = await getDocs(q);
        
        if (!snap.empty) {
          Alert.alert(
            "⚠️ Código duplicado",
            `Ya existe un producto con el código: ${codigo}\n\nProducto existente: ${snap.docs[0].data().nombre}`,
            [
              { text: "Cancelar", style: "cancel" },
              { 
                text: "Guardar sin código", 
                onPress: async () => {
                  setCodigo("");
                  await guardarProducto("");
                }
              }
            ]
          );
          setLoading(false);
          return;
        }
      }

      await guardarProducto(codigo);
    } catch (e) {
      Alert.alert("❌ Error", "No se pudo guardar el producto.");
      console.log(e);
      setLoading(false);
    }
  };

  const guardarProducto = async (codigoFinal: string) => {
    try {
      await addDoc(collection(db, "productos"), {
        codigo: codigoFinal.trim(),
        nombre,
        precio: Number(precio),
        categoria,
        imagen,
        stock: Number(stock),
      });
      Alert.alert("✅ Éxito", "Producto agregado correctamente.");
      limpiarCampos();
    } catch (e) {
      Alert.alert("❌ Error", "No se pudo guardar el producto.");
      console.log(e);
    } finally {
      setLoading(false);
    }
  };

  const handleEliminar = async (id: string) => {
    Alert.alert("Confirmar", "¿Deseas eliminar este producto?", [
      { text: "Cancelar" },
      {
        text: "Eliminar",
        onPress: async () => {
          try {
            await deleteDoc(doc(db, "productos", id));
            cargarProductos();
            Alert.alert("✅", "Producto eliminado");
          } catch (error) {
            Alert.alert("Error", "No se pudo eliminar el producto");
          }
        },
      },
    ]);
  };

  const handleEditar = async () => {
    if (!idEdit) return;
    setLoading(true);
    try {
      // Verificar si el código ya existe en OTRO producto (no el mismo)
      if (codigo.trim()) {
        const q = query(collection(db, "productos"), where("codigo", "==", codigo.trim()));
        const snap = await getDocs(q);
        
        // Si existe y NO es el mismo producto que estamos editando
        if (!snap.empty && snap.docs[0].id !== idEdit) {
          Alert.alert(
            "⚠️ Código duplicado",
            `Ya existe otro producto con el código: ${codigo}\n\nProducto existente: ${snap.docs[0].data().nombre}`,
            [{ text: "OK" }]
          );
          setLoading(false);
          return;
        }
      }

      await updateDoc(doc(db, "productos", idEdit), {
        codigo: codigo.trim(),
        nombre,
        precio: Number(precio),
        categoria,
        imagen,
        stock: Number(stock),
      });
      Alert.alert("✅ Actualizado", "El producto fue modificado correctamente.");
      limpiarCampos();
      setModo("listar");
    } catch (error) {
      Alert.alert("Error", "No se pudo actualizar el producto");
    } finally {
      setLoading(false);
    }
  };

  const limpiarCampos = () => {
    setCodigo("");
    setNombre("");
    setPrecio("");
    setCategoria("");
    setImagen("");
    setStock("");
    setIdEdit("");
  };

  // Al escanear código
  const handleBarCodeScanned = async (result: any) => {
    if (scanned || !result?.data) return;
    
    setScanned(true);
    const data = result.data;
    setCodigo(data);
    
    try {
      // Buscar si el código ya existe
      const q = query(collection(db, "productos"), where("codigo", "==", data));
      const snap = await getDocs(q);
      
      if (!snap.empty) {
        const prod = snap.docs[0].data();
        Alert.alert("📦 Producto detectado", `Ya existe: ${prod.nombre}`);
        setNombre(prod.nombre);
        setPrecio(String(prod.precio));
        setCategoria(prod.categoria);
        setImagen(prod.imagen);
        setStock(String(prod.stock));
      } else {
        Alert.alert("Nuevo código", "Este código no existe, puedes registrar un nuevo producto.");
      }
    } catch (error) {
      console.error("Error buscando producto:", error);
      Alert.alert("Error", "No se pudo buscar el producto");
    } finally {
      setTimeout(() => {
        setScanning(false);
        setScanned(false);
      }, 500);
    }
  };

  // ---------- VISTAS ----------
  const renderAgregar = () => (
    <Animated.View style={{ opacity: fadeAnim }}>
      <Text style={styles.title}>Agregar Producto</Text>

      <TextInput 
        style={styles.input} 
        placeholder="Código de barras" 
        value={codigo} 
        onChangeText={setCodigo} 
      />
      <TextInput 
        style={styles.input} 
        placeholder="Nombre" 
        value={nombre} 
        onChangeText={setNombre} 
      />
      <TextInput 
        style={styles.input} 
        placeholder="Precio" 
        value={precio} 
        onChangeText={setPrecio} 
        keyboardType="numeric" 
      />
      <TextInput 
        style={styles.input} 
        placeholder="Categoría" 
        value={categoria} 
        onChangeText={setCategoria} 
      />
      <TextInput 
        style={styles.input} 
        placeholder="URL Imagen" 
        value={imagen} 
        onChangeText={setImagen} 
      />
      <TextInput 
        style={styles.input} 
        placeholder="Stock" 
        value={stock} 
        onChangeText={setStock} 
        keyboardType="numeric" 
      />

      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
        <TouchableOpacity
          style={styles.cameraButton}
          onPress={async () => {
            if (!permission?.granted) {
              const result = await requestPermission();
              if (!result.granted) {
                Alert.alert("Permiso denegado", "Necesitas permitir el acceso a la cámara");
                return;
              }
            }
            setScanned(false);
            setScanning(true);
          }}
        >
          <Ionicons name="camera-outline" size={26} color="#fff" />
        </TouchableOpacity>

        {loading ? (
          <ActivityIndicator size="large" color="#007bff" />
        ) : (
          <Button title="Guardar Producto" onPress={handleGuardar} color="#007bff" />
        )}
      </View>

      {/* Modal del escáner */}
      <Modal visible={scanning} animationType="slide">
        <View style={{ flex: 1, backgroundColor: "#000" }}>
          <CameraView
            style={{ flex: 1 }}
            facing="back"
            barcodeScannerSettings={{
              barcodeTypes: ["qr", "ean13", "ean8", "code128", "code39", "code93", "upc_a", "upc_e"],
            }}
            onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
          />
          <TouchableOpacity
            style={styles.closeScan}
            onPress={() => {
              setScanning(false);
              setScanned(false);
            }}
          >
            <Ionicons name="close" size={32} color="#fff" />
          </TouchableOpacity>
          
          <View style={styles.scanOverlay}>
            <Text style={styles.scanText}>Escanea el código de barras</Text>
            {scanned && <Text style={styles.scanText}>✓ Código capturado</Text>}
          </View>
        </View>
      </Modal>
    </Animated.View>
  );

  const renderListar = () => (
    <Animated.View style={{ opacity: fadeAnim, flex: 1 }}>
      <Text style={styles.title}>Lista de Productos</Text>
      {loading ? (
        <ActivityIndicator size="large" color="#007bff" />
      ) : (
        <FlatList
          data={productos}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <Text style={{ fontWeight: "700", fontSize: 20 }}>{item.nombre}</Text>
              <Text style={{ fontWeight: "400", fontSize: 18 }}>S/ {item.precio}</Text>
              <Text>- {item.categoria}</Text>
              <Text style={{ color: "gray" }}>Código: {item.codigo || "—"}</Text>
              <Text style={{ color: "gray" }}>Stock: {item.stock}</Text>
              <View style={styles.cardButtons}>
                <Button
                  title="Editar"
                  onPress={() => {
                    setIdEdit(item.id);
                    setCodigo(item.codigo || "");
                    setNombre(item.nombre);
                    setPrecio(String(item.precio));
                    setCategoria(item.categoria);
                    setImagen(item.imagen);
                    setStock(String(item.stock));
                    setModo("editar");
                  }}
                  color="#007bff"
                />
                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={() => handleEliminar(item.id)}
                >
                  <Ionicons name="trash-outline" size={22} color="#fff" />
                </TouchableOpacity>
              </View>
            </View>
          )}
          contentContainerStyle={{ paddingBottom: 100 }}
        />
      )}
    </Animated.View>
  );

  const renderEditar = () => (
    <Animated.View style={{ opacity: fadeAnim }}>
      <Text style={styles.title}>Editar Producto</Text>
      <TextInput 
        style={styles.input} 
        placeholder="Código de barras" 
        value={codigo} 
        onChangeText={setCodigo} 
      />
      <TextInput 
        style={styles.input} 
        placeholder="Nombre" 
        value={nombre} 
        onChangeText={setNombre} 
      />
      <TextInput 
        style={styles.input} 
        placeholder="Precio" 
        value={precio} 
        onChangeText={setPrecio} 
        keyboardType="numeric" 
      />
      <TextInput 
        style={styles.input} 
        placeholder="Categoría" 
        value={categoria} 
        onChangeText={setCategoria} 
      />
      <TextInput 
        style={styles.input} 
        placeholder="URL Imagen" 
        value={imagen} 
        onChangeText={setImagen} 
      />
      <TextInput 
        style={styles.input} 
        placeholder="Stock" 
        value={stock} 
        onChangeText={setStock} 
        keyboardType="numeric" 
      />

      {loading ? (
        <ActivityIndicator size="large" color="#28a745" />
      ) : (
        <Button title="Guardar Cambios" onPress={handleEditar} color="#28a745" />
      )}
    </Animated.View>
  );

  return (
    <View style={styles.container}>
      {modo === "agregar" && renderAgregar()}
      {modo === "listar" && renderListar()}
      {modo === "editar" && renderEditar()}

      {/* Botón retroceso */}
      {modo !== "agregar" && (
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => {
            if (modo === "editar") setModo("listar");
            else if (modo === "listar") {
              limpiarCampos();
              setModo("agregar");
            }
          }}
        >
          <Ionicons name="arrow-back" size={26} color="#fff" />
        </TouchableOpacity>
      )}

      {/* Botón inferior para listar */}
      <View style={styles.bottomButtons}>
        {modo !== "listar" && (
          <TouchableOpacity
            style={[styles.customButton, { backgroundColor: "#007bff" }]}
            onPress={() => {
              limpiarCampos();
              setModo("listar");
            }}
          >
            <Text style={styles.customButtonText}>📋 Listar</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    padding: 30, 
    backgroundColor: "#f8f9fa", 
    paddingTop: 60 
  },
  title: { 
    fontSize: 22, 
    fontWeight: "700", 
    textAlign: "center", 
    marginBottom: 20 
  },
  input: {
    backgroundColor: "#fff",
    borderRadius: 8,
    padding: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#ddd",
  },
  card: {
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 10,
    marginBottom: 10,
    ...(Platform.OS === 'web' 
      ? { boxShadow: "2px 3px 4px rgba(0, 0, 0, 0.1)" }
      : {
          shadowColor: "#000",
          shadowOffset: { width: 2, height: 3 },
          shadowOpacity: 0.1,
          shadowRadius: 4,
          elevation: 2,
        }
    ),
  },
  cardButtons: {
    flexDirection: "row",
    marginTop: 8,
    justifyContent: "space-between",
    alignItems: "center",
  },
  deleteButton: {
    backgroundColor: "#fd3e3e",
    borderRadius: 30,
    padding: 10,
  },
  cameraButton: {
    backgroundColor: "#007bff",
    borderRadius: 30,
    padding: 12,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
  },
  closeScan: {
    position: "absolute",
    top: 50,
    right: 30,
    backgroundColor: "rgba(0, 0, 0, 0.7)",
    borderRadius: 50,
    padding: 10,
    zIndex: 10,
  },
  scanOverlay: {
    position: "absolute",
    bottom: 50,
    left: 0,
    right: 0,
    alignItems: "center",
    padding: 20,
  },
  scanText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
    backgroundColor: "rgba(0, 0, 0, 0.7)",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
    marginTop: 10,
  },
  bottomButtons: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 25,
  },
  customButton: {
    paddingVertical: 10,
    paddingHorizontal: 26,
    borderRadius: 20,
    alignItems: "center",
    marginHorizontal: 5,
  },
  customButtonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },
  backButton: {
    position: "absolute",
    top: 45,
    left: 25,
    backgroundColor: "#007bff",
    borderRadius: 30,
    padding: 10,
    elevation: 5,
    zIndex: 10,
  },
});