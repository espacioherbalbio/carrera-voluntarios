import express from 'express';
import bcrypt from 'bcryptjs';
import multer from 'multer';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { authMiddleware, generateToken } from '../middleware/auth.js';
import db from '../database.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const router = express.Router();

// Configuración de multer para subida de archivos
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, join(__dirname, '../uploads'));
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + '-' + file.originalname);
  }
});

const upload = multer({ storage });

// Login
router.post('/login', (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: 'Usuario y contraseña requeridos' });
  }

  const stmt = db.prepare('SELECT * FROM admins WHERE username = ?');
  const admin = stmt.get(username);

  if (!admin) {
    return res.status(401).json({ error: 'Credenciales inválidas' });
  }

  const validPassword = bcrypt.compareSync(password, admin.password);

  if (!validPassword) {
    return res.status(401).json({ error: 'Credenciales inválidas' });
  }

  const token = generateToken(admin);

  res.json({
    token,
    user: {
      id: admin.id,
      username: admin.username
    }
  });
});

// Verificar token
router.get('/verify', authMiddleware, (req, res) => {
  res.json({ valid: true, user: req.user });
});

// ========== GESTIÓN DE CARRERAS ==========

// Obtener todas las carreras
router.get('/races', authMiddleware, (req, res) => {
  const stmt = db.prepare('SELECT * FROM races ORDER BY date DESC');
  const races = stmt.all();
  res.json(races);
});

// Obtener una carrera por ID
router.get('/races/:id', authMiddleware, (req, res) => {
  const stmt = db.prepare('SELECT * FROM races WHERE id = ?');
  const race = stmt.get(req.params.id);

  if (!race) {
    return res.status(404).json({ error: 'Carrera no encontrada' });
  }

  // Obtener documentos de la carrera
  const docsStmt = db.prepare('SELECT * FROM race_documents WHERE race_id = ?');
  const documents = docsStmt.all(req.params.id);

  res.json({ ...race, documents });
});

