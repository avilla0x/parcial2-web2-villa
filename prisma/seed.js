// prisma/seed.js — deja la base EXACTAMENTE como la pide el enunciado (ids incluidos).
// Empieza vaciando las tablas y reiniciando los contadores de id: se puede correr las veces que quieras.
import { prisma } from '../src/db.js';

const DIA = 24 * 60 * 60 * 1000;

async function main() {
  await prisma.$executeRaw`TRUNCATE "Prestamo", "Libro", "Socio" RESTART IDENTITY CASCADE`;

  await prisma.socio.createMany({
    data: [
      { nombre: 'Laura Gómez', email: 'laura@ucaldas.edu.co' },
      { nombre: 'Andrés Ríos', email: 'andres@ucaldas.edu.co' },
      { nombre: 'Sofía Marín', email: 'sofia@ucaldas.edu.co' },
    ],
  });

  await prisma.libro.createMany({
    data: [
      { titulo: 'Cien años de soledad', autor: 'Gabriel García Márquez', isbn: 'ISBN-001', ejemplaresTotales: 3, ejemplaresDisponibles: 3 },
      { titulo: 'El amor en los tiempos del cólera', autor: 'Gabriel García Márquez', isbn: 'ISBN-002', ejemplaresTotales: 2, ejemplaresDisponibles: 1 },
      { titulo: 'Clean Code', autor: 'Robert C. Martin', isbn: 'ISBN-003', ejemplaresTotales: 1, ejemplaresDisponibles: 0 },
      { titulo: 'Node.js Design Patterns', autor: 'Mario Casciaro', isbn: 'ISBN-004', ejemplaresTotales: 2, ejemplaresDisponibles: 1 },
      { titulo: 'La vorágine', autor: 'José Eustasio Rivera', isbn: 'ISBN-005', ejemplaresTotales: 1, ejemplaresDisponibles: 1 },
    ],
  });

  // Sofía (3) tiene tres préstamos ACTIVO: libros 2, 3 y 4 (por eso tienen un ejemplar menos)
  const fechaLimite = new Date(Date.now() + 14 * DIA);
  for (const libroId of [2, 3, 4]) {
    await prisma.prestamo.create({ data: { socioId: 3, libroId, fechaLimite } });
  }

  console.log('🌱 Base sembrada: 3 socios, 5 libros y 3 préstamos activos');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
