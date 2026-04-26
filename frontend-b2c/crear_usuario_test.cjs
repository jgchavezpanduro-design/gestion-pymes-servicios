// Script para crear usuario B2C de prueba
const axios = require('axios');

async function crearUsuario() {
  try {
    console.log('Intentando conectar a: http://localhost:3001/api/b2c/register');
    const response = await axios.post('http://localhost:3001/api/b2c/register', {
      nombre: 'Cliente Prueba',
      email: 'cliente@test.com',
      password: '123456',
      negocio_id: '1',
      telefono: '999999999',
      direccion: 'Av. Principal 123, Lima'
    });

    console.log('✅ Usuario creado exitosamente:');
    console.log('Email: cliente@test.com');
    console.log('Password: 123456');
    console.log('Negocio ID: 1');
    console.log('\nRespuesta:', response.data);
  } catch (error) {
    console.error('❌ Error al crear usuario:');
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Data:', error.response.data);
    } else if (error.request) {
      console.error('No se recibió respuesta del servidor');
      console.error('Error:', error.message);
    } else {
      console.error('Error:', error.message);
    }
  }
}

crearUsuario();
