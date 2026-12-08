// prisma/seed.js — deja la base EXACTAMENTE como la pide el enunciado (ids incluidos).
// Empieza vaciando las tablas y reiniciando los contadores de id: se puede correr las veces que quieras.
import bcrypt from 'bcrypt';
import { prisma } from '../src/db.js';

const DIA = 24 * 60 * 60 * 1000;
const RONDAS_BCRYPT = 10;

async function main() {
  await prisma.$executeRaw`TRUNCATE "Prestamo", "Libro", "Socio" RESTART IDENTITY CASCADE`;

  const claveSocio = await bcrypt.hash('Socio123!', RONDAS_BCRYPT);
  const claveBibliotecaria = await bcrypt.hash('Biblio123!', RONDAS_BCRYPT);

  await prisma.socio.createMany({
    data: [
      { nombre: 'Laura Gómez', email: 'laura@ucaldas.edu.co', passwordHash: claveSocio },
      { nombre: 'Andrés Ríos', email: 'andres@ucaldas.edu.co', passwordHash: claveSocio },
      { nombre: 'Sofía Marín', email: 'sofia@ucaldas.edu.co', passwordHash: claveSocio },
      { nombre: 'Marta Ruiz', email: 'marta@ucaldas.edu.co', passwordHash: claveBibliotecaria, rol: 'BIBLIOTECARIO' },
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

  // Sofía (3) tiene tres préstamos ACTIVO: libros 2, 3 y 4 (por eso tienen un ejemplar menos).
  // Dos están vencidos: dias es cuánto falta para la fecha límite (negativo = ya pasó)
  const prestamos = [
    { libroId: 2, dias: -3 },
    { libroId: 3, dias: -1 },
    { libroId: 4, dias: 14 },
  ];
  const ahora = Date.now();
  for (const { libroId, dias } of prestamos) {
    const fechaLimite = new Date(ahora + dias * DIA);
    const fechaPrestamo = new Date(fechaLimite.getTime() - 14 * DIA);
    await prisma.prestamo.create({ data: { socioId: 3, libroId, fechaPrestamo, fechaLimite } });
  }

  console.log('🌱 Base sembrada: 4 socios, 5 libros y 3 préstamos activos');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
