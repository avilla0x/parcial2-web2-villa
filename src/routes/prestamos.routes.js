// src/routes/prestamos.routes.js
import { Router } from 'express';
import { body, param } from 'express-validator';
import * as controlador from '../controllers/prestamos.controller.js';
import { validar } from '../middlewares/validar.js';
import { autenticar, permitirRoles } from '../middlewares/auth.js';

const router = Router();

router.post(
  '/',
  autenticar,
  body('socioId').isInt({ min: 1 }).withMessage('socioId debe ser un entero positivo').toInt(),
  body('libroId').isInt({ min: 1 }).withMessage('libroId debe ser un entero positivo').toInt(),
  validar,
  controlador.prestar
);

router.patch(
  '/:id/devolucion',
  autenticar,
  permitirRoles('BIBLIOTECARIO'),
  param('id').isInt({ min: 1 }).withMessage('El id debe ser un entero positivo').toInt(),
  validar,
  controlador.devolver
);

export default router;
