// src/clientes/multas.cliente.js — cliente HTTP hacia el servicio de multas
const MULTAS_URL = process.env.MULTAS_URL ?? 'http://localhost:4002';
const TIEMPO_LIMITE_MS = 3000;

export async function registrarMulta({ prestamoId, socioId, diasRetraso }) {
  const respuesta = await fetch(`${MULTAS_URL}/multas`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-token-interno': process.env.TOKEN_INTERNO },
    body: JSON.stringify({ prestamoId, socioId, diasRetraso }),
    signal: AbortSignal.timeout(TIEMPO_LIMITE_MS), // cubre la conexión y la lectura de la respuesta
  });
  if (!respuesta.ok) throw new Error(`multas respondió ${respuesta.status}`);
  return respuesta.json();
}
