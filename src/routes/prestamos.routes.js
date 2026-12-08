// src/routes/prestamos.routes.js
import { Router } from 'express';
import { body, param } from 'express-validator';
import * as controlador from '../controllers/prestamos.controller.js';
import { MAX_ENTERO, validar } from '../middlewares/validar.js';
import { autenticar, permitirRoles } from '../middlewares/auth.js';

const router = Router();

router.post(
  '/',
  autenticar,
  body('libroId').not().isArray().bail().isInt({ min: 1, max: MAX_ENTERO }).withMessage('libroId debe ser un entero positivo').toInt(),
  validar,
  controlador.prestar
);

router.get('/mios', autenticar, controlador.mios);

router.patch(
  '/:id/devolucion',
  autenticar,
  permitirRoles('BIBLIOTECARIO'),
  param('id').isInt({ min: 1, max: MAX_ENTERO }).withMessage('El id debe ser un entero positivo').toInt(),
  validar,
  controlador.devolver
);

export default router;
