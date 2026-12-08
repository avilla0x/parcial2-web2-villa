// src/controllers/reportes.controller.js
import * as servicio from '../services/reportes.service.js';

export async function masPrestados(req, res, next) {
  try {
    res.json(await servicio.masPrestados());
  } catch (error) {
    next(error);
  }
}
