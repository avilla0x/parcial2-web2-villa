// src/app.js — configura Express (sin arrancarlo)
import express from 'express';
import morgan from 'morgan';
import { prisma } from './db.js';
import authRouter from './routes/auth.routes.js';
import librosRouter from './routes/libros.routes.js';
import prestamosRouter from './routes/prestamos.routes.js';
import reportesRouter from './routes/reportes.routes.js';
import sociosRouter from './routes/socios.routes.js';
import { manejadorErrores } from './middlewares/errores.js';

const app = express();

app.use(morgan('dev'));
app.use(express.json());

app.get('/', (req, res) => res.json({ nombre: 'Biblioteca API', version: '1.0' }));

// El core solo está sano si alcanza su base de datos
app.get('/salud', async (req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ servicio: 'core', ok: true });
  } catch (error) {
    console.error('Salud: sin conexión con la base de datos:', error.message);
    res.status(503).json({ servicio: 'core', ok: false });
  }
});

// Portadas como archivos estáticos. Las cabeceras impiden que un archivo subido ejecute código en el navegador
app.use('/portadas', express.static('uploads/portadas', {
  setHeaders: (res) => {
    res.set('X-Content-Type-Options', 'nosniff');
    res.set('Content-Security-Policy', "default-src 'none'; sandbox");
  },
}));
app.use('/api/auth', authRouter);
app.use('/api/libros', librosRouter);
app.use('/api/prestamos', prestamosRouter);
app.use('/api/socios', sociosRouter);
app.use('/api/reportes', reportesRouter);

// 404 para todo lo demás, en JSON (va después de las rutas)
app.use((req, res) => res.status(404).json({ error: 'Ruta no encontrada' }));
app.use(manejadorErrores); // siempre al final

export default app;
