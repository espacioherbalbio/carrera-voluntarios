import Database from 'better-sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import bcrypt from 'bcryptjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const db = new Database(join(__dirname, 'database.db'));

// Habilitar claves foráneas
db.pragma('foreign_keys = ON');

// Crear tablas
const createTables = () => {
  // Tabla de administradores
  db.exec(`
    CREATE TABLE IF NOT EXISTS admins (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Tabla de carreras
  db.exec(`
    CREATE TABLE IF NOT EXISTS races (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      date TEXT NOT NULL,
      logo TEXT,
      general_info TEXT,
      start_times TEXT,
      distances TEXT,
      start_location TEXT,
      contact_phone TEXT,
      map_link TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Tabla de documentos generales de carrera
  db.exec(`
    CREATE TABLE IF NOT EXISTS race_documents (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      race_id INTEGER NOT NULL,
      filename TEXT NOT NULL,
      original_name TEXT NOT NULL,
      file_type TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (race_id) REFERENCES races(id) ON DELETE CASCADE
    )
  `);

  // Tabla de voluntarios
  db.exec(`
    CREATE TABLE IF NOT EXISTS volunteers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      race_id INTEGER NOT NULL,
      volunteer_number TEXT NOT NULL,
      name TEXT,
      position TEXT NOT NULL,
      presentation_time TEXT NOT NULL,
      location TEXT NOT NULL,
      location_map_link TEXT,
      payment REAL DEFAULT 0,
      instructions TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (race_id) REFERENCES races(id) ON DELETE CASCADE,
      UNIQUE(race_id, volunteer_number)
    )
  `);

  // Tabla de fotos de voluntarios
  db.exec(`
    CREATE TABLE IF NOT EXISTS volunteer_photos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      volunteer_id INTEGER NOT NULL,
      filename TEXT NOT NULL,
      original_name TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (volunteer_id) REFERENCES volunteers(id) ON DELETE CASCADE
    )
  `);

  console.log('✅ Tablas creadas correctamente');
};

// Crear usuario admin por defecto
const createDefaultAdmin = () => {
  const checkAdmin = db.prepare('SELECT * FROM admins WHERE username = ?');
  const existingAdmin = checkAdmin.get('admin');

  if (!existingAdmin) {
    const hashedPassword = bcrypt.hashSync('admin123', 10);
    const insert = db.prepare('INSERT INTO admins (username, password) VALUES (?, ?)');
    insert.run('admin', hashedPassword);
    console.log('✅ Usuario admin creado (username: admin, password: admin123)');
  }
};

// Inicializar base de datos
export const initDatabase = () => {
  createTables();
  createDefaultAdmin();
};

export default db;
