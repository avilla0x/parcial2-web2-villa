// src/controllers/libros.controller.js — traduce HTTP ↔ negocio
import { unlink } from 'node:fs/promises';
import { datosInvalidos } from '../errores.js';
import * as servicio from '../services/libros.service.js';

export async function listar(req, res, next) {
  try {
    // Express 5: req.query se recalcula en cada acceso, así que los .toInt() de la ruta no llegan aquí
    const { buscar, disponibles, pagina = 1, porPagina = 10 } = req.query;
    res.json(
      await servicio.listar({
        buscar: buscar?.trim() || undefined,
        soloDisponibles: disponibles === 'true',
        pagina: Number(pagina),
        porPagina: Number(porPagina),
      })
    );
  } catch (error) {
    next(error);
  }
}

export async function obtener(req, res, next) {
  try {
    res.json(await servicio.buscarPorId(req.params.id));
  } catch (error) {
    next(error);
  }
}

export async function crear(req, res, next) {
  try {
    // Solo los campos que el cliente puede decidir: el resto se ignora
    const { titulo, autor, isbn, ejemplares } = req.body;
    res.status(201).json(await servicio.crear({ titulo, autor, isbn, ejemplares }));
  } catch (error) {
    next(error);
  }
}

export async function cambiarPortada(req, res, next) {
  try {
    if (!req.file) throw datosInvalidos('Adjunta una imagen en el campo "portada"');
    res.json(await servicio.cambiarPortada(req.params.id, `/portadas/${req.file.filename}`));
  } catch (error) {
    // Si no se pudo asociar al libro (p. ej. no existe), el archivo no debe quedar huérfano
    if (req.file) await unlink(req.file.path).catch(() => {});
    next(error);
  }
}
