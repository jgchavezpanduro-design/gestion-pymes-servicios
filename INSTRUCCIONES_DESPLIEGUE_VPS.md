# 🚀 Instrucciones de Despliegue B2C en VPS

## 📦 Paso 1: Transferir archivos al VPS

Desde tu máquina local, ejecuta:

```bash
# Transferir el paquete al VPS
scp saas-b2c-deploy.tar.gz root@tu-vps-ip:/root/

# Transferir el script de despliegue
scp deploy-b2c.sh root@tu-vps-ip:/root/
```

## 🔧 Paso 2: Conectar al VPS y desplegar

```bash
# Conectar al VPS
ssh root@tu-vps-ip

# Navegar al directorio y descomprimir
cd /root
tar -xzf saas-b2c-deploy.tar.gz
cd saas-servicios

# Exportar contraseña de MySQL (reemplaza con tu contraseña real)
export DB_PASS="tu_contraseña_mysql_aqui"

# Ejecutar script de despliegue
sudo bash deploy-b2c.sh
```

## ⚙️ Paso 3: Configuración manual (si el script falla)

### 3.1 Base de datos

```bash
# Aplicar schema B2C
mysql -u servicios_user -p gestion_servicios < api/sql/schema-b2c.sql

# Aplicar migración de productos
mysql -u servicios_user -p gestion_servicios < sql/migrate_productos_b2c.sql

# Verificar tablas B2C
mysql -u servicios_user -p gestion_servicios -e "SHOW TABLES LIKE '%b2c%';"
```

### 3.2 Backend

```bash
# Copiar server.js actualizado
cp api/server.js /var/www/saas-servicios/api/server.js

# Reiniciar servicio PM2
pm2 restart saas-servicios
# o si no existe:
pm2 start /var/www/saas-servicios/api/server.js --name saas-b2c
pm2 save
```

### 3.3 Frontend B2C

```bash
# Crear directorio
mkdir -p /var/www/saas-servicios/frontend-b2c

# Copiar archivos
cp -r frontend-b2c/* /var/www/saas-servicios/frontend-b2c/

# Instalar y compilar
cd /var/www/saas-servicios/frontend-b2c
npm install --production
npm run build
```

### 3.4 Nginx

```bash
# Copiar configuración
cp config/nginx.conf /etc/nginx/sites-available/saas-b2c

# Habilitar sitio
ln -sf /etc/nginx/sites-available/saas-b2c /etc/nginx/sites-enabled/saas-b2c

# Probar configuración
nginx -t

# Recargar nginx
systemctl reload nginx
```

## 🔍 Paso 4: Verificar despliegue

```bash
# Verificar PM2
pm2 status
pm2 logs saas-b2c --lines 50

# Verificar Nginx
systemctl status nginx

# Verificar puerto
netstat -tlnp | grep :3002

# Probar API localmente
curl http://localhost:3002/api/b2c/productos?negocio_id=1
```

## 🌐 Paso 5: Probar en producción

1. **Frontend B2C:** http://tu-dominio.com/
2. **Admin B2B:** http://tu-dominio.com/admin
3. **API:** http://tu-dominio.com/api/b2c/productos?negocio_id=1

## 🔧 Solución de problemas

### Error: "Cannot connect to database"
```bash
# Verificar credenciales en .env
cat /var/www/saas-servicios/api/.env

# Verificar que MySQL esté corriendo
systemctl status mysql

# Probar conexión manual
mysql -u servicios_user -p gestion_servicios
```

### Error: "Port 3002 already in use"
```bash
# Ver qué está usando el puerto
lsof -i :3002

# Matar proceso si es necesario
kill -9 <PID>

# Reiniciar servicio
pm2 restart saas-b2c
```

### Error: "404 Not Found" en frontend
```bash
# Verificar que el build existe
ls -la /var/www/saas-servicios/frontend-b2c/dist/

# Verificar permisos
chown -R www-data:www-data /var/www/saas-servicios/frontend-b2c/dist/

# Verificar nginx config
cat /etc/nginx/sites-enabled/saas-b2c
```

### Error: "502 Bad Gateway"
```bash
# Verificar que el backend esté corriendo
pm2 status

# Verificar logs del backend
pm2 logs saas-b2c --lines 100

# Verificar puerto del backend
curl http://localhost:3002/api/login
```

## 📊 Monitoreo

```bash
# Ver logs en tiempo real
pm2 logs saas-b2c

# Ver uso de recursos
pm2 monit

# Ver logs de nginx
tail -f /var/log/nginx/access.log
tail -f /var/log/nginx/error.log
```

## 🎯 Checklist de Despliegue

- [ ] Archivos transferidos al VPS
- [ ] Schema B2C aplicado en MySQL
- [ ] Migración de productos aplicada
- [ ] Backend actualizado y reiniciado
- [ ] Frontend B2C compilado
- [ ] Nginx configurado y recargado
- [ ] PM2 reiniciado y guardado
- [ ] API respondiendo correctamente
- [ ] Frontend B2C accesible
- [ ] Pedidos de prueba funcionando

## 📞 Soporte

Si hay problemas, revisar:
1. Logs de PM2: `pm2 logs saas-b2c`
2. Logs de Nginx: `/var/log/nginx/error.log`
3. Logs de aplicación: `/var/www/saas-servicios/api/logs/`
