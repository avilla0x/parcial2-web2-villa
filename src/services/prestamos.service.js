// src/services/prestamos.service.js — las reglas de negocio de los préstamos
import { borrar, CLAVE_MAS_PRESTADOS } from '../cache.js';
import { registrarMulta } from '../clientes/multas.cliente.js';
import { prisma } from '../db.js';
import { conflicto, noEncontrado } from '../errores.js';
import { notificarBibliotecarios, notificarSocio } from '../tiemporeal.js';

const DIA = 24 * 60 * 60 * 1000;
const MAX_ACTIVOS = 3;

export async function prestar(socioId, libroId) {
  const prestamo = await prisma.$transaction(async (tx) => {
    const socio = await tx.socio.findUnique({ where: { id: socioId } });
    if (!socio) throw noEncontrado('Socio no encontrado');

    const libro = await tx.libro.findUnique({ where: { id: libroId } });
    if (!libro) throw noEncontrado('Libro no encontrado');

    const activos = await tx.prestamo.count({ where: { socioId, estado: 'ACTIVO' } });
    if (activos >= MAX_ACTIVOS) throw conflicto(`El socio ya tiene ${MAX_ACTIVOS} préstamos activos`);

    // La condición viaja DENTRO del UPDATE: la base revisa y descuenta en un solo paso,
    // aunque lleguen 10 peticiones a la vez por el último ejemplar
    const { count } = await tx.libro.updateMany({
      where: { id: libroId, ejemplaresDisponibles: { gt: 0 } },
      data: { ejemplaresDisponibles: { decrement: 1 } },
    });
    if (count === 0) throw conflicto(`No quedan ejemplares disponibles de "${libro.titulo}"`);

    return tx.prestamo.create({
      data: { socioId, libroId, fechaLimite: new Date(Date.now() + 14 * DIA) },
      include: { libro: { select: { id: true, titulo: true } } },
    });
  });

  // La transacción ya se confirmó: el reporte guardado dejó de ser verdad…
  await borrar(CLAVE_MAS_PRESTADOS);
  // …y recién ahora se avisa
  const { id, fechaLimite } = prestamo;
  notificarBibliotecarios('prestamo:nuevo', { id, socioId, libroId, fechaLimite });
  return prestamo;
}

// Se llama con la devolución ya confirmada: si multas falla, no se deshace nada
async function cobrarRetraso({ id, socioId, fechaLimite, fechaDevolucion }) {
  const diasRetraso = Math.floor((fechaDevolucion - fechaLimite) / DIA); // solo días completos
  if (diasRetraso <= 0) return null;

  try {
    const multa = await registrarMulta({ prestamoId: id, socioId, diasRetraso });
    return { id: multa.id, diasRetraso: multa.diasRetraso, monto: multa.monto };
  } catch (error) {
    console.error(`No se pudo registrar la multa del préstamo ${id}:`, error.message);
    return { pendiente: true, diasRetraso };
  }
}

export async function devolver(id) {
  const prestamo = await prisma.$transaction(async (tx) => {
    const prestamo = await tx.prestamo.findUnique({ where: { id } });
    if (!prestamo) throw noEncontrado('Préstamo no encontrado');

    // Mismo patrón: solo cambia si sigue ACTIVO (dos devoluciones simultáneas → una gana)
    const { count } = await tx.prestamo.updateMany({
      where: { id, estado: 'ACTIVO' },
      data: { estado: 'DEVUELTO', fechaDevolucion: new Date() },
    });
    if (count === 0) throw conflicto('El préstamo ya fue devuelto');

    await tx.libro.update({
      where: { id: prestamo.libroId },
      data: { ejemplaresDisponibles: { increment: 1 } },
    });

    return tx.prestamo.findUnique({ where: { id } });
  });

  const multa = await cobrarRetraso(prestamo);

  // Solo el dueño del préstamo se entera de la devolución
  notificarSocio(prestamo.socioId, 'prestamo:devuelto', { id, libroId: prestamo.libroId, multa });
  return { ...prestamo, multa };
}

export async function historialSocio(socioId, estado, solicitante) {
  // Un SOCIO solo ve el suyo. El de otro responde 404, como si no existiera
  const puedeVerlo = solicitante.rol === 'BIBLIOTECARIO' || solicitante.id === socioId;
  const socio = puedeVerlo && (await prisma.socio.findUnique({ where: { id: socioId } }));
  if (!socio) throw noEncontrado('Socio no encontrado');

  return listarPorSocio(socioId, estado);
}

// La usan el historial y "mis préstamos": del más reciente al más antiguo
export function listarPorSocio(socioId, estado) {
  // Una sola consulta con include: nada de N+1
  return prisma.prestamo.findMany({
    where: { socioId, estado: estado || undefined },
    orderBy: [{ fechaPrestamo: 'desc' }, { id: 'desc' }],
    include: { libro: { select: { id: true, titulo: true, autor: true } } },
  });
}
