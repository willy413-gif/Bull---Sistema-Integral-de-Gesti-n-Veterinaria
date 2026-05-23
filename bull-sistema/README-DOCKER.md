# Bull Sistema - Desarrollo con Docker

Este proyecto incluye un entorno de desarrollo completo con Docker para facilitar la configuración inicial.

## 🚀 Inicio Rápido

### Prerequisitos
- Docker
- Docker Compose
- **MySQL y Redis corriendo en el host** (puertos 3306 y 6379)

### Configuración inicial

1. **Asegúrate de tener MySQL y Redis corriendo**:
   ```bash
   # Desde la carpeta bull-infra
   cd ../bull-infra
   docker-compose up -d
   ```

2. **Navegar al directorio del proyecto**:
   ```bash
   cd bull-sistema
   ```

3. **Levantar todos los servicios**:
   ```bash
   docker-compose up --build
   ```

4. **Acceder a las aplicaciones**:
   - **Frontend (Angular)**: http://localhost:4200
   - **Backend (NestJS)**: http://localhost:3000
   - **MySQL**: localhost:3306
   - **Redis**: localhost:6379

## 🛠️ Servicios Incluidos

| Servicio | Puerto | Descripción |
|----------|--------|-------------|
| Frontend | 4200   | Aplicación Angular |
| Backend  | 3000   | API NestJS |

**Nota**: MySQL (3306) y Redis (6379) deben estar corriendo en el host.

## 🔧 Desarrollo

### Hot Reload
Los cambios en el código se reflejan automáticamente:
- **Backend**: Reinicio automático con `nodemon`
- **Frontend**: Hot reload de Angular

### Comandos Útiles

```bash
# Levantar servicios en background
docker-compose up -d

# Ver logs de un servicio específico
docker-compose logs -f backend
docker-compose logs -f frontend

# Parar todos los servicios
docker-compose down

# Parar y eliminar volúmenes (reset completo)
docker-compose down -v

# Rebuild de un servicio específico
docker-compose up --build backend
```

### Estructura del Proyecto

```
bull-sistema/
├── docker-compose.yml          # Configuración de Docker
├── bull-backend/              # API NestJS
│   ├── Dockerfile
│   ├── .env.docker           # Variables para Docker
│   └── src/
└── bull-frontend/            # App Angular
    ├── Dockerfile
    └── src/
```

### Base de Datos

La base de datos se inicializa automáticamente con:
- Base de datos: `bull_db`
- Usuario de escritura: `write_user` / `123456`
- Usuario de lectura: `read_user` / `123456`
- Usuario root: `root` / `123456`

### Troubleshooting

**Si hay problemas de permisos o dependencias:**
```bash
docker-compose down -v
docker-compose up --build
```

**Para conectarse directamente a la base de datos:**
```bash
docker-compose exec mysql mysql -u root -p
```

**Para ver logs detallados:**
```bash
docker-compose logs --tail=100 -f
```

## 📝 Notas para Desarrolladores

- El archivo `.env.docker` se usa automáticamente en el contenedor
- Los `node_modules` se manejan dentro del contenedor
- Los cambios en `package.json` requieren rebuild: `docker-compose up --build`
- Los puertos están mapeados para desarrollo local simultáneo

¡Listo para desarrollar! 🎉