# 🚀 DESPLIEGUE B2C EN VPS - PAQUETE COMPLETO

## 📦 Contenido del ZIP

Este ZIP contiene todo lo necesario para desplegar el módulo B2C en tu VPS:

```
saas-b2c-completo.zip
├── api/
│   ├── server.js              # Backend actualizado con endpoints B2C
│   └── sql/
│       └── schema-b2c.sql     # Tablas B2C para MySQL
├── sql/
│   └── migrate_productos_b2c.sql  # Campos B2C para productos
├── frontend-b2c/              # Frontend B2C completo
│   ├── src/                   # Código fuente React
│   ├── public/                # Assets estáticos
│   ├── package.json           # Dependencias
│   └── .env                   # Configuración producción
├── config/
│   └── nginx.conf             # Configuración Nginx actualizada
├── PASOS_RAPIDOS_VPS.md       # Guía rápida
├── INSTRUCCIONES_DESPLIEGUE_VPS.md  # Instrucciones detalladas
└── CLAUDE.md                  # Documentación del proyecto
```

## 🎯 Despliegue en 3 Pasos

### Paso 1: Transferir el ZIP al VPS

**Opción A: Desde tu máquina local**
```bash
scp saas-b2c-completo.zip root@187.77.27.204:/root/
```

**Opción B: Transferencia manual**
- Sube el ZIP a tu VPS usando SFTP, FileZilla, o tu método preferido
- Colócalo en `/root/saas-b2c-completo.zip`

### Paso 2: Conectar al VPS y descomprimir

```bash
# Conectar al VPS
ssh root@187.77.27.204

# Navegar y descomprimir
cd /root
unzip saas-b2c-completo.zip -d saas-servicios
cd saas-servicios

# Verificar archivos
ls -la
```

### Paso 3: Ejecutar despliegue

```bash
# 1. Aplicar migraciones de base de datos
mysql -u servicios_user -p289dc9be4ee32f9c7edd40ab23a1ec96 gestion_servicios < api/sql/schema-b2c.sql
mysql -u servicios_user -p289dc9be4ee32f9c7edd40ab23a1ec96 gestion_servicios < sql/migrate_productos_b2c.sql

# 2. Actualizar backend
cp /var/www/saas/api/server.js /root/server.js.backup.$(date +%Y%m%d_%H%M%S)
cp api/server.js /var/www/saas/api/server.js

# 3. Instalar frontend B2C
mkdir -p /var/www/saas-servicios/frontend-b2c
rm -rf /var/www/saas-servicios/frontend-b2c/*
cp -r frontend-b2c/* /var/www/saas-servicios/frontend-b2c/
cd /var/www/saas-servicios/frontend-b2c
npm install --production
npm run build

# 4. Actualizar Nginx
cp /etc/nginx/sites-available/saas-servicios /root/nginx.conf.backup.$(date +%Y%m%d_%H%M%S)
cp config/nginx.conf /etc/nginx/sites-available/saas-servicios
nginx -t
systemctl reload nginx

# 5. Reiniciar servicios
pm2 restart gestion-saas
pm2 save
```

## ✅ Verificar Despliegue

```bash
# Verificar PM2
pm2 status

# Verificar API
curl http://localhost/api/b2c/productos?negocio_id=1

# Verificar frontend
curl -I http://localhost/

# Ver logs
pm2 logs gestion-saas --lines 50
```

## 🌐 URLs de Acceso

- **Frontend B2C**: http://187.77.27.204/
- **Admin B2B**: http://187.77.27.204/admin
- **API**: http://187.77.27.204/api/b2c/productos?negocio_id=1

## 🔧 Troubleshooting

### Error: "unzip: command not found"
```bash
apt-get install unzip
```

### Error: "npm: command not found"
```bash
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
apt-get install -y nodejs
```

### Error: "Cannot connect to database"
```bash
# Verificar credenciales
cat /var/www/saas/api/.env

# Verificar MySQL
systemctl status mysql
```

### Error: "502 Bad Gateway"
```bash
# Verificar backend
pm2 status
pm2 logs gestion-saas --lines 100

# Verificar puerto
curl http://localhost:3000/api/login
```

### Error: "404 Not Found" en frontend
```bash
# Verificar build
ls -la /var/www/saas-servicios/frontend-b2c/dist/

# Verificar permisos
chown -R www-data:www-data /var/www/saas-servicios/frontend-b2c/dist/
```

## 🔄 Rollback (Si algo sale mal)

```bash
# Restaurar server.js anterior
cp /root/server.js.backup.* /var/www/saas/api/server.js

# Restaurar nginx anterior
cp /root/nginx.conf.backup.* /etc/nginx/sites-available/saas-servicios

# Reiniciar servicios
pm2 restart gestion-saas
systemctl reload nginx
```

## 📊 Checklist de Despliegue

- [ ] ZIP transferido al VPS
- [ ] Archivos descomprimidos en `/root/saas-servicios`
- [ ] Schema B2C aplicado en MySQL
- [ ] Migración de productos aplicada
- [ ] Backend actualizado (server.js)
- [ ] Frontend B2C instalado y compilado
- [ ] Nginx actualizado y recargado
- [ ] PM2 reiniciado
- [ ] API respondiendo correctamente
- [ ] Frontend accesible desde navegador
- [ ] Pedido de prueba funcionando

## 📞 Ayuda

Si tienes problemas:
1. Revisa los logs: `pm2 logs gestion-saas`
2. Revisa nginx: `tail -f /var/log/nginx/error.log`
3. Consulta instrucciones detalladas en `INSTRUCCIONES_DESPLIEGUE_VPS.md`
4. Revisa documentación del proyecto en `CLAUDE.md`

## 🎉 ¡Listo!

Una vez completado el despliegue, tu sistema tendrá:
- ✅ Frontend B2C para clientes finales
- ✅ API endpoints para carrito, pedidos, usuarios
- ✅ Integración con sistema existente
- ✅ Multi-negocio completo
- ✅ Actualización de stock en tiempo real

---

**Versión:** 1.0.0
**Fecha:** Abril 2026
**Archivos:** 45 archivos en el ZIP
**Tamaño:** ~25 MB comprimido
