import express from 'express';
import db from '../database.js';

const router = express.Router();

// Obtener información de un voluntario por número y carrera (público)
router.get('/:raceId/:volunteerNumber', (req, res) => {
  const { raceId, volunteerNumber } = req.params;

  // Obtener voluntario
  const volunteerStmt = db.prepare(`
    SELECT * FROM volunteers 
    WHERE race_id = ? AND volunteer_number = ?
  `);
  const volunteer = volunteerStmt.get(raceId, volunteerNumber);

  if (!volunteer) {
    return res.status(404).json({ error: 'Voluntario no encontrado' });
  }

  // Obtener fotos del voluntario
  const photosStmt = db.prepare('SELECT * FROM volunteer_photos WHERE volunteer_id = ?');
  const photos = photosStmt.all(volunteer.id);

  // Obtener información general de la carrera
  const raceStmt = db.prepare(`
    SELECT id, name, date, logo, general_info, start_times, distances, start_location, contact_phone, map_link
    FROM races WHERE id = ?
  `);
  const race = raceStmt.get(raceId);

  // Obtener documentos de la carrera
  const docsStmt = db.prepare('SELECT * FROM race_documents WHERE race_id = ?');
  const documents = docsStmt.all(raceId);

  res.json({
    volunteer: { ...volunteer, photos },
    race: { ...race, documents }
  });
});

export default router;
