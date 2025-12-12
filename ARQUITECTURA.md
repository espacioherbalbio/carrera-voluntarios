# 🏗️ Arquitectura del Sistema

## Diagrama de Componentes

```
┌─────────────────────────────────────────────────────────────┐
│                      USUARIO FINAL                          │
│                                                             │
│  📱 Vista Voluntario          💻 Vista Administrador        │
│  (Sin autenticación)          (Con autenticación JWT)       │
└────────────┬──────────────────────────────┬─────────────────┘
             │                              │
             │        HTTP/HTTPS            │
             │                              │
┌────────────▼──────────────────────────────▼─────────────────┐
│                     FRONTEND (React)                        │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  Components:                                        │   │
│  │  • VolunteerView    (página pública)               │   │
│  │  • AdminLogin       (login de admin)               │   │
│  │  • AdminDashboard   (panel principal)              │   │
│  │  • RaceForm         (formulario de carreras)       │   │
│  │  • VolunteerForm    (formulario de voluntarios)    │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  Router: React Router                                       │
│  Estilos: CSS Variables                                     │
│  HTTP Client: Fetch API                                     │
└────────────────────────┬───────────────────────────────────┘
                         │
                         │ REST API
                         │ (JSON)
                         │
┌────────────────────────▼───────────────────────────────────┐
│                  BACKEND (Node.js/Express)                 │
│                                                             │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  Middleware:                                         │  │
│  │  • CORS                                              │  │
│  │  • JSON Parser                                       │  │
│  │  • JWT Authentication                                │  │
│  │  • Multer (File Upload)                              │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                             │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  Routes:                                             │  │
│  │  • /api/races          (público)                     │  │
│  │  • /api/volunteers     (público)                     │  │
│  │  • /api/admin          (protegido)                   │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                             │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  Static Files:                                       │  │
│  │  • /uploads            (imágenes, PDFs)              │  │
│  └──────────────────────────────────────────────────────┘  │
└────────────────────────┬───────────────────────────────────┘
                         │
                         │ SQL Queries
                         │
┌────────────────────────▼───────────────────────────────────┐
│                  BASE DE DATOS (SQLite)                     │
│                                                             │
│  ┌─────────────┐  ┌──────────────────┐  ┌──────────────┐  │
│  │   admins    │  │      races       │  │  volunteers  │  │
│  │             │  │                  │  │              │  │
│  │ • id        │  │ • id             │  │ • id         │  │
│  │ • username  │  │ • name           │  │ • race_id    │  │
│  │ • password  │  │ • date           │  │ • number     │  │
│  └─────────────┘  │ • logo           │  │ • position   │  │
│                   │ • general_info   │  │ • time       │  │
│                   │ • start_times    │  │ • location   │  │
│                   │ • distances      │  │ • payment    │  │
│                   │ • contact_phone  │  │ • photos     │  │
│                   └──────────────────┘  └──────────────┘  │
│                                                             │
│  ┌─────────────────┐  ┌──────────────────────┐            │
│  │ race_documents  │  │  volunteer_photos    │            │
│  │                 │  │                      │            │
│  │ • id            │  │ • id                 │            │
│  │ • race_id (FK)  │  │ • volunteer_id (FK)  │            │
│  │ • filename      │  │ • filename           │            │
│  └─────────────────┘  └──────────────────────┘            │
└─────────────────────────────────────────────────────────────┘
```

## Flujo de Datos

### 1. Vista Voluntario (Público)

```
Usuario → Selecciona Carrera
  ↓
Frontend: GET /api/races
  ↓
Backend: Consulta tabla races
  ↓
Usuario → Introduce número de voluntario
  ↓
Frontend: GET /api/volunteers/:raceId/:number
  ↓
Backend: 
  - Consulta volunteer
  - Consulta volunteer_photos
  - Consulta race (info general)
  - Consulta race_documents
  ↓
Frontend: Muestra toda la información
```

### 2. Panel de Administración

```
Admin → Login
  ↓
Frontend: POST /api/admin/login
  ↓
Backend: 
  - Valida credenciales (bcrypt)
  - Genera JWT token
  ↓
Frontend: Guarda token en localStorage
  ↓
Admin → Crea/Edita Carrera
  ↓
Frontend: POST/PUT /api/admin/races
Headers: Authorization: Bearer <token>
Body: FormData (con archivos)
  ↓
Backend:
  - Verifica JWT
  - Procesa archivos (multer)
  - Guarda en DB + filesystem
  ↓
Admin → Gestiona Voluntarios
  ↓
Frontend: POST/PUT/DELETE /api/admin/volunteers
  ↓
Backend:
  - Verifica JWT
  - CRUD en tabla volunteers
  - Gestiona fotos
```

## Seguridad

```
┌─────────────────────────────────────────────┐
│         Capas de Seguridad                  │
├─────────────────────────────────────────────┤
│ 1. Rutas Públicas:                          │
│    • Sin autenticación requerida            │
│    • Solo lectura de datos específicos      │
│    • Sin acceso a información sensible      │
│                                             │
│ 2. Rutas Protegidas:                        │
│    • JWT obligatorio en headers             │
│    • Validación en cada request            │
│    • Expiración de tokens (7 días)         │
│                                             │
│ 3. Contraseñas:                             │
│    • Hash con bcryptjs (10 rounds)         │
│    • Nunca se almacenan en texto plano     │
│                                             │
│ 4. Archivos:                                │
│    • Nombres únicos (timestamp + random)   │
│    • Validación de tipos MIME              │
│    • Límite de tamaño                      │
│                                             │
│ 5. Base de Datos:                           │
│    • Foreign keys habilitadas              │
│    • Prepared statements (SQL injection)   │
│    • UNIQUE constraints                    │
└─────────────────────────────────────────────┘
```

## Escalabilidad

### Mejoras Recomendadas para Producción:

1. **Base de Datos**:
   - Migrar de SQLite a PostgreSQL/MySQL
   - Índices en columnas frecuentes
   - Conexión pool

2. **Almacenamiento**:
   - S3/Cloud Storage para archivos
   - CDN para assets estáticos

3. **Cache**:
   - Redis para sesiones
   - Cache de consultas frecuentes

4. **Monitoreo**:
   - Logs estructurados
   - Métricas de rendimiento
   - Alertas de errores

5. **Seguridad**:
   - Rate limiting
   - HTTPS obligatorio
   - Firewall de aplicación

## Tecnologías y Versiones

| Componente | Tecnología | Versión |
|-----------|-----------|---------|
| Frontend Runtime | React | 18.2 |
| Frontend Build | Vite | 5.0 |
| Backend Runtime | Node.js | 18+ |
| Backend Framework | Express | 4.18 |
| Base de Datos | SQLite | better-sqlite3 9.2 |
| Autenticación | JWT | 9.0 |
| Encriptación | bcryptjs | 2.4 |
| File Upload | Multer | 1.4 |
| HTTP Client | Fetch API | Nativo |
| Routing | React Router | 6.21 |
| Icons | Lucide React | 0.263 |

## Rendimiento

- **Frontend**: 
  - Build optimizado con Vite
  - Code splitting automático
  - Assets minificados

- **Backend**: 
  - SQLite en memoria para desarrollo
  - Prepared statements (más rápido)
  - Archivos estáticos con cache headers

- **Base de Datos**:
  - Índices automáticos en PKs
  - Foreign keys con cascade
  - Transacciones donde necesario
