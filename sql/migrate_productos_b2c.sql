-- Migración para agregar campos B2C a tabla productos
-- Ejecutar: mysql -u servicios_user -p gestion_servicios < sql/migrate_productos_b2c.sql

ALTER TABLE productos
ADD COLUMN descripcion TEXT,
ADD COLUMN imagen VARCHAR(255),
ADD COLUMN stock_actual DECIMAL(10,3) DEFAULT 100,
ADD COLUMN categoria_fruta TINYINT DEFAULT 0,
ADD COLUMN categoria_verdura TINYINT DEFAULT 0;

-- Actualizar productos existentes con valores por defecto
UPDATE productos SET
  stock_actual = 100,
  categoria_fruta = IF(nombre IN ('Fresa', 'Limón', 'Mango', 'Aguacate'), 1, 0),
  categoria_verdura = IF(nombre IN ('Papa', 'Jitomate', 'Cilantro', 'Zanahoria'), 1, 0);
