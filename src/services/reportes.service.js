// src/services/reportes.service.js
import { CLAVE_MAS_PRESTADOS, guardar, leer } from '../cache.js';
import { prisma } from '../db.js';

const SEGUNDOS_EN_CACHE = 60;

async function consultarMasPrestados() {
  // Cuenta los préstamos de cualquier estado: de mayor a menor y, si empatan, por libroId
  const conteos = await prisma.prestamo.groupBy({
    by: ['libroId'],
    _count: { libroId: true },
    orderBy: [{ _count: { libroId: 'desc' } }, { libroId: 'asc' }],
    take: 3,
  });

  const libros = await prisma.libro.findMany({
    where: { id: { in: conteos.map((c) => c.libroId) } },
    select: { id: true, titulo: true },
  });
  const titulos = new Map(libros.map((l) => [l.id, l.titulo]));

  return conteos.map((c) => ({ libroId: c.libroId, titulo: titulos.get(c.libroId), prestamos: c._count.libroId }));
}

export async function masPrestados() {
  const guardado = await leer(CLAVE_MAS_PRESTADOS);
  if (guardado) return { libros: JSON.parse(guardado), origen: 'cache' };

  const libros = await consultarMasPrestados();
  await guardar(CLAVE_MAS_PRESTADOS, JSON.stringify(libros), SEGUNDOS_EN_CACHE);
  return { libros, origen: 'postgres' };
}
