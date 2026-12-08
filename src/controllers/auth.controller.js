// src/controllers/auth.controller.js
import * as servicio from '../services/auth.service.js';

export async function registrar(req, res, next) {
  try {
    const { nombre, email, password } = req.body;
    res.status(201).json(await servicio.registrar({ nombre, email, password }));
  } catch (error) {
    next(error);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    res.json(await servicio.login({ email, password }));
  } catch (error) {
    next(error);
  }
}
