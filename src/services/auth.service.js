// src/services/auth.service.js — las reglas de la autenticación
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { prisma } from '../db.js';
import { noAutenticado } from '../errores.js';

export async function login({ email, password }) {
  const socio = await prisma.socio.findUnique({ where: { email } });
  // Mismo error si el email no existe o la contraseña falla: no se revela cuál de los dos fue
  if (!socio || !(await bcrypt.compare(password, socio.passwordHash))) {
    throw noAutenticado('Credenciales inválidas');
  }

  // El token lleva solo sub y rol (más iat y exp, que agrega la librería)
  const token = jwt.sign({ sub: socio.id, rol: socio.rol }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRA ?? '8h',
  });

  // Se arma la respuesta campo por campo: el passwordHash nunca sale del service
  const { id, nombre, rol } = socio;
  return { token, socio: { id, nombre, email: socio.email, rol } };
}
