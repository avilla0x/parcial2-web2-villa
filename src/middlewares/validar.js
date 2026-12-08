// src/middlewares/validar.js
// Middleware que recoge los errores de validación y corta con 400
import { validationResult } from 'express-validator';

export function validar(req, res, next) {
  const errores = validationResult(req);
  if (!errores.isEmpty()) {
    return res.status(400).json({
      error: 'Datos inválidos',
      detalles: errores.array().map((e) => ({ campo: e.path, mensaje: e.msg })),
    });
  }
  next();
}
// El mayor número que cabe en un Int de PostgreSQL: uno más grande haría fallar la consulta
export const MAX_ENTERO = 2147483647;
