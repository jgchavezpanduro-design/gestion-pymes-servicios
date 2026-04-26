-- =====================================================
-- Schema B2C para Fruterías
-- =====================================================
-- Este script agrega tablas necesarias para la app B2C
-- de fruterías al schema existente del SaaS
-- =====================================================

-- 1. Tabla de clientes B2C (separados de usuarios admin)
-- Esta tabla almacena a los clientes finales que compran
-- a través de la app B2C
CREATE TABLE IF NOT EXISTS clientes_b2c (
  id INT AUTO_INCREMENT PRIMARY KEY,
  negocio_id INT NOT NULL,
  nombre VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE,
  telefono VARCHAR(20),
  direccion TEXT,
  password_hash VARCHAR(255),
  activo TINYINT DEFAULT 1,
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  actualizado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (negocio_id) REFERENCES negocios(id) ON DELETE CASCADE,
  INDEX idx_negocio_email (negocio_id, email),
  INDEX idx_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Tabla de carritos de compra (sesiones activas)
-- Permite mantener carritos para usuarios logueados y no logueados
CREATE TABLE IF NOT EXISTS carritos_compras (
  id INT AUTO_INCREMENT PRIMARY KEY,
  negocio_id INT NOT NULL,
  cliente_id INT,
  sesion_id VARCHAR(100),  -- Para usuarios no logueados (sesión anónima)
  activo TINYINT DEFAULT 1,  -- 1 = carrito activo, 0 = carrito convertido en pedido
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  actualizado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (negocio_id) REFERENCES negocios(id) ON DELETE CASCADE,
  FOREIGN KEY (cliente_id) REFERENCES clientes_b2c(id) ON DELETE SET NULL,
  INDEX idx_sesion_activo (sesion_id, activo),
  INDEX idx_cliente_activo (cliente_id, activo)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Tabla de items del carrito
-- Almacena los productos que están en el carrito
CREATE TABLE IF NOT EXISTS carrito_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  carrito_id INT NOT NULL,
  producto_id INT NOT NULL,
  cantidad DECIMAL(10,3) NOT NULL COMMENT 'Cantidad en kg o piezas (ej: 1.500 kg o 2 piezas)',
  precio_unitario DECIMAL(10,2) NOT NULL COMMENT 'Precio al momento de agregar al carrito',
  subtotal DECIMAL(10,2) GENERATED ALWAYS AS (cantidad * precio_unitario) STORED,
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  actualizado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (carrito_id) REFERENCES carritos_compras(id) ON DELETE CASCADE,
  FOREIGN KEY (producto_id) REFERENCES productos(id) ON DELETE CASCADE,
  INDEX idx_carrito (carrito_id),
  INDEX idx_producto (producto_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Modificaciones a tablas existentes para soportar B2C

-- Agregar tipo de pedido B2C a la tabla pedidos
ALTER TABLE pedidos
ADD COLUMN tipo_pedido ENUM('b2b', 'b2c') DEFAULT 'b2b' COMMENT 'b2b = pedido interno del negocio, b2c = pedido de cliente final';

-- Agregar referencia a cliente B2C en pedidos
ALTER TABLE pedidos
ADD COLUMN cliente_b2c_id INT NULL COMMENT 'Referencia al cliente B2C (solo para pedidos tipo b2c)',
ADD INDEX idx_tipo_pedido (tipo_pedido),
ADD INDEX idx_cliente_b2c (cliente_b2c_id);

-- Agregar foreign key a cliente_b2c si no existe
ALTER TABLE pedidos
ADD CONSTRAINT fk_pedidos_cliente_b2c
FOREIGN KEY (cliente_b2c_id) REFERENCES clientes_b2c(id) ON DELETE SET NULL;

-- Soporte para múltiples tipos de unidad en pedido_items
-- Esto permite vender por kg, pieza, manojo, caja, etc.
ALTER TABLE pedido_items
ADD COLUMN tipo_unidad ENUM('kg', 'pieza', 'manojo', 'caja', 'bulto') DEFAULT 'kg' COMMENT 'Tipo de unidad del producto';

-- 5. Vista para consultas convenientes de carritos activos
CREATE OR REPLACE VIEW vw_carritos_activos AS
SELECT
  c.id AS carrito_id,
  c.negocio_id,
  c.cliente_id,
  cl.nombre AS cliente_nombre,
  cl.email AS cliente_email,
  c.sesion_id,
  COUNT(ci.id) AS total_items,
  COALESCE(SUM(ci.subtotal), 0) AS total_carrito,
  c.actualizado_en
FROM carritos_compras c
LEFT JOIN clientes_b2c cl ON c.cliente_id = cl.id
LEFT JOIN carrito_items ci ON c.id = ci.carrito_id
WHERE c.activo = 1
GROUP BY c.id;

-- 6. Índices adicionales para performance
CREATE INDEX idx_pedidos_tipo_cliente ON pedidos(tipo_pedido, cliente_b2c_id);
CREATE INDEX idx_pedidos_negocio_tipo ON pedidos(negocio_id, tipo_pedido);

-- =====================================================
-- Notas importantes:
-- =====================================================
-- 1. Las tablas clientes_b2c y carritos mantienen el multi-tenancy
--    mediante negocio_id, como todas las tablas del sistema
-- 2. Los carritos pueden ser anónimos (solo sesion_id) o de
--    clientes registrados (cliente_id)
-- 3. Al convertir un carrito en pedido, se marca activo=0
-- 4. Los precios en carrito_items se fijan al momento de agregar
--    para no fluctuar con cambios de precios futuros
-- =====================================================
