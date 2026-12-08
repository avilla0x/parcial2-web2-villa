// src/middlewares/errores.js — EL manejador de errores (4 parámetros, siempre al final)
import multer from 'multer';
import { ErrorHttp } from '../errores.js';

export function manejadorErrores(err, req, res, next) {
  // Errores esperados del dominio → su código y su mensaje
  if (err instanceof ErrorHttp) {
    return res.status(err.codigo).json({ error: err.message });
  }
  // Límites de Multer: archivo demasiado grande, campo inesperado…
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(413).json({ error: 'La imagen supera el máximo de 1 MB' });
    }
    return res.status(400).json({ error: 'Envía un solo archivo en el campo "portada"' });
  }
  // JSON mal formado en el cuerpo: es culpa del cliente, no un 500
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'El cuerpo no es un JSON válido' });
  }
  // Texto con un byte nulo: PostgreSQL no lo acepta (código 22021)
  if (err.code === 'P2039' && err.message.includes('22021')) {
    return res.status(400).json({ error: 'El texto contiene caracteres no válidos' });
  }
  // Otros errores del cliente que detecta Express (cuerpo demasiado grande, URL mal codificada…)
  if (err.status >= 400 && err.status < 500) {
    return res.status(err.status).json({ error: 'Petición inválida' });
  }
  // Inesperados → log completo para nosotros, 500 genérico para el cliente
  console.error('Error no controlado:', err);
  res.status(500).json({ error: 'Error interno del servidor' });
}
