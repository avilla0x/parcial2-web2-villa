// src/tiemporeal.js — Socket.IO sobre el mismo servidor HTTP de la API
import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';

let io; // instancia única; los services la usan a través de las funciones de abajo

export function iniciarTiempoReal(servidorHttp) {
  io = new Server(servidorHttp);

  // Corre una vez, en el handshake: sin un token válido la conexión no se acepta
  io.use((socket, next) => {
    try {
      const payload = jwt.verify(socket.handshake.auth?.token, process.env.JWT_SECRET);
      socket.usuario = { id: payload.sub, rol: payload.rol };
      next();
    } catch {
      next(new Error('Token inválido o vencido'));
    }
  });

  io.on('connection', (socket) => {
    // Las salas salen del token, nunca de un dato que mande el cliente
    const { id, rol } = socket.usuario;
    socket.join(`socio:${id}`);
    if (rol === 'BIBLIOTECARIO') socket.join('bibliotecarios');
  });
}

export function notificarSocio(socioId, evento, datos) {
  io?.to(`socio:${socioId}`).emit(evento, datos);
}

export function notificarBibliotecarios(evento, datos) {
  io?.to('bibliotecarios').emit(evento, datos);
}
