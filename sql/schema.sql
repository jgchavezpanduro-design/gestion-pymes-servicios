CREATE DATABASE IF NOT EXISTS gestion_servicios CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE gestion_servicios;

CREATE TABLE IF NOT EXISTS negocios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  tipo ENUM('fruteria','restaurante','abarrotes','proveedor','otro') DEFAULT 'otro',
  telefono VARCHAR(20),
  direccion VARCHAR(200),
  activo TINYINT DEFAULT 1,
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  rol ENUM('admin','cliente') DEFAULT 'cliente',
  negocio_id INT,
  activo TINYINT DEFAULT 1,
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (negocio_id) REFERENCES negocios(id)
);

CREATE TABLE IF NOT EXISTS productos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  negocio_id INT NOT NULL,
  nombre VARCHAR(100) NOT NULL,
  unidad VARCHAR(20) DEFAULT 'kg',
  costo_compra DECIMAL(10,2) DEFAULT 0,
  precio_venta DECIMAL(10,2) DEFAULT 0,
  merma_pct DECIMAL(5,2) DEFAULT 0,
  descripcion TEXT,
  imagen VARCHAR(255),
  stock_actual DECIMAL(10,3) DEFAULT 100,
  categoria_fruta TINYINT DEFAULT 0,
  categoria_verdura TINYINT DEFAULT 0,
  activo TINYINT DEFAULT 1,
  FOREIGN KEY (negocio_id) REFERENCES negocios(id)
);

CREATE TABLE IF NOT EXISTS pedidos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  negocio_id INT NOT NULL,
  cliente_nombre VARCHAR(100),
  fecha DATE NOT NULL,
  hora_entrega TIME,
  estado ENUM('nuevo','preparando','listo','entregado','cancelado') DEFAULT 'nuevo',
  pago ENUM('contado','credito','transferencia') DEFAULT 'contado',
  total DECIMAL(10,2) DEFAULT 0,
  notas TEXT,
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (negocio_id) REFERENCES negocios(id)
);

CREATE TABLE IF NOT EXISTS pedido_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  pedido_id INT NOT NULL,
  producto_nombre VARCHAR(100),
  cantidad DECIMAL(10,3),
  unidad VARCHAR(20),
  precio_unitario DECIMAL(10,2),
  subtotal DECIMAL(10,2),
  FOREIGN KEY (pedido_id) REFERENCES pedidos(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS cuentas (
  id INT AUTO_INCREMENT PRIMARY KEY,
  negocio_id INT NOT NULL,
  tipo ENUM('cobrar','pagar') NOT NULL,
  contraparte VARCHAR(100) NOT NULL,
  concepto VARCHAR(200) NOT NULL,
  monto DECIMAL(10,2) NOT NULL,
  fecha_vence DATE,
  estado ENUM('pendiente','parcial','pagado','vencido') DEFAULT 'pendiente',
  fecha_pago DATE,
  notas TEXT,
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (negocio_id) REFERENCES negocios(id)
);

CREATE TABLE IF NOT EXISTS gastos_fijos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  negocio_id INT NOT NULL,
  concepto VARCHAR(150) NOT NULL,
  monto DECIMAL(10,2) NOT NULL,
  variable TINYINT DEFAULT 0,
  notas TEXT,
  FOREIGN KEY (negocio_id) REFERENCES negocios(id)
);

CREATE TABLE IF NOT EXISTS repartidores (
  id INT AUTO_INCREMENT PRIMARY KEY,
  negocio_id INT NOT NULL,
  nombre VARCHAR(100) NOT NULL,
  telefono VARCHAR(20) DEFAULT '',
  activo TINYINT DEFAULT 1,
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (negocio_id) REFERENCES negocios(id)
);

ALTER TABLE pedidos ADD COLUMN repartidor VARCHAR(100) DEFAULT NULL;

CREATE TABLE IF NOT EXISTS movimientos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  negocio_id INT NOT NULL,
  tipo ENUM('ingreso','egreso') NOT NULL,
  concepto VARCHAR(200),
  monto DECIMAL(10,2) NOT NULL,
  fecha DATE NOT NULL,
  referencia_tipo VARCHAR(50),
  referencia_id INT,
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (negocio_id) REFERENCES negocios(id)
);

-- Demo data
INSERT INTO negocios (nombre, tipo, telefono) VALUES
('Frutería La Esperanza', 'fruteria', '9841234567'),
('Restaurante El Rincón', 'restaurante', '9849876543');

INSERT INTO usuarios (nombre, email, password_hash, rol, negocio_id) VALUES
('Administrador', 'admin@gestion.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2uheWG/igi.', 'admin', NULL),
('Frutería Demo', 'fruteria@demo.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2uheWG/igi.', 'cliente', 1);

INSERT INTO productos (negocio_id, nombre, unidad, costo_compra, precio_venta, merma_pct, stock_actual, categoria_fruta, categoria_verdura) VALUES
(1,'Papa','kg',18,28,5,100,0,1),(1,'Fresa','kg',32,52,20,100,1,0),(1,'Jitomate','kg',22,35,10,100,0,1),
(1,'Limón','kg',15,25,8,100,1,0),(1,'Aguavate','kg',45,70,12,100,1,0),(1,'Cilantro','manojo',8,15,15,100,0,1),
(1,'Mango','kg',25,40,18,100,1,0),(1,'Zanahoria','kg',14,22,6,100,0,1),
(2,'Aguacate','kg',45,0,12,100,1,0),(2,'Limón','kg',15,0,8,100,1,0),(2,'Jitomate','kg',22,0,10,100,0,1);

INSERT INTO gastos_fijos (negocio_id, concepto, monto, variable) VALUES
(1,'Renta local',4500,0),(1,'Electricidad CFE',950,1),(1,'Agua',180,0),
(1,'Gas LP',680,1),(1,'Bolsas y empaques',350,1),(1,'Gasolina reparto',800,1),
(1,'Empleado — sueldo',5000,0),(1,'IMSS estimado',800,1),
(2,'Renta local',6000,0),(2,'Electricidad CFE',1800,1),(2,'Gas cocina',1200,1),
(2,'Nómina cocina',12000,0),(2,'Nómina servicio',8000,0);
