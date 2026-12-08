// src/controllers/auth.controller.js
import * as servicio from '../services/auth.service.js';

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    res.json(await servicio.login({ email, password }));
  } catch (error) {
    next(error);
  }
}
