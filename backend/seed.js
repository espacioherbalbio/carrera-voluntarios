import db, { initDatabase } from './database.js';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Inicializar base de datos
initDatabase();

console.log('📝 Creando datos de ejemplo...\n');

// Crear Carrera 1
const race1 = db.prepare(`
  INSERT INTO races (name, date, general_info, start_times, distances, start_location, contact_phone, map_link)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?)
`).run(
  'Trail Sierra Norte 2025',
  '2025-03-15',
  'Carrera de montaña con salida y meta en el pueblo de Miraflores de la Sierra. Recorridos técnicos y paisajes impresionantes.\n\nIMPORTANTE: Todos los voluntarios deben estar en su puesto 30 minutos antes de la hora de la primera salida.',
  '10K - 09:00h\n21K - 09:15h\n42K - 08:30h\nCanicross - 10:00h',
  'Trail 10K (600m D+)\nTrail 21K (1.200m D+)\nTrail 42K (2.800m D+)\nCanicross 5K',
  'Plaza del Ayuntamiento, Miraflores de la Sierra',
  '+34 654 321 098',
  'https://www.google.com/maps'
);

console.log('✅ Carrera 1 creada: Trail Sierra Norte 2025');

// Crear voluntarios para Carrera 1
const volunteers1 = [
  {
    number: '001',
    name: 'María García',
    position: 'Avituallamiento Km 5',
    time: '08:00h',
    location: 'Km 5 del recorrido, junto al mirador',
    mapLink: 'https://maps.google.com/?q=40.8,-3.7',
    payment: 30,
    instructions: 'TAREAS:\n- Preparar mesas con agua, bebidas isotónicas y fruta\n- Reponer constantemente durante el paso de corredores\n- Animar a los participantes\n- Recoger vasos y basura en contenedores\n\nMATERIAL DISPONIBLE:\n- 50 litros de agua\n- 30 litros de bebida isotónica\n- Plátanos, naranjas y frutos secos\n- Vasos de plástico\n- Bolsas de basura\n\nRECUERDA: Llevar ropa de abrigo, puede hacer frío a primera hora.'
  },
  {
    number: '002',
    name: 'Juan Martínez',
    position: 'Control Km 10',
    time: '08:15h',
    location: 'Cruce del camino forestal',
    mapLink: 'https://maps.google.com/?q=40.81,-3.71',
    payment: 30,
    instructions: 'TAREAS:\n- Verificar dorsales de participantes\n- Marcar paso en planilla\n- Indicar dirección correcta (flecha amarilla)\n- Avisar por walkie si hay incidencias\n\nMATERIAL:\n- Walkie-talkie (canal 3)\n- Planilla de control\n- Bolígrafos\n- Chaleco reflectante\n\nIMPORTANTE: No abandonar el puesto hasta que pase el coche escoba.'
  },
  {
    number: '003',
    name: 'Ana López',
    position: 'Meta - Entrega de medallas',
    time: '08:30h',
    location: 'Plaza del Ayuntamiento (línea de meta)',
    mapLink: 'https://maps.google.com/?q=40.8,-3.7',
    payment: 35,
    instructions: 'TAREAS:\n- Entregar medallas a finishers\n- Felicitar a cada participante\n- Entregar bolsa del corredor (agua, fruta, camiseta)\n- Mantener orden en la zona de meta\n\nMATERIAL:\n- Medallas (por categorías)\n- Bolsas del corredor\n- Agua y refrigerios\n\nNOTA: La primera llegada se espera sobre las 09:45h (42K). El último corredor sobre las 14:00h.'
  },
  {
    number: '004',
    position: 'Consigna',
    time: '07:30h',
    location: 'Polideportivo municipal',
    mapLink: 'https://maps.google.com/?q=40.8,-3.69',
    payment: 40,
    instructions: 'TAREAS:\n- Recibir y etiquetar mochilas/bolsas\n- Entregar ticket numerado\n- Custodiar pertenencias\n- Devolver mochilas tras carrera con ticket\n\nMATERIAL:\n- Tickets numerados\n- Etiquetas adhesivas\n- Rotulador permanente\n- Cinta para delimitar zona\n\nHORARIO: Apertura 07:30h - Cierre cuando el último corredor recoja su mochila (aprox 15:00h)'
  },
  {
    number: '005',
    name: 'Carlos Ruiz',
    position: 'Salida - Control de dorsales',
    time: '07:45h',
    location: 'Plaza del Ayuntamiento (zona de salida)',
    mapLink: 'https://maps.google.com/?q=40.8,-3.7',
    payment: 30,
    instructions: 'TAREAS:\n- Verificar que todos los participantes llevan dorsal visible\n- Comprobar chip de cronometraje\n- Organizar cajones de salida por categorías\n- Dar instrucciones finales antes de cada salida\n\nHORARIOS DE SALIDA:\n08:30h - Trail 42K\n09:00h - Trail 10K\n09:15h - Trail 21K\n10:00h - Canicross 5K\n\nCOORDINACIÓN: Mantener contacto por walkie con el director de carrera.'
  }
];

