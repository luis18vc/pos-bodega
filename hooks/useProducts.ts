import { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import  db  from "../firebase/config";

export default function useProducts() {
  const [productos, setProductos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const cargar = async () => {
      try {
        const snap = await getDocs(collection(db, "productos"));
        const lista = snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
        setProductos(lista);
      } catch (e) {
        console.error("Error al cargar productos", e);
      } finally {
        setLoading(false);
      }
    };
    cargar();
  }, []);

  const byCategory = () => {
    const cats: Record<string, any[]> = {};
    productos.forEach((p) => {
      const cat = p.categoria || "Otros";
      if (!cats[cat]) cats[cat] = [];
      cats[cat].push(p);
    });
    return cats;
  };

  return { productos, loading, byCategory };
}
