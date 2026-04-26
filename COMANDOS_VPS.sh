#!/bin/bash
# COMANDOS PARA TRANSFERIR Y DESPLEGAR EN VPS
# Ejecutar desde tu máquina local

# CONFIGURACIÓN - CAMBIAR ESTOS VALORES
VPS_IP="187.77.27.204"  # Reemplazar con tu IP real
VPS_USER="root"
DB_PASS="289dc9be4ee32f9c7edd40ab23a1ec96"  # Tu contraseña de MySQL

echo "🚀 Iniciando transferencia al VPS..."

# 1. Crear paquete si no existe
if [ ! -f "saas-b2c-deploy.tar.gz" ]; then
    echo "📦 Creando paquete de despliegue..."
    tar -czf saas-b2c-deploy.tar.gz \
        api/sql/schema-b2c.sql \
        sql/migrate_productos_b2c.sql \
        frontend-b2c/ \
        config/nginx.conf \
        api/server.js
fi

# 2. Transferir archivos al VPS
echo "📤 Transferiendo archivos al VPS..."
scp saas-b2c-deploy.tar.gz ${VPS_USER}@${VPS_IP}:/root/
scp INSTRUCCIONES_DESPLIEGUE_VPS.md ${VPS_USER}@${VPS_IP}:/root/

# 3. Crear script de despliegue en el VPS
echo "📝 Creando script de despliegue en VPS..."
ssh ${VPS_USER}@${VPS_IP} << 'EOF'
cat > /root/deploy-b2c.sh << 'SCRIPT'
#!/bin/bash
set -e

echo "🚀 Desplegando B2C en VPS..."

# Variables
DB_USER="servicios_user"
DB_PASS="${DB_PASS}"
DB_NAME="gestion_servicios"
API_DIR="/var/www/saas/api"

echo "📦 Descomprimiendo archivos..."
cd /root
tar -xzf saas-b2c-deploy.tar.gz
cd saas-servicios

echo "🗄️  Aplicando migraciones de base de datos..."
# Verificar y aplicar schema B2C
TABLES=$(mysql -u "$DB_USER" -p"$DB_PASS" "$DB_NAME" -e "SHOW TABLES LIKE 'clientes_b2c';" 2>/dev/null | wc -l)
if [ "$TABLES" -eq 0 ]; then
    echo "Aplicando schema B2C..."
    mysql -u "$DB_USER" -p"$DB_PASS" "$DB_NAME" < api/sql/schema-b2c.sql
else
    echo "✅ Tablas B2C ya existen"
fi

# Verificar y aplicar campos de productos
FIELDS=$(mysql -u "$DB_USER" -p"$DB_PASS" "$DB_NAME" -e "SHOW COLUMNS FROM productos LIKE 'stock_actual';" 2>/dev/null | wc -l)
if [ "$FIELDS" -eq 0 ]; then
    echo "Aplicando migración de productos..."
    mysql -u "$DB_USER" -p"$DB_PASS" "$DB_NAME" < sql/migrate_productos_b2c.sql
else
    echo "✅ Campos de productos ya existen"
fi

echo "📁 Actualizando backend..."
# Backup del server.js
if [ -f "$API_DIR/server.js" ]; then
    cp "$API_DIR/server.js" "/root/server.js.backup.$(date +%Y%m%d_%H%M%S)"
fi
# Copiar nuevo server.js
cp api/server.js "$API_DIR/server.js"

echo "🎨 Instalando frontend B2C..."
FRONTEND_DIR="/var/www/saas-servicios/frontend-b2c"
mkdir -p "$FRONTEND_DIR"
rm -rf "$FRONTEND_DIR/"*
cp -r frontend-b2c/* "$FRONTEND_DIR/"

cd "$FRONTEND_DIR"
npm install --production
npm run build

echo "⚙️  Actualizando Nginx..."
cp /etc/nginx/sites-available/saas-servicios "/root/nginx.conf.backup.$(date +%Y%m%d_%H%M%S)"
cp config/nginx.conf /etc/nginx/sites-available/saas-servicios
nginx -t
systemctl reload nginx

echo "🔄 Reiniciando servicios..."
pm2 restart gestion-saas
pm2 save

echo "✅ ¡Despliegue completado!"
echo ""
echo "🌐 Probar: http://$(hostname -I | awk '{print $1}')/"
SCRIPT

chmod +x /root/deploy-b2c.sh
EOF

echo "✅ Script creado en VPS"
echo ""
echo "🔒 Ahora ejecuta en el VPS:"
echo "   ssh ${VPS_USER}@${VPS_IP}"
echo "   export DB_PASS=\"$DB_PASS\""
echo "   cd /root && bash deploy-b2c.sh"
echo ""
echo "📋 O usa las instrucciones detalladas en INSTRUCCIONES_DESPLIEGUE_VPS.md"
