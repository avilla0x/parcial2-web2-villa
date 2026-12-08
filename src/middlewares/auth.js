// src/middlewares/auth.js — autenticación (JWT) y autorización (roles)
import jwt from 'jsonwebtoken';
import { noAutenticado, prohibido } from '../errores.js';

// ¿Quién eres? Sin token, o con uno inválido o vencido: 401
export function autenticar(req, res, next) {
  const [tipo, token] = (req.headers.authorization ?? '').split(' ');
  if (tipo !== 'Bearer' || !token) return next(noAutenticado('Falta el token de autenticación'));
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.usuario = { id: payload.sub, rol: payload.rol }; // la identidad sale del token, nunca del body
    next();
  } catch {
    next(noAutenticado('Token inválido o vencido'));
  }
}

// ¿Puedes hacer esto? Va siempre DESPUÉS de autenticar, porque necesita req.usuario
export function permitirRoles(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.usuario.rol)) return next(prohibido('No tienes permiso para esta acción'));
    next();
  };
}
