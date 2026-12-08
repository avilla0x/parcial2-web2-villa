// src/server.js — solo arranca
import http from 'node:http';
import app from './app.js';
import { iniciarTiempoReal } from './tiemporeal.js';

const servidor = http.createServer(app); // Express atiende el HTTP…
iniciarTiempoReal(servidor); // …y Socket.IO, las conexiones /socket.io del mismo servidor

const PUERTO = process.env.PORT ?? 4001;
servidor.listen(PUERTO, () => {
  console.log(`Biblioteca API en http://localhost:${PUERTO}`);
});
