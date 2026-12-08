# Biblioteca · Parcial 2 de Programación Web 2

Sistema de préstamos de una biblioteca: usuarios con roles (JWT), portadas, avisos en tiempo real,
un microservicio de multas detrás de un gateway y caché en Redis.
Express 5, Prisma 7.10, PostgreSQL 16, Socket.IO, Redis 7 y Docker Compose.

## Cómo levantarlo

Requisitos: Docker Desktop abierto y el puerto 4000 libre.

1. Crea los tres `.env` a partir de sus ejemplos (sirven tal cual para desarrollo):

   ```bash
   cp .env.example .env
   cp servicios/multas/.env.example servicios/multas/.env
   cp servicios/gateway/.env.example servicios/gateway/.env
   ```

2. Construye y arranca. El `core` aplica las migraciones al iniciar:

   ```bash
   docker compose up --build -d
   ```

3. Carga los datos de prueba (vacía y resiembra cada vez que se ejecuta):

   ```bash
   docker compose exec core npx prisma db seed
   ```

El sistema queda en http://localhost:4000. Comprueba que responde en http://localhost:4000/salud.

Para detenerlo: `docker compose down` (los datos y las portadas se conservan en sus volúmenes).

## Usuarios de prueba

| Email | Contraseña | Rol |
|---|---|---|
| `laura@ucaldas.edu.co` | `Socio123!` | `SOCIO` |
| `andres@ucaldas.edu.co` | `Socio123!` | `SOCIO` |
| `sofia@ucaldas.edu.co` | `Socio123!` | `SOCIO` |
| `marta@ucaldas.edu.co` | `Biblio123!` | `BIBLIOTECARIO` |

## Arquitectura

| Servicio | Carpeta | Puerto | Qué es |
|---|---|---|---|
| `gateway` | `servicios/gateway` | 4000 (el único publicado) | Reenvía `/api`, `/portadas` y `/socket.io` al core |
| `core` | raíz | 4001 | La API |
| `multas` | `servicios/multas` | 4002 | Multas en memoria; solo le habla el core, con `x-token-interno` |
| `db` | — | 5432 | PostgreSQL 16 |
| `cache` | — | 6379 | Redis 7 |

Capas del core: `routes` (validan) → `controllers` (traducen HTTP) → `services` (reglas de negocio) → Prisma.
Los errores se responden desde un único manejador (`src/middlewares/errores.js`).

## Endpoints y política de acceso

El token se envía en `Authorization: Bearer <token>`. Sin token, o con uno inválido o vencido: **401**.
Con un token válido pero sin el rol que se pide: **403**.

| Ruta | Qué hace | Quién puede |
|---|---|---|
| `POST /api/auth/registro` | Crear una cuenta (`nombre`, `email`, `password`) | Cualquiera, sin token |
| `POST /api/auth/login` | Iniciar sesión (`email`, `password`) | Cualquiera, sin token |
| `GET /api/libros` y `GET /api/libros/:id` | Catálogo (`buscar`, `disponibles`, `pagina`, `porPagina`) | Cualquiera, sin token |
| `POST /api/libros` | Registrar un libro (`titulo`, `autor`, `isbn`, `ejemplares`) | `BIBLIOTECARIO` |
| `POST /api/libros/:id/portada` | Subir la portada (campo `portada`; JPG, PNG o WebP de hasta 1 MB) | `BIBLIOTECARIO` |
| `POST /api/prestamos` | Prestar (`libroId`; el socio sale del token) | Cualquier usuario autenticado |
| `GET /api/prestamos/mios` | Mis préstamos | Cualquier usuario autenticado |
| `PATCH /api/prestamos/:id/devolucion` | Devolver; responde el préstamo con su `multa` | `BIBLIOTECARIO` |
| `GET /api/socios/:id/prestamos?estado=` | Historial de un socio | El mismo socio o un `BIBLIOTECARIO` |
| `GET /api/reportes/mas-prestados` | Los 3 libros más prestados (caché de 60 s) | `BIBLIOTECARIO` |

Un `SOCIO` que pide el historial de otro recibe **404** `Socio no encontrado`, como si no existiera.

## Tiempo real

La conexión de Socket.IO usa el mismo JWT, en `auth: { token }`.

| Evento | Cuándo | Quién lo recibe |
|---|---|---|
| `prestamo:nuevo` | Se crea un préstamo | Los bibliotecarios |
| `prestamo:devuelto` | Se registra una devolución | El dueño del préstamo |

Para escucharlos, con el sistema encendido (una terminal por usuario; requiere Node 22.18 o superior):

```bash
npm install
node escuchar.mjs marta@ucaldas.edu.co 'Biblio123!'
```

`node carrera-biblioteca.mjs` (con la base recién sembrada) prueba que diez préstamos simultáneos del último
ejemplar dejan uno solo aceptado.

## Desarrollo sin Docker Compose

Solo hace falta PostgreSQL. Redis es opcional: sin él, el reporte lee de PostgreSQL.

```bash
docker run --name biblioteca-db -e POSTGRES_USER=biblio -e POSTGRES_PASSWORD=secreto123 -e POSTGRES_DB=biblioteca -p 5433:5432 -d postgres:16
npm install                                    # el postinstall genera el cliente de Prisma
npm install --prefix servicios/multas
npm install --prefix servicios/gateway
npx prisma migrate deploy
npx prisma db seed
```

Después, con los tres `.env` creados, una terminal para cada uno: `npm run dev` en la raíz, en `servicios/multas`
y en `servicios/gateway`.
