// servicios/multas/src/server.js — microservicio de multas (puerto 4002). Solo le habla el core
import 'dotenv/config';
import express from 'express';

const TOKEN_INTERNO = process.env.TOKEN_INTERNO;
if (!TOKEN_INTERNO) throw new Error('Falta TOKEN_INTERNO: copia .env.example a .env');

const VALOR_POR_DIA = 1000;
const multas = []; // en memoria: se pierden al reiniciar

const app = express();

app.get('/salud', (req, res) => res.json({ servicio: 'multas', ok: true }));

// Todo lo que empieza por /multas exige el secreto compartido con el core
app.use('/multas', (req, res, next) => {
  if (req.headers['x-token-interno'] !== TOKEN_INTERNO) {
    return res.status(401).json({ error: 'Servicio no autorizado' });
  }
  next();
});
app.use(express.json());

const esEnteroPositivo = (n) => Number.isInteger(n) && n > 0;

app.post('/multas', (req, res) => {
  const { prestamoId, socioId, diasRetraso } = req.body ?? {};
  if (![prestamoId, socioId, diasRetraso].every(esEnteroPositivo)) {
    return res.status(400).json({ error: 'prestamoId, socioId y diasRetraso deben ser enteros positivos' });
  }
  const multa = { id: multas.length + 1, prestamoId, socioId, diasRetraso, monto: diasRetraso * VALOR_POR_DIA };
  multas.push(multa);
  res.status(201).json(multa);
});

app.get('/multas', (req, res) => {
  const { socioId } = req.query;
  res.json(socioId === undefined ? multas : multas.filter((m) => m.socioId === Number(socioId)));
});

app.use((req, res) => res.status(404).json({ error: 'Ruta no encontrada' }));
// Un cuerpo mal formado es error del cliente (4xx); lo demás, 500
app.use((err, req, res, next) => {
  const codigo = err.status >= 400 && err.status < 500 ? err.status : 500;
  if (codigo === 500) console.error(err);
  res.status(codigo).json({ error: codigo === 500 ? 'Error interno del servidor' : 'Petición inválida' });
});

const PUERTO = process.env.PORT ?? 4002;
app.listen(PUERTO, (error) => {
  if (error) throw error;
  console.log(`Multas en http://localhost:${PUERTO}`);
});
