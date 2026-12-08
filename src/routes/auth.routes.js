// src/routes/auth.routes.js
import { Router } from 'express';
import { body } from 'express-validator';
import * as controlador from '../controllers/auth.controller.js';
import { validar } from '../middlewares/validar.js';

const router = Router();

router.post(
  '/registro',
  body('nombre').isString().bail().trim().notEmpty().withMessage('El nombre es obligatorio'),
  body('email').isString().bail().isEmail().withMessage('El email no es válido'),
  body('password').isString().bail().isLength({ min: 8 }).withMessage('La contraseña debe tener al menos 8 caracteres'),
  validar,
  controlador.registrar
);

// isString() evita que un arreglo o un número lleguen a Prisma o a bcrypt y terminen en 500
router.post(
  '/login',
  body('email').isString().bail().isEmail().withMessage('El email no es válido'),
  body('password').isString().bail().notEmpty().withMessage('La contraseña es obligatoria'),
  validar,
  controlador.login
);

export default router;
