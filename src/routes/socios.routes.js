// src/routes/socios.routes.js
import { Router } from 'express';
import { param, query } from 'express-validator';
import * as controlador from '../controllers/prestamos.controller.js';
import { MAX_ENTERO, validar } from '../middlewares/validar.js';
import { autenticar } from '../middlewares/auth.js';

const router = Router();

router.get(
  '/:id/prestamos',
  autenticar, // quién puede ver cada historial lo decide el service
  param('id').isInt({ min: 1, max: MAX_ENTERO }).withMessage('El id debe ser un entero positivo').toInt(),
  query('estado').optional().not().isArray().bail().isIn(['ACTIVO', 'DEVUELTO']).withMessage('estado debe ser ACTIVO o DEVUELTO'),
  validar,
  controlador.historialSocio
);

export default router;
