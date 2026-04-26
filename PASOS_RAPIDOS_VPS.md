# 🚀 DESPLIEGUE RÁPIDO B2C EN VPS

## Opción 1: Automática (Recomendada)

### Paso 1: Ejecutar script de transferencia
```bash
bash COMANDOS_VPS.sh
```

### Paso 2: Conectar al VPS y ejecutar despliegue
```bash
ssh root@187.77.27.204
export DB_PASS="289dc9be4ee32f9c7edd40ab23a1ec96"
cd /root && bash deploy-b2c.sh
```

## Opción 2: Manual

### Paso 1: Transferir archivos
```bash
scp saas-b2c-deploy.tar.gz root@187.77.27.204:/root/
```

### Paso 2: Conectar al VPS
```bash
ssh root@187.77.27.204
```

### Paso 3: Descomprimir y aplicar migraciones
```bash
cd /root
tar -xzf saas-b2c-deploy.tar.gz
cd saas-servicios

# Aplicar migraciones DB
mysql -u servicios_user -p289dc9be4ee32f9c7edd40ab23a1ec96 gestion_servicios < api/sql/schema-b2c.sql
mysql -u servicios_user -p289dc9be4ee32f9c7edd40ab23a1ec96 gestion_servicios < sql/migrate_productos_b2c.sql
```

### Paso 4: Actualizar backend
```bash
# Backup y actualización
cp /var/www/saas/api/server.js /root/server.js.backup
cp api/server.js /var/www/saas/api/server.js

# Reiniciar servicio
pm2 restart gestion-saas
pm2 save
```

### Paso 5: Instalar frontend B2C
```bash
# Crear directorio y copiar archivos
mkdir -p /var/www/saas-servicios/frontend-b2c
cp -r frontend-b2c/* /var/www/saas-servicios/frontend-b2c/

# Instalar y compilar
cd /var/www/saas-servicios/frontend-b2c
npm install --production
npm run build
```

### Paso 6: Actualizar Nginx
```bash
# Backup y actualización
cp /etc/nginx/sites-available/saas-servicios /root/nginx.conf.backup
cp config/nginx.conf /etc/nginx/sites-available/saas-servicios

# Probar y recargar
nginx -t
systemctl reload nginx
```

## 🔍 Verificar despliegue

```bash
# Verificar PM2
pm2 status

# Verificar API
curl http://localhost/api/b2c/productos?negocio_id=1

# Verificar frontend
curl http://localhost/

# Ver logs
pm2 logs gestion-saas --lines 50
```

## 🌐 URLs de acceso

- **Frontend B2C**: http://187.77.27.204/
- **Admin B2B**: http://187.77.27.204/admin
- **API**: http://187.77.27.204/api/b2c/productos?negocio_id=1

## ⚠️ Troubleshooting

### Error: "npm: command not found"
```bash
# Instalar Node.js en el VPS
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs
```

### Error: "Cannot connect to database"
```bash
# Verificar contraseña en .env
cat /var/www/saas/api/.env

# Verificar que MySQL esté corriendo
systemctl status mysql
```

### Error: "404 Not Found"
```bash
# Verificar que frontend exista
ls -la /var/www/saas-servicios/frontend-b2c/dist/

# Verificar permisos
chown -R www-data:www-data /var/www/saas-servicios/frontend-b2c/dist/
```

## 📞 Soporte

Si todo falla, revisa:
- `pm2 logs gestion-saas`
- `/var/log/nginx/error.log`
- `INSTRUCCIONES_DESPLIEGUE_VPS.md` para instrucciones detalladas
