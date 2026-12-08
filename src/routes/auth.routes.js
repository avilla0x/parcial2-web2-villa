// src/routes/auth.routes.js
import { Router } from 'express';
import { body } from 'express-validator';
import * as controlador from '../controllers/auth.controller.js';
import { validar } from '../middlewares/validar.js';

const router = Router();

// isString() evita que un arreglo o un número lleguen a Prisma o a bcrypt y terminen en 500
router.post(
  '/login',
  body('email').isString().bail().isEmail().withMessage('El email no es válido'),
  body('password').isString().bail().notEmpty().withMessage('La contraseña es obligatoria'),
  validar,
  controlador.login
);

export default router;
