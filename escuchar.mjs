// escuchar.mjs — imprime los eventos de tiempo real que recibe un usuario
// Requiere: npm install -D socket.io-client
// Uso: node escuchar.mjs marta@ucaldas.edu.co Biblio123!
//      node escuchar.mjs --token basura   (token inválido)
import { io } from 'socket.io-client';

const BASE = process.env.BASE ?? 'http://localhost:4000'; // el gateway
const [primero, segundo] = process.argv.slice(2);

let token = segundo;
if (primero !== '--token') {
  const r = await fetch(`${BASE}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: primero, password: segundo }),
  });
  if (!r.ok) {
    console.error(`❌ Login falló (${r.status})`);
    process.exit(1);
  }
  ({ token } = await r.json());
}

const socket = io(BASE, { auth: { token }, transports: ['websocket'] });
const quien = primero === '--token' ? 'token manual' : primero;
socket.on('connect', () => console.log(`🔌 Conectado: ${quien}`));
socket.on('connect_error', (e) => {
  console.error(`❌ Conexión rechazada: ${e.message}`);
  process.exit(1);
});
socket.onAny((evento, datos) => {
  console.log(`📨 ${evento} ${JSON.stringify(datos)}`);
});
