const DB_NAME = "registro-imagenes-db";
const DB_VERSION = 1;
const STORE_NAME = "app";
const APP_DATA_KEY = "app-data";
const LEGACY_STORAGE_KEY = "registro-imagenes-app";

function abrirBaseDeDatos() {
  return new Promise((resolve, reject) => {
    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };

    request.onsuccess = () => {
      resolve(request.result);
    };

    request.onerror = () => {
      reject(new Error("No se pudo abrir la base de datos local."));
    };
  });
}

function leerDelStore(db, key) {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, "readonly");
    const store = transaction.objectStore(STORE_NAME);
    const request = store.get(key);

    request.onsuccess = () => resolve(request.result ?? null);
    request.onerror = () => reject(new Error("No se pudieron leer los datos guardados."));
  });
}

function guardarEnStore(db, key, value) {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, "readwrite");
    const store = transaction.objectStore(STORE_NAME);
    const request = store.put(value, key);

    request.onsuccess = () => resolve();
    request.onerror = () => reject(new Error("No se pudieron guardar los datos."));
  });
}

function leerDatosAntiguos() {
  try {
    const raw = window.localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return {
      items: Array.isArray(parsed.items) ? parsed.items : [],
      tematicasPersonalizadas: Array.isArray(parsed.tematicasPersonalizadas)
        ? parsed.tematicasPersonalizadas
        : [],
    };
  } catch {
    return null;
  }
}

export async function cargarDatosApp() {
  const db = await abrirBaseDeDatos();
  const guardado = await leerDelStore(db, APP_DATA_KEY);

  if (guardado) {
    return guardado;
  }

  const legado = leerDatosAntiguos();
  if (!legado) {
    return { items: [], tematicasPersonalizadas: [] };
  }

  await guardarEnStore(db, APP_DATA_KEY, legado);
  return legado;
}

export async function guardarDatosApp(data) {
  const db = await abrirBaseDeDatos();
  await guardarEnStore(db, APP_DATA_KEY, data);
}
