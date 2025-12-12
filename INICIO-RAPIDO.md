# 🚀 Guía de Inicio Rápido

## Instalación en 5 pasos

### 1️⃣ Instalar dependencias del backend
```bash
cd backend
npm install
```

### 2️⃣ Instalar dependencias del frontend
```bash
cd ../frontend
npm install
```

### 3️⃣ Crear datos de ejemplo
```bash
cd ../backend
node seed.js
```

### 4️⃣ Iniciar el backend
```bash
# Desde la carpeta backend/
npm start
```
✅ Backend corriendo en: http://localhost:3001

### 5️⃣ Iniciar el frontend (en otra terminal)
```bash
# Desde la carpeta frontend/
npm run dev
```
✅ Frontend corriendo en: http://localhost:3000

---

## 🎯 URLs de acceso

- **Portal de voluntarios**: http://localhost:3000
- **Panel de administración**: http://localhost:3000/admin/login

### 🔐 Credenciales por defecto
- Usuario: `admin`
- Contraseña: `admin123`

---

## 📝 Datos de ejemplo creados

El script `seed.js` crea:

### Carrera 1: Trail Sierra Norte 2025
- **Fecha**: 15 de marzo de 2025
- **Voluntarios**: 5 (números 001-005)

### Carrera 2: Maratón Ciudad 2025
- **Fecha**: 20 de abril de 2025
- **Voluntarios**: 5 (números V-01 a V-05)

---

## 🧪 Probar la aplicación

### Como Voluntario:
1. Ve a http://localhost:3000
2. Selecciona "Trail Sierra Norte 2025"
3. Introduce el número: `001`
4. ¡Verás toda la información del voluntario!

### Como Administrador:
1. Ve a http://localhost:3000/admin/login
2. Inicia sesión con `admin` / `admin123`
3. Explora las carreras existentes
4. Crea una nueva carrera
5. Añade voluntarios a tus carreras

---

## ⚠️ Importante

- Ambos servicios (backend y frontend) deben estar corriendo simultáneamente
- El backend DEBE iniciarse antes que el frontend
- Si cambias algo en el backend, reinicia el servidor
- El frontend se recarga automáticamente con los cambios

---

## 🆘 ¿Problemas?

### Error: "Puerto ya en uso"
```bash
# Encuentra y mata el proceso
lsof -ti:3001 | xargs kill -9  # Para el backend
lsof -ti:3000 | xargs kill -9  # Para el frontend
```

### Error: "Cannot find module"
```bash
# Reinstala las dependencias
rm -rf node_modules package-lock.json
npm install
```

### La base de datos está corrupta
```bash
# Elimina la base de datos y vuelve a crearla
cd backend
rm database.db
node seed.js
```

---

## 📚 Más información

Consulta el [README.md](README.md) completo para:
- Documentación detallada
- Despliegue en producción
- Personalización
- Estructura de la base de datos
- Y mucho más...

---

**¡Listo para gestionar tus voluntarios!** 🎉
