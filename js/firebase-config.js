/**
 * firebase-config.js
 * ------------------------------------------------------------------
 * PLACEHOLDER de configuración de Firebase (Auth + Firestore). Este
 * dashboard es un MVP y TODAVÍA NO está conectado a un proyecto real
 * de Firebase: usa datos de ejemplo (ver js/mock-data.js) y un login
 * local temporal (ver js/auth.js) mientras FIREBASE_ENABLED es false.
 *
 * Para activar Firebase Authentication + Firestore (solo lectura):
 *
 *   1. Usa el MISMO proyecto de Firebase que configuraste en la app
 *      "pagina para el trabajador" (así ambas apps comparten la misma
 *      colección `respuestas_nom035`).
 *   2. En la consola de Firebase, activa "Authentication" -> método
 *      "Correo electrónico/contraseña".
 *   3. En la pestaña "Users", crea MANUALMENTE un único usuario
 *      administrador (correo + contraseña). NO actives el auto-registro
 *      público: la única forma de tener una cuenta debe ser que tú la
 *      crees a mano en la consola. Así se cumple el requisito de
 *      "solo se accederá con correo y contraseña pre-autorizados".
 *   4. Copia la configuración de tu app Web (Project settings -> Your
 *      apps) en FIREBASE_CONFIG de abajo.
 *   5. Cambia `const FIREBASE_ENABLED = false;` a `true`.
 *   6. Actualiza las Reglas de Seguridad de Firestore para permitir
 *      lectura SOLO a usuarios autenticados, y mantener la escritura
 *      abierta únicamente desde la app del trabajador:
 *
 *      rules_version = '2';
 *      service cloud.firestore {
 *        match /databases/{database}/documents {
 *          match /respuestas_nom035/{docId} {
 *            allow create: if true;                 // formulario del trabajador
 *            allow read:   if request.auth != null;  // solo dashboard autenticado
 *            allow update, delete: if false;
 *          }
 *        }
 *      }
 *
 *   7. En js/auth.js, dentro de intentarLogin(), cambia el flujo local
 *      por una llamada a iniciarSesionFirebase() (ya incluida abajo).
 * ------------------------------------------------------------------
 */

const FIREBASE_CONFIG = {
  apiKey: 'REEMPLAZAR_API_KEY',
  authDomain: 'REEMPLAZAR.firebaseapp.com',
  projectId: 'REEMPLAZAR_PROJECT_ID',
  storageBucket: 'REEMPLAZAR.appspot.com',
  messagingSenderId: 'REEMPLAZAR_SENDER_ID',
  appId: 'REEMPLAZAR_APP_ID'
};

const FIREBASE_ENABLED = false; // Cambia a true una vez que llenes FIREBASE_CONFIG arriba

let _firebaseApp = null;
let _firebaseAuth = null;
let _firestoreDb = null;
let _firebaseSdkPromise = null;

function cargarFirebaseSdk() {
  if (_firebaseSdkPromise) return _firebaseSdkPromise;

  _firebaseSdkPromise = Promise.all([
    import('https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js'),
    import('https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js'),
    import('https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js')
  ]).then(([appModule, authModule, firestoreModule]) => {
    _firebaseApp = appModule.initializeApp(FIREBASE_CONFIG);
    _firebaseAuth = authModule.getAuth(_firebaseApp);
    _firestoreDb = firestoreModule.getFirestore(_firebaseApp);
    return { appModule, authModule, firestoreModule, app: _firebaseApp, auth: _firebaseAuth, db: _firestoreDb };
  });

  return _firebaseSdkPromise;
}

/**
 * Inicia sesión contra Firebase Authentication (correo/contraseña).
 * Solo funciona si ya creaste el usuario manualmente en la consola de
 * Firebase (ver instrucciones arriba).
 */
async function iniciarSesionFirebase(email, password) {
  if (!FIREBASE_ENABLED) {
    throw new Error('Firebase no está configurado todavía (FIREBASE_ENABLED = false). Ver js/firebase-config.js');
  }
  const { authModule, auth } = await cargarFirebaseSdk();
  const cred = await authModule.signInWithEmailAndPassword(auth, email, password);
  return cred.user;
}

async function cerrarSesionFirebase() {
  if (!FIREBASE_ENABLED || !_firebaseAuth) return;
  const { authModule, auth } = await cargarFirebaseSdk();
  await authModule.signOut(auth);
}

/**
 * Lee TODOS los documentos de la colección "respuestas_nom035".
 * Esta app SOLO lee (GET); nunca crea, actualiza ni borra documentos.
 * @returns {Promise<Array>} arreglo de registros con el mismo esquema
 * que produce la app del trabajador.
 */
async function leerRespuestasDeFirestore() {
  if (!FIREBASE_ENABLED) {
    throw new Error('Firebase no está configurado todavía (FIREBASE_ENABLED = false). Ver js/firebase-config.js');
  }
  if (!navigator.onLine) {
    throw new Error('Sin conexión a internet');
  }

  const { firestoreModule, db } = await cargarFirebaseSdk();
  const { collection, getDocs } = firestoreModule;

  const snapshot = await getDocs(collection(db, 'respuestas_nom035'));
  const registros = [];
  snapshot.forEach(function (doc) {
    registros.push(Object.assign({ _id: doc.id }, doc.data()));
  });
  return registros;
}

window.iniciarSesionFirebase = iniciarSesionFirebase;
window.cerrarSesionFirebase = cerrarSesionFirebase;
window.leerRespuestasDeFirestore = leerRespuestasDeFirestore;
window.FIREBASE_ENABLED = FIREBASE_ENABLED;
