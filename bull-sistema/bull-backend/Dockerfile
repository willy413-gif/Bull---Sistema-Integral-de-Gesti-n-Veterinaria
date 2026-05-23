# Dockerfile para desarrollo del backend
FROM node:18-alpine
# Instalar pnpm globalmente
RUN npm install -g pnpm
# Establecer directorio de trabajo
WORKDIR /app
# Copiar archivos de configuración de dependencias
COPY package.json pnpm-lock.yaml ./
# Copiar archivo de entorno
COPY .env .env
# Instalar dependencias
RUN pnpm install
# Copiar el código fuente
COPY . .
# Exponer el puerto
EXPOSE 3000
# Comando por defecto 
CMD ["pnpm", "run", "start:dev"]