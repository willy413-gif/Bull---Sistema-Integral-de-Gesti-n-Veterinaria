CREATE DATABASE IF NOT EXISTS bull_db;

CREATE USER IF NOT EXISTS 'read_user'@'%' IDENTIFIED BY '123456';
GRANT SELECT ON bull_db.* TO 'read_user'@'%';

CREATE USER IF NOT EXISTS 'write_user'@'%' IDENTIFIED BY '123456';
GRANT ALL PRIVILEGES ON bull_db.* TO 'write_user'@'%';

-- ========================================
-- NEXTCLOUD DATABASE
-- ========================================

-- Crear base de datos para Nextcloud
CREATE DATABASE IF NOT EXISTS nextcloud_bull 
  CHARACTER SET utf8mb4  -- Soporte completo para emojis
  COLLATE utf8mb4_general_ci;  -- Intercalación recomendada

-- Crear usuario específico para Nextcloud con acceso desde cualquier host
CREATE USER IF NOT EXISTS 'nextcloud_user'@'%' IDENTIFIED BY '123456';
CREATE USER IF NOT EXISTS 'nextcloud_user'@'localhost' IDENTIFIED BY '123456';
CREATE USER IF NOT EXISTS 'nextcloud_user'@'172.18.0.%' IDENTIFIED BY '123456';

-- Otorgar todos los permisos en la BD de Nextcloud
GRANT ALL PRIVILEGES ON nextcloud_bull.* TO 'nextcloud_user'@'%';
GRANT ALL PRIVILEGES ON nextcloud_bull.* TO 'nextcloud_user'@'localhost';
GRANT ALL PRIVILEGES ON nextcloud_bull.* TO 'nextcloud_user'@'172.18.0.%';

-- Aplicar cambios
FLUSH PRIVILEGES;