import db from './database.js';
import bcrypt from 'bcryptjs';
import readline from 'readline';

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

rl.question('Ingresa la NUEVA contraseña para admin: ', (nuevaPassword) => {
  if (!nuevaPassword || nuevaPassword.length < 8) {
    console.log('❌ La contraseña debe tener al menos 8 caracteres');
    rl.close();
    return;
  }

  const hashedPassword = bcrypt.hashSync(nuevaPassword, 10);
  const stmt = db.prepare('UPDATE admins SET password = ? WHERE username = ?');
  stmt.run(hashedPassword, 'admin');

  console.log('\n✅ ¡Contraseña cambiada exitosamente!');
  console.log('Usuario: admin');
  console.log('Nueva contraseña: ' + nuevaPassword);
  console.log('\nAhora debes subir los cambios a GitHub y redesplegar en Render.');
  
  rl.close();
});