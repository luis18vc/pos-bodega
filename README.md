# 🛒 POS Bodega

Un sistema de Punto de Venta (POS) móvil y moderno diseñado especialmente para bodegas y pequeños comercios. Construido con React Native, Expo y Firebase, este proyecto facilita la gestión de ventas, inventario y facturación rápida utilizando escaneo de códigos de barras.

## ✨ Características Principales

- **Gestión de Productos**: Añade, edita y elimina productos de tu inventario.
- **Escáner de Código de Barras**: Integración con la cámara del dispositivo para agregar productos al carrito de forma rápida y sin errores.
- **Carrito de Compras**: Interfaz intuitiva para manejar las compras de los clientes, modificar cantidades y calcular el total en tiempo real.
- **Registro de Ventas**: Historial detallado de todas las ventas realizadas, almacenado de forma segura en la nube.
- **Sincronización en la Nube**: Utiliza Firebase Firestore para garantizar que los datos estén siempre sincronizados y disponibles.

## 🛠️ Tecnologías Utilizadas

- **Frontend**: React Native, Expo (Expo Router para la navegación).
- **Backend / Base de Datos**: Firebase (Firestore).
- **Lenguaje**: TypeScript.
- **Navegación**: React Navigation (Bottom Tabs).
- **Hardware Integrado**: `expo-camera` para el escaneo de códigos de barras.

## 🚀 Instalación y Uso Local

Sigue estos pasos para ejecutar el proyecto en tu entorno local:

1. **Clona este repositorio**:
   ```bash
   git clone https://github.com/tu-usuario/pos-bodega.git
   cd pos-bodega
   ```

2. **Instala las dependencias**:
   ```bash
   npm install
   ```

3. **Configura Firebase**:
   - Crea un proyecto en [Firebase Console](https://console.firebase.google.com/).
   - Habilita **Firestore Database**.
   - Copia tus credenciales de configuración web de Firebase.
   - Abre el archivo `firebase/config.ts` e ingresa tus credenciales en el objeto `firebaseConfig`:
     ```typescript
     const firebaseConfig = {
       apiKey: "TU_API_KEY",
       authDomain: "TU_AUTH_DOMAIN",
       projectId: "TU_PROJECT_ID",
       storageBucket: "TU_STORAGE_BUCKET",
       messagingSenderId: "TU_MESSAGING_SENDER_ID",
       appId: "TU_APP_ID"
     };
     ```

4. **Ejecuta la aplicación**:
   ```bash
   npx expo start
   ```
   Puedes usar la aplicación **Expo Go** en tu dispositivo físico (iOS o Android) escaneando el código QR, o correrlo en un emulador.

## 🛡️ Notas de Seguridad y Privacidad

- Las variables de entorno y las credenciales de Firebase **no se suben al repositorio** (están en blanco en el código fuente).
- La configuración está lista para ser desplegada en entornos públicos de forma segura, siempre y cuando mantengas seguras las reglas de seguridad de Firestore (Firestore Rules).

## 📄 Licencia

Este proyecto es de código abierto. Siéntete libre de utilizarlo y modificarlo para tus propias necesidades.
