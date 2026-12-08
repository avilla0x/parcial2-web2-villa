# Biblioteca API · base del Parcial 2

API de préstamos de la biblioteca: es la solución del Parcial 1, el punto de partida común del Parcial 2.
Express 5, Prisma 7.10 y PostgreSQL 16.

## Empezar el Parcial 2

1. En GitHub, crea un repositorio **público y vacío** (sin README) llamado `parcial2-web2-<tu-apellido>`.
2. Clona esta base y apúntala a tu repositorio:

   ```bash
   git clone https://github.com/cristianecheverri/parcial-web2-2026-2.git
   cd parcial-web2-2026-2
   git remote set-url origin <URL de tu repositorio>
   git push -u origin main
   ```

   Así tu repositorio arranca con la base como primer commit. Desde ahí, al menos un commit por cada parte.

## Cómo levantarlo

Requisitos: Node 22.18 o superior y Docker Desktop abierto.

1. La base de datos (si ya tienes el contenedor del Parcial 1, basta con `docker start biblioteca-db`):

   ```bash
   docker run --name biblioteca-db -e POSTGRES_USER=biblio -e POSTGRES_PASSWORD=secreto123 -e POSTGRES_DB=biblioteca -p 5433:5432 -d postgres:16
   ```

2. Variables de entorno, dependencias, migraciones y datos de prueba:

   ```bash
   cp .env.example .env
   npm install                 # el postinstall genera el cliente de Prisma
   npx prisma migrate deploy   # aplica la migración "inicial"
   npx prisma db seed          # 3 socios, 5 libros y 3 préstamos (vacía y resiembra cada vez)
   ```

3. Arrancar: `npm run dev` → http://localhost:4000

## Endpoints

| Método | Ruta | Qué hace |
|---|---|---|
| GET | `/api/libros?buscar=&disponibles=&pagina=&porPagina=` | Catálogo con filtros y paginación |
| GET | `/api/libros/:id` | Un libro |
| POST | `/api/libros` | Registrar un libro (`titulo`, `autor`, `isbn`, `ejemplares`) |
| POST | `/api/prestamos` | Prestar (`socioId`, `libroId`) |
| PATCH | `/api/prestamos/:id/devolucion` | Devolver |
| GET | `/api/socios/:id/prestamos?estado=` | Historial de un socio |

`node carrera-biblioteca.mjs` prueba que diez préstamos simultáneos del último ejemplar dejan uno solo aceptado.

`escuchar.mjs` es para el Parcial 2 (Socket.IO): imprime los eventos que recibe un usuario. Necesita
`npm install -D socket.io-client` y el sistema del parcial encendido; las instrucciones están en el enunciado.
