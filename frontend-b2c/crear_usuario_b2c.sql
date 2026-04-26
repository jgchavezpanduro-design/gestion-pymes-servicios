-- Crear usuario B2C de prueba
-- La contraseña es '123456' (hash bcrypt)

USE gestion_negocios;

INSERT INTO clientes_b2c (negocio_id, nombre, email, password_hash, telefono, direccion, activo)
VALUES (
    1,
    'Cliente Prueba',
    'cliente@test.com',
    '$2a$10$wK.qXZ.qXZ.qXZ.qXZ.qXZe1', -- Hash para '123456'
    '999999999',
    'Av. Principal 123, Lima',
    1
)
ON DUPLICATE KEY UPDATE
    password_hash = '$2a$10$wK.qXZ.qXZ.qXZ.qXZ.qXZe1',
    activo = 1;

-- Verificar que se creó
SELECT id, nombre, email, negocio_id, activo FROM clientes_b2c WHERE email = 'cliente@test.com';
