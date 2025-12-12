import express from 'express';
import db from '../database.js';

const router = express.Router();

// Obtener todas las carreras (público)
router.get('/', (req, res) => {
  const stmt = db.prepare('SELECT id, name, date, logo FROM races ORDER BY date DESC');
  const races = stmt.all();
  res.json(races);
});

// Obtener información general de una carrera (público)
router.get('/:id', (req, res) => {
  const stmt = db.prepare(`
    SELECT id, name, date, logo, general_info, start_times, distances, start_location, contact_phone, map_link
    FROM races WHERE id = ?
  `);
  const race = stmt.get(req.params.id);

  if (!race) {
    return res.status(404).json({ error: 'Carrera no encontrada' });
  }

  // Obtener documentos públicos
  const docsStmt = db.prepare('SELECT id, filename, original_name, file_type FROM race_documents WHERE race_id = ?');
  const documents = docsStmt.all(req.params.id);

  res.json({ ...race, documents });
});

export default router;
