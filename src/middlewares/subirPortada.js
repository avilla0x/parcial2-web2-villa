// src/middlewares/subirPortada.js — recibe la portada (multipart/form-data, campo "portada")
import crypto from 'node:crypto';
import path from 'node:path';
import multer from 'multer';
import { datosInvalidos, ErrorHttp } from '../errores.js';

const TIPOS = ['image/jpeg', 'image/png', 'image/webp'];

const subir = multer({
  storage: multer.diskStorage({
    destination: 'uploads/portadas', // con la ruta en texto, Multer crea la carpeta si no existe
    // Nombre aleatorio + extensión original: nunca se usa el nombre que manda el cliente
    filename: (req, file, cb) => cb(null, crypto.randomUUID() + path.extname(file.originalname).toLowerCase()),
  }),
  limits: { fileSize: 1024 * 1024 }, // máximo 1 MB
  fileFilter: (req, file, cb) => {
    if (!TIPOS.includes(file.mimetype)) {
      return cb(new ErrorHttp(415, 'Solo se permiten imágenes JPG, PNG o WebP'));
    }
    cb(null, true);
  },
}).single('portada');

export function subirPortada(req, res, next) {
  subir(req, res, (error) => {
    // Un multipart mal formado es culpa del cliente: 400, no 500
    if (error && /boundary|end of form|malformed/i.test(error.message)) {
      return next(datosInvalidos('El cuerpo multipart no es válido'));
    }
    next(error);
  });
}
