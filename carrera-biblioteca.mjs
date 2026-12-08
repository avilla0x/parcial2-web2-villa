// carrera-biblioteca.mjs — 10 préstamos SIMULTÁNEOS del libro 5, que tiene 1 solo ejemplar.
// Uso: node carrera-biblioteca.mjs   (API en el puerto 4000, base recién sembrada)
const API = 'http://localhost:4000/api';
const libroId = 5;

// El préstamo es para quien trae el token: primero inician sesión Laura y Andrés
const tokens = await Promise.all(['laura', 'andres'].map(async (nombre) => {
  const r = await fetch(`${API}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: `${nombre}@ucaldas.edu.co`, password: 'Socio123!' }),
  });
  return (await r.json()).token;
}));

// Laura y Andrés piden el mismo libro al mismo tiempo, alternados
const peticiones = Array.from({ length: 10 }, (_, i) =>
  fetch(`${API}/prestamos`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${tokens[i % 2]}` },
    body: JSON.stringify({ libroId }),
  }).then((r) => r.status));
const codigos = await Promise.all(peticiones);

const libro = await (await fetch(`${API}/libros/${libroId}`)).json();
const aceptados = codigos.filter((c) => c === 201).length;
const rechazados = codigos.filter((c) => c === 409).length;
console.log(`Aceptados: ${aceptados} · Rechazados: ${rechazados}`);
console.log(`Disponibles: ${libro.ejemplaresDisponibles}`);