// Crear carrera
router.post('/races', authMiddleware, upload.single('logo'), (req, res) => {
  const {
    name,
    date,
    general_info,
    start_times,
    distances,
    start_location,
    contact_phone,
    map_link
  } = req.body;

  const logo = req.file ? req.file.filename : null;

  const stmt = db.prepare(`
    INSERT INTO races (name, date, logo, general_info, start_times, distances, start_location, contact_phone, map_link)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const result = stmt.run(name, date, logo, general_info, start_times, distances, start_location, contact_phone, map_link);

  res.json({ id: result.lastInsertRowid, message: 'Carrera creada correctamente' });
});

// Actualizar carrera
router.put('/races/:id', authMiddleware, upload.single('logo'), (req, res) => {
  const {
    name,
    date,
    general_info,
    start_times,
    distances,
    start_location,
    contact_phone,
    map_link
  } = req.body;

  let updateFields = [];
  let values = [];

  if (name) { updateFields.push('name = ?'); values.push(name); }
  if (date) { updateFields.push('date = ?'); values.push(date); }
  if (general_info !== undefined) { updateFields.push('general_info = ?'); values.push(general_info); }
  if (start_times !== undefined) { updateFields.push('start_times = ?'); values.push(start_times); }
  if (distances !== undefined) { updateFields.push('distances = ?'); values.push(distances); }
  if (start_location !== undefined) { updateFields.push('start_location = ?'); values.push(start_location); }
  if (contact_phone !== undefined) { updateFields.push('contact_phone = ?'); values.push(contact_phone); }
  if (map_link !== undefined) { updateFields.push('map_link = ?'); values.push(map_link); }
  if (req.file) { updateFields.push('logo = ?'); values.push(req.file.filename); }

  values.push(req.params.id);

  const stmt = db.prepare(`
    UPDATE races SET ${updateFields.join(', ')} WHERE id = ?
  `);

  stmt.run(...values);

  res.json({ message: 'Carrera actualizada correctamente' });
});

// Eliminar carrera
router.delete('/races/:id', authMiddleware, (req, res) => {
  const stmt = db.prepare('DELETE FROM races WHERE id = ?');
  stmt.run(req.params.id);
  res.json({ message: 'Carrera eliminada correctamente' });
});

// Subir documentos de carrera
router.post('/races/:id/documents', authMiddleware, upload.array('documents', 10), (req, res) => {
  const raceId = req.params.id;
  const files = req.files;

  if (!files || files.length === 0) {
    return res.status(400).json({ error: 'No se proporcionaron archivos' });
  }

  const stmt = db.prepare(`
    INSERT INTO race_documents (race_id, filename, original_name, file_type)
    VALUES (?, ?, ?, ?)
  `);

  files.forEach(file => {
    stmt.run(raceId, file.filename, file.originalname, file.mimetype);
  });

  res.json({ message: 'Documentos subidos correctamente' });
});

// Eliminar documento de carrera
router.delete('/races/:raceId/documents/:docId', authMiddleware, (req, res) => {
  const stmt = db.prepare('DELETE FROM race_documents WHERE id = ? AND race_id = ?');
  stmt.run(req.params.docId, req.params.raceId);
  res.json({ message: 'Documento eliminado correctamente' });
});

// ========== GESTIÓN DE VOLUNTARIOS ==========

// Obtener voluntarios de una carrera
router.get('/races/:raceId/volunteers', authMiddleware, (req, res) => {
  const stmt = db.prepare('SELECT * FROM volunteers WHERE race_id = ? ORDER BY volunteer_number');
  const volunteers = stmt.all(req.params.raceId);

  // Obtener fotos de cada voluntario
  const volunteersWithPhotos = volunteers.map(volunteer => {
    const photoStmt = db.prepare('SELECT * FROM volunteer_photos WHERE volunteer_id = ?');
    const photos = photoStmt.all(volunteer.id);
    return { ...volunteer, photos };
  });

  res.json(volunteersWithPhotos);
});

// Crear voluntario
router.post('/races/:raceId/volunteers', authMiddleware, (req, res) => {
  const raceId = req.params.raceId;
  const {
    volunteer_number,
    name,
    position,
    presentation_time,
    location,
    location_map_link,
    payment,
    instructions
  } = req.body;

  const stmt = db.prepare(`
    INSERT INTO volunteers (race_id, volunteer_number, name, position, presentation_time, location, location_map_link, payment, instructions)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  try {
    const result = stmt.run(raceId, volunteer_number, name, position, presentation_time, location, location_map_link, payment || 0, instructions);
    res.json({ id: result.lastInsertRowid, message: 'Voluntario creado correctamente' });
  } catch (error) {
    if (error.message.includes('UNIQUE')) {
      res.status(400).json({ error: 'Ya existe un voluntario con ese número en esta carrera' });
    } else {
      res.status(500).json({ error: 'Error al crear voluntario' });
    }
  }
});

// Actualizar voluntario
router.put('/volunteers/:id', authMiddleware, (req, res) => {
  const {
    volunteer_number,
    name,
    position,
    presentation_time,
    location,
    location_map_link,
    payment,
    instructions
  } = req.body;

  let updateFields = [];
  let values = [];

  if (volunteer_number) { updateFields.push('volunteer_number = ?'); values.push(volunteer_number); }
  if (name !== undefined) { updateFields.push('name = ?'); values.push(name); }
  if (position) { updateFields.push('position = ?'); values.push(position); }
  if (presentation_time) { updateFields.push('presentation_time = ?'); values.push(presentation_time); }
  if (location) { updateFields.push('location = ?'); values.push(location); }
  if (location_map_link !== undefined) { updateFields.push('location_map_link = ?'); values.push(location_map_link); }
  if (payment !== undefined) { updateFields.push('payment = ?'); values.push(payment); }
  if (instructions !== undefined) { updateFields.push('instructions = ?'); values.push(instructions); }

  values.push(req.params.id);

  const stmt = db.prepare(`
    UPDATE volunteers SET ${updateFields.join(', ')} WHERE id = ?
  `);

  stmt.run(...values);
  res.json({ message: 'Voluntario actualizado correctamente' });
});

// Eliminar voluntario
router.delete('/volunteers/:id', authMiddleware, (req, res) => {
  const stmt = db.prepare('DELETE FROM volunteers WHERE id = ?');
  stmt.run(req.params.id);
  res.json({ message: 'Voluntario eliminado correctamente' });
});

// Subir fotos de voluntario
router.post('/volunteers/:id/photos', authMiddleware, upload.array('photos', 10), (req, res) => {
  const volunteerId = req.params.id;
  const files = req.files;

  if (!files || files.length === 0) {
    return res.status(400).json({ error: 'No se proporcionaron fotos' });
  }

  const stmt = db.prepare(`
    INSERT INTO volunteer_photos (volunteer_id, filename, original_name)
    VALUES (?, ?, ?)
  `);

  files.forEach(file => {
    stmt.run(volunteerId, file.filename, file.originalname);
  });

  res.json({ message: 'Fotos subidas correctamente' });
});

// Eliminar foto de voluntario
router.delete('/volunteers/:volunteerId/photos/:photoId', authMiddleware, (req, res) => {
  const stmt = db.prepare('DELETE FROM volunteer_photos WHERE id = ? AND volunteer_id = ?');
  stmt.run(req.params.photoId, req.params.volunteerId);
  res.json({ message: 'Foto eliminada correctamente' });
});

export default router;
