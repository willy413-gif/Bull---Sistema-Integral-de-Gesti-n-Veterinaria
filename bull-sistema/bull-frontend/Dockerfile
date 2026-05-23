# Dockerfile para desarrollo del frontend
FROM node:18-alpine

# Instalar Angular CLI globalmente
RUN npm install -g @angular/cli

# Establecer directorio de trabajo
WORKDIR /app

# Copiar archivos de configuración de dependencias
COPY package.json ./

# Instalar dependencias
RUN npm install

# Copiar el código fuente
COPY . .

# Exponer el puerto
EXPOSE 4200

# Comando por defecto (se sobrescribe en docker-compose)
CMD ["ng", "serve", "--host", "0.0.0.0", "--port", "4200"]