# App B2C para Fruterías

Aplicación web B2C para fruterías construida con React + Vite + Tailwind CSS. Permite a los clientes finales navegar catálogos de productos, agregar al carrito, y realizar pedidos.

## 🚀 Tecnologías

- **Frontend:** React 18, Vite
- **Routing:** React Router v6
- **State Management:** Zustand
- **HTTP Client:** Axios
- **Styling:** Tailwind CSS v4
- **Backend:** Express.js (existente)
- **Database:** MySQL (existente)

## 📋 Requisitos Previos

1. Node.js 18+ instalado
2. MySQL 8.0+ con el schema del SaaS
3. Backend Express.js corriendo en el puerto 3000

## 🔧 Instalación y Desarrollo

### 1. Instalar dependencias

```bash
cd frontend-b2c
npm install
```

### 2. Configurar variables de entorno

Crear `.env`:

```env
VITE_API_URL=http://localhost:3000/api
```

### 3. Ejecutar en desarrollo

```bash
npm run dev
```

La app estará disponible en `http://localhost:5173`

### 4. Build para producción

```bash
npm run build
```

Esto genera la carpeta `dist/` con los archivos estáticos.

## 🗄️ Configuración de Base de Datos

Ejecutar el script de migración para crear las tablas B2C:

```bash
mysql -u root -p gestion_negocios < api/sql/schema-b2c.sql
```

Esto crea:
- `clientes_b2c` - Clientes finales
- `carritos_compras` - Carritos de compra
- `carrito_items` - Items del carrito
- Extensiones en `pedidos` y `pedido_items` para soporte B2C

## 🚀 Despliegue en Producción

### 1. Build de la aplicación

```bash
cd frontend-b2c
npm install
npm run build
```

### 2. Configurar Nginx

El archivo `config/nginx.conf` ya está configurado para:

- Servir la app B2C en `/` (raíz)
- Proxy `/api` al backend Express (puerto 3000)
- Servir el admin B2B en `/admin` (si existe)

Copiar el config:

```bash
sudo cp config/nginx.conf /etc/nginx/sites-available/saas-servicios
sudo ln -s /etc/nginx/sites-available/saas-servicios /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

### 3. Asegurar que el backend esté corriendo

```bash
cd api
npm start
```

O con PM2:

```bash
pm2 start api/server.js --name saas-api
pm2 save
pm2 startup
```

## 📱 Uso de la Aplicación

### Para Clientes B2C

1. **Acceder:** Ir a `http://tu-dominio.com?negocio_id=1`
2. **Registrarse:** Crear cuenta con email y contraseña
3. **Navegar:** Explorar catálogo de productos de la frutería
4. **Agregar al carrito:** Seleccionar productos y cantidades
5. **Checkout:** Completar dirección y confirmar pedido
6. **Ver pedidos:** Revisar historial de pedidos en "Mis Pedidos"

### Para Administradores

1. **Gestionar productos:** Usar el panel B2B en `/admin`
2. **Ver pedidos B2C:** Los pedidos B2C aparecen en el panel admin
3. **Actualizar stock:** El stock se reduce automáticamente al confirmar pedidos

## 🛣️ Estructura del Proyecto

```
frontend-b2c/
├── src/
│   ├── components/     # Componentes reutilizables (pendiente)
│   ├── context/        # Context API (AuthContext)
│   ├── hooks/          # Custom hooks (useCart)
│   ├── pages/          # Páginas principales
│   │   ├── Home.jsx        # Catálogo de productos
│   │   ├── Login.jsx       # Inicio de sesión
│   │   ├── Register.jsx    # Registro
│   │   ├── Cart.jsx        # Carrito de compras
│   │   ├── Checkout.jsx    # Proceso de pago
│   │   └── Orders.jsx      # Historial de pedidos
│   ├── services/       # API client (Axios)
│   ├── App.jsx         # Routing principal
│   ├── main.jsx        # Entry point
│   └── index.css       # Tailwind CSS
├── .env                # Variables de entorno
├── vite.config.js      # Configuración de Vite
├── tailwind.config.js  # Configuración de Tailwind
└── package.json        # Dependencias
```

## 🔌 API Endpoints (Backend)

### Auth B2C
- `POST /api/b2c/register` - Registro de cliente
- `POST /api/b2c/login` - Inicio de sesión

### Productos
- `GET /api/b2c/productos?negocio_id=1&buscar=manzana` - Listar productos

### Carrito
- `GET /api/b2c/carrito` - Obtener carrito
- `POST /api/b2c/carrito/items` - Agregar item
- `PUT /api/b2c/carrito/items/:id` - Actualizar cantidad
- `DELETE /api/b2c/carrito/items/:id` - Eliminar item

### Pedidos
- `POST /api/b2c/checkout` - Crear pedido desde carrito
- `GET /api/b2c/pedidos` - Listar pedidos del cliente
- `GET /api/b2c/pedidos/:id` - Detalle de pedido

## 🎨 Personalización

### Colores y Estilos

Los colores principales están definidos en Tailwind:

- Verde primario: `bg-green-600`
- Hover: `hover:bg-green-700`
- Gris: `bg-gray-50`, `bg-gray-200`

Puedes personalizar estos colores en `tailwind.config.js`.

### Logo y Branding

Reemplazar el texto "Frutería Online" en `src/pages/Home.jsx`:

```jsx
<h1 className="text-2xl font-bold text-green-600">Tu Marca Aquí</h1>
```

## 🔒 Seguridad

- **JWT Tokens:** 7 días de expiración
- **Password Hashing:** bcrypt con 10 rounds
- **Multi-tenancy:** Todos los datos están aislados por `negocio_id`
- **SQL Injection Protection:** Queries parameterizadas

## 🐛 Troubleshooting

### Error: "Token inválido"

- Borrar localStorage y volver a iniciar sesión
- Verificar que el backend esté corriendo

### Error: "Negocio no encontrado"

- Verificar que el `negocio_id` sea correcto
- Asegurarse que el negocio existe en la tabla `negocios`

### Error: "Stock insuficiente"

- El producto no tiene suficiente stock disponible
- Actualizar el stock desde el panel admin

### Build falla con errores de Tailwind

```bash
npm install -D @tailwindcss/postcss
```

## 📈 Próximos Pasos (Post-MVP)

1. **Pasarela de pagos:** Integrar Culqi o Stripe
2. **Notificaciones:** Email/WhatsApp al confirmar pedido
3. **Calificaciones:** Reviews de productos
4. **Favoritos:** Lista de productos favoritos
5. **Chat en vivo:** Soporte en tiempo real
6. **PWA:** Progressive Web App para móviles
7. **Dark mode:** Tema oscuro

## 📞 Soporte

Para issues o preguntas, revisar la documentación del SaaS principal en `CLAUDE.md`.

---

**Versión:** 1.0.0
**Última actualización:** Abril 2026
