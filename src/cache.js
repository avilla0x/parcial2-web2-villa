// src/cache.js — Redis como caché. Es una ayuda, no una dependencia:
// si Redis no está, estas funciones no fallan y la API lee de PostgreSQL
import 'dotenv/config';
import { createClient } from 'redis';

const cliente = createClient({
  url: process.env.REDIS_URL ?? 'redis://localhost:6379',
  disableOfflineQueue: true, // sin conexión, un comando falla enseguida en vez de quedarse esperando
});

let avisado = false;
cliente.on('error', (error) => {
  if (!avisado) console.error('[redis] no disponible, se sigue sin caché:', error.message);
  avisado = true; // una sola vez, para no llenar el log con cada reintento
});
cliente.on('ready', () => {
  avisado = false;
});

cliente.connect().catch(() => {}); // sin await: el servidor no espera a Redis para arrancar

async function intentar(operacion) {
  if (!cliente.isReady) return null;
  try {
    return await operacion();
  } catch (error) {
    console.error('[redis] falló una operación:', error.message);
    return null;
  }
}

export const leer = (clave) => intentar(() => cliente.get(clave));
export const guardar = (clave, valor, segundos) => intentar(() => cliente.set(clave, valor, { EX: segundos }));
export const borrar = (clave) => intentar(() => cliente.del(clave));

// La comparten quien guarda (reportes) y quien invalida (préstamos)
export const CLAVE_MAS_PRESTADOS = 'reporte:mas-prestados';
