// servicios/gateway/src/server.js — la única puerta pública (puerto 4000)
import 'dotenv/config';
import http from 'node:http';
import express from 'express';
import { createProxyMiddleware } from 'http-proxy-middleware';

const CORE_URL = process.env.CORE_URL ?? 'http://localhost:4001';
const MULTAS_URL = process.env.MULTAS_URL ?? 'http://localhost:4002';

const app = express();

// "ok" solo si el servicio contesta 200 en menos de 2 segundos
async function consultarSalud(url) {
  try {
    const respuesta = await fetch(`${url}/salud`, { signal: AbortSignal.timeout(2000) });
    return respuesta.ok ? 'ok' : 'caido';
  } catch {
    return 'caido';
  }
}

app.get('/salud', async (req, res) => {
  // En paralelo: un servicio lento no suma su espera a la del otro
  const [core, multas] = await Promise.all([consultarSalud(CORE_URL), consultarSalud(MULTAS_URL)]);
  const sano = core === 'ok' && multas === 'ok';
  res.status(sano ? 200 : 503).json({ gateway: 'ok', servicios: { core, multas } });
});

// Sin express.json(): el proxy reenvía el cuerpo tal como llega (también los multipart)
const haciaCore = createProxyMiddleware({
  target: CORE_URL,
  changeOrigin: true,
  pathFilter: ['/api', '/portadas', '/socket.io'],
});
app.use(haciaCore);

// Todo lo demás no existe desde afuera, incluido /multas
app.use((req, res) => res.status(404).json({ error: 'Ruta no encontrada' }));

const servidor = http.createServer(app);
// El upgrade de WebSocket no pasa por Express: hay que entregárselo al proxy
servidor.on('upgrade', haciaCore.upgrade);

const PUERTO = process.env.PORT ?? 4000;
servidor.listen(PUERTO, () => {
  console.log(`Gateway en http://localhost:${PUERTO} → core en ${CORE_URL}`);
});
