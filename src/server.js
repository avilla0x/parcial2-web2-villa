// src/server.js — solo arranca
import app from './app.js';

const PUERTO = process.env.PORT ?? 4000;
app.listen(PUERTO, (error) => {
  if (error) throw error; // Express 5: si el puerto está ocupado, el error llega aquí
  console.log(`Biblioteca API en http://localhost:${PUERTO}`);
});
