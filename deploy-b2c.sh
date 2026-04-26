#!/bin/bash
# Script de despliegue B2C para VPS
# Ejecutar en el VPS como: sudo bash deploy-b2c.sh

set -e

echo "🚀 Iniciando despliegue B2C en VPS..."

# Configuración
DB_USER="servicios_user"
DB_NAME="gestion_servicios"
API_DIR="/var/www/saas-servicios/api"
FRONTEND_DIR="/var/www/saas-servicios/frontend-b2c"
BACKUP_DIR="/root/backups/saas-$(date +%Y%m%d_%H%M%S)"

# Colores
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo -e "${YELLOW}📦 Creando backup...${NC}"
mkdir -p "$BACKUP_DIR"
cp -r /var/www/saas/api/server.js "$BACKUP_DIR/" 2>/dev/null || true
echo "✅ Backup guardado en: $BACKUP_DIR"

echo -e "${YELLOW}🗄️  Aplicando migraciones de base de datos...${NC}"
# Verificar si las tablas B2C existen
TABLES_EXIST=$(mysql -u "$DB_USER" -p"$DB_PASS" "$DB_NAME" -e "SHOW TABLES LIKE 'clientes_b2c';" 2>/dev/null | wc -l)

if [ "$TABLES_EXIST" -eq 0 ]; then
    echo "📝 Aplicando schema B2C..."
    mysql -u "$DB_USER" -p"$DB_PASS" "$DB_NAME" < api/sql/schema-b2c.sql
else
    echo "✅ Tablas B2C ya existen"
fi

# Verificar si los campos de productos B2C existen
PRODUCTOS_FIELDS=$(mysql -u "$DB_USER" -p"$DB_PASS" "$DB_NAME" -e "SHOW COLUMNS FROM productos LIKE 'stock_actual';" 2>/dev/null | wc -l)

if [ "$PRODUCTOS_FIELDS" -eq 0 ]; then
    echo "📝 Aplicando migración de productos B2C..."
    mysql -u "$DB_USER" -p"$DB_PASS" "$DB_NAME" < sql/migrate_productos_b2c.sql
else
    echo "✅ Campos de productos B2C ya existen"
fi

echo -e "${YELLOW}📁 Actualizando backend...${NC}"
# Crear directorio si no existe
sudo mkdir -p "$API_DIR"

# Backup del server.js actual
if [ -f "$API_DIR/server.js" ]; then
    cp "$API_DIR/server.js" "$BACKUP_DIR/server.js.bak"
fi

# Copiar nuevo server.js
sudo cp api/server.js "$API_DIR/server.js"
echo "✅ Backend actualizado"

echo -e "${YELLOW}🎨 Instalando frontend B2C...${NC}"
# Crear directorio si no existe
sudo mkdir -p "$FRONTEND_DIR"

# Copiar frontend B2C
sudo rm -rf "$FRONTEND_DIR/"*
sudo cp -r frontend-b2c/* "$FRONTEND_DIR/"

# Instalar dependencias y hacer build
cd "$FRONTEND_DIR"
sudo npm install --production
sudo npm run build
echo "✅ Frontend B2C instalado y compilado"

echo -e "${YELLOW}⚙️  Actualizando configuración de Nginx...${NC}"
# Backup de nginx actual
sudo cp /etc/nginx/sites-available/saas-servicios "$BACKUP_DIR/nginx.conf.bak" 2>/dev/null || true

# Copiar nueva configuración
sudo cp config/nginx.conf /etc/nginx/sites-available/saas-b2c

# Crear symlink si no existe
if [ ! -L /etc/nginx/sites-enabled/saas-b2c ]; then
    sudo ln -sf /etc/nginx/sites-available/saas-b2c /etc/nginx/sites-enabled/saas-b2c
fi

# Probar configuración nginx
sudo nginx -t

# Recargar nginx
sudo systemctl reload nginx
echo "✅ Nginx actualizado"

echo -e "${YELLOW}🔄 Reiniciando servicios...${NC}"
# Reiniciar la aplicación con PM2
if pm2 list | grep -q "saas-servicios"; then
    pm2 restart saas-servicios
else
    cd "$API_DIR"
    pm2 start server.js --name saas-b2c
fi

pm2 save
echo "✅ Servicios reiniciados"

echo -e "${GREEN}🎉 ¡Despliegue B2C completado!${NC}"
echo ""
echo "📱 URLs de acceso:"
echo "   - B2C (clientes): http://tu-dominio.com/"
echo "   - Admin B2B: http://tu-dominio.com/admin"
echo "   - API: http://tu-dominio.com/api"
echo ""
echo "🔍 Verificar estado:"
echo "   - pm2 status"
echo "   - pm2 logs saas-b2c"
echo "   - systemctl status nginx"
echo ""
echo "📊 Base de datos:"
echo "   - mysql -u $DB_USER -p $DB_NAME"
echo "   - SHOW TABLES LIKE '%b2c%';"