volunteers1.forEach(v => {
  const result = db.prepare(`
    INSERT INTO volunteers (race_id, volunteer_number, name, position, presentation_time, location, location_map_link, payment, instructions)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    race1.lastInsertRowid,
    v.number,
    v.name || null,
    v.position,
    v.time,
    v.location,
    v.mapLink,
    v.payment,
    v.instructions
  );
  console.log(`  ✅ Voluntario ${v.number} - ${v.position}`);
});

// Crear Carrera 2
const race2 = db.prepare(`
  INSERT INTO races (name, date, general_info, start_times, distances, start_location, contact_phone, map_link)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?)
`).run(
  'Maratón Ciudad 2025',
  '2025-04-20',
  'Maratón urbano con recorrido rápido y llano. Ideal para marcas personales.\n\nTodos los puestos de avituallamiento están numerados y señalizados. Seguir las indicaciones del coordinador de zona.',
  'Maratón (42K) - 08:30h\nMedia Maratón (21K) - 09:00h\n10K Popular - 09:30h',
  'Maratón (42.195m)\nMedia Maratón (21.097m)\n10K Popular',
  'Estadio Municipal - Avenida Principal',
  '+34 678 543 210',
  'https://www.google.com/maps'
);

console.log('\n✅ Carrera 2 creada: Maratón Ciudad 2025');

// Crear voluntarios para Carrera 2
const volunteers2 = [
  {
    number: 'V-01',
    name: 'Laura Sánchez',
    position: 'Avituallamiento Km 8',
    time: '08:00h',
    location: 'Paseo Marítimo, altura del puerto',
    mapLink: 'https://maps.google.com/?q=41.5,-2.1',
    payment: 25,
    instructions: 'AVITUALLAMIENTO LÍQUIDO:\n- Preparar mesas con agua y bebida isotónica\n- Botellas de 500ml para maratón\n- Vasos para media maratón y 10K\n- Mantener limpia la zona\n\nPREVISIÓN DE PASO:\n- Primeros maratonianos: 09:10h\n- Primeros medio maratón: 09:40h\n- Últimos corredores: 12:00h\n\nIMPORTANTE: Reponer constantemente. Hay stock de reserva en furgoneta de apoyo.'
  },
  {
    number: 'V-02',
    position: 'Avituallamiento Km 15',
    time: '08:00h',
    location: 'Parque Central, junto a la fuente',
    mapLink: 'https://maps.google.com/?q=41.51,-2.1',
    payment: 25,
    instructions: 'AVITUALLAMIENTO COMPLETO:\n- Agua y bebida isotónica\n- Plátanos, naranjas y geles energéticos\n- Esponjas mojadas para refrescarse\n\nCOLOCACIÓN:\n- Primera mesa: agua\n- Segunda mesa: isotónico\n- Tercera mesa: fruta y geles\n- Cuarta mesa: esponjas\n\nRECUERDA: Animar a los corredores, muchos empiezan a sufrir en este punto.'
  },
  {
    number: 'V-03',
    name: 'Pedro González',
    position: 'Control Km 20',
    time: '08:15h',
    location: 'Rotonda del Hospital',
    mapLink: 'https://maps.google.com/?q=41.52,-2.11',
    payment: 25,
    instructions: 'PUNTO DE CONTROL:\n- Contabilizar paso de participantes\n- Verificar estado físico de corredores\n- Avisar a servicios médicos si hay incidencias\n- Indicar dirección (seguir por Avenida del Norte)\n\nCOMUNICACIÓN:\n- Walkie canal 5\n- Teléfono coordinación: 654 321 098\n\nATENCIÓN: Este es un punto crítico, estar muy atentos a corredores con problemas.'
  },
  {
    number: 'V-04',
    position: 'Meta - Cronometraje',
    time: '08:00h',
    location: 'Estadio Municipal - Línea de meta',
    mapLink: 'https://maps.google.com/?q=41.5,-2.1',
    payment: 35,
    instructions: 'TAREAS TÉCNICAS:\n- Verificar funcionamiento del sistema de cronometraje\n- Anotar tiempos de respaldo manualmente\n- Coordinar con jueces de llegada\n- Resolver incidencias de chips\n\nEQUIPO:\n- Portátil con software de cronometraje\n- Cronómetros de respaldo\n- Planillas de tiempos\n- Antena de lectura de chips\n\nHORARIO: Desde las 08:00h hasta que llegue el último corredor (aprox 13:00h)'
  },
  {
    number: 'V-05',
    name: 'Isabel Fernández',
    position: 'Animación Km 30',
    time: '08:30h',
    location: 'Avenida Principal, km 30',
    mapLink: 'https://maps.google.com/?q=41.53,-2.12',
    payment: 20,
    instructions: 'ZONA DE ANIMACIÓN:\n- Megáfono para animar (moderadamente, sin gritar nombres)\n- Música ambiente\n- Pancartas motivacionales\n- Crear ambiente festivo\n\nOBJETIVO:\n- Levantar la moral de corredores en el "muro" del maratón\n- Este es el kilómetro más duro mentalmente\n- Mensajes positivos: "¡Ya queda poco!", "¡Eres un campeón!"\n\nMATERIAL:\n- Megáfono\n- Altavoz bluetooth\n- Pancartas\n- Silbatos y matracas'
  }
];

volunteers2.forEach(v => {
  const result = db.prepare(`
    INSERT INTO volunteers (race_id, volunteer_number, name, position, presentation_time, location, location_map_link, payment, instructions)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    race2.lastInsertRowid,
    v.number,
    v.name || null,
    v.position,
    v.time,
    v.location,
    v.mapLink,
    v.payment,
    v.instructions
  );
  console.log(`  ✅ Voluntario ${v.number} - ${v.position}`);
});

console.log('\n✨ ¡Datos de ejemplo creados correctamente!\n');
console.log('📊 Resumen:');
console.log('  • 2 carreras creadas');
console.log('  • 10 voluntarios en total (5 por carrera)');
console.log('  • Usuario admin: admin / admin123\n');
