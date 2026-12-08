// src/services/libros.service.js — capa de negocio: no conoce req, res ni códigos HTTP
import { prisma } from '../db.js';
import { conflicto, noEncontrado } from '../errores.js';

export async function listar({ buscar, soloDisponibles, pagina, porPagina }) {
  const where = {
    OR: buscar
      ? [
          { titulo: { contains: buscar, mode: 'insensitive' } },
          { autor: { contains: buscar, mode: 'insensitive' } },
        ]
      : undefined,
    ejemplaresDisponibles: soloDisponibles ? { gt: 0 } : undefined, // undefined = sin filtro
  };

  const [datos, total] = await Promise.all([
    prisma.libro.findMany({
      where,
      orderBy: { titulo: 'asc' },
      skip: (pagina - 1) * porPagina,
      take: porPagina,
    }),
    prisma.libro.count({ where }),
  ]);

  return { datos, paginacion: { pagina, porPagina, total, totalPaginas: Math.ceil(total / porPagina) } };
}

export async function buscarPorId(id) {
  const libro = await prisma.libro.findUnique({ where: { id } });
  if (!libro) throw noEncontrado('Libro no encontrado');
  return libro;
}

export async function crear({ titulo, autor, isbn, ejemplares }) {
  try {
    return await prisma.libro.create({
      data: { titulo, autor, isbn, ejemplaresTotales: ejemplares, ejemplaresDisponibles: ejemplares },
    });
  } catch (error) {
    // P2002: violación de @unique (el isbn)
    if (error.code === 'P2002') throw conflicto(`Ya existe un libro con el ISBN ${isbn}`);
    throw error;
  }
}

export async function cambiarPortada(id, portada) {
  try {
    return await prisma.libro.update({ where: { id }, data: { portada } });
  } catch (error) {
    // P2025: no hay ninguna fila con ese id
    if (error.code === 'P2025') throw noEncontrado('Libro no encontrado');
    throw error;
  }
}
