#!/bin/bash
# Script de instalación automática — Ubuntu 24.04
# Ejecutar como root: bash instalar.sh

set -e
echo "=== Instalando Sistema de Gestión de Negocios ==="

# 1. Actualizar sistema
echo "[1/7] Actualizando sistema..."
apt update -qq && apt upgrade -y -qq

# 2. Instalar Node.js 20
echo "[2/7] Instalando Node.js 20..."
curl -fsSL https://deb.nodesource.com/setup_20.x | bash - -qq
apt install -y nodejs -qq

# 3. Instalar MySQL
echo "[3/7] Instalando MySQL..."
apt install -y mysql-server -qq
systemctl start mysql
systemctl enable mysql

# 4. Instalar Nginx
echo "[4/7] Instalando Nginx..."
apt install -y nginx -qq
systemctl start nginx
systemctl enable nginx

# 5. Instalar PM2
echo "[5/7] Instalando PM2..."
npm install -g pm2 -q

# 6. Configurar MySQL
echo "[6/7] Configurando base de datos..."
mysql -u root <<EOF
CREATE DATABASE IF NOT EXISTS gestion_servicios CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER IF NOT EXISTS 'servicios_user'@'localhost' IDENTIFIED BY '289dc9be4ee32f9c7edd40ab23a1ec96';
GRANT ALL PRIVILEGES ON gestion_servicios.* TO 'servicios_user'@'localhost';
FLUSH PRIVILEGES;
EOF

mysql -u root gestion_servicios < /var/www/saas/sql/schema.sql
echo "Base de datos configurada."

# 7. Configurar la app
echo "[7/7] Configurando la aplicación..."
cd /var/www/saas/api
npm install -q

# Configurar Nginx
cp /var/www/saas/config/nginx.conf /etc/nginx/sites-available/saas
ln -sf /etc/nginx/sites-available/saas /etc/nginx/sites-enabled/
rm -f /etc/nginx/sites-enabled/default
nginx -t && systemctl reload nginx

# Iniciar con PM2
pm2 start /var/www/saas/api/server.js --name "gestion-saas"
pm2 startup systemd -u root --hp /root
pm2 save

echo ""
echo "=== INSTALACIÓN COMPLETA ==="
echo "Sistema disponible en: http://$(curl -s ifconfig.me)"
echo "Login: admin@gestion.com / password"
echo ""
echo "IMPORTANTE: Cambia la contraseña del admin en la base de datos."
