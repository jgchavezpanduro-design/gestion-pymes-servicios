async function apiCall(method, path, body) {
  const token = localStorage.getItem('mystic_token');
  const opts = {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { 'Authorization': 'Bearer ' + token } : {})
    }
  };
  if (body) opts.body = JSON.stringify(body);
  const res = await fetch(path, opts);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401) {
      localStorage.removeItem('mystic_token');
      localStorage.removeItem('mystic_user');
      if (!location.pathname.endsWith('/') && !location.pathname.endsWith('index.html')) {
        location.href = '/';
      }
    }
    throw new Error(data.error || 'Error ' + res.status);
  }
  return data;
}

const api = {
  login: (email, password) => apiCall('POST', '/api/login', { email, password }),
  categorias: () => apiCall('GET', '/api/categorias-servicio'),
  servicios: () => apiCall('GET', '/api/servicios'),
  crearServicio: (d) => apiCall('POST', '/api/servicios', d),
  editarServicio: (id, d) => apiCall('PUT', '/api/servicios/' + id, d),
  borrarServicio: (id) => apiCall('DELETE', '/api/servicios/' + id),
  manicuristas: () => apiCall('GET', '/api/manicuristas'),
  crearManicurista: (d) => apiCall('POST', '/api/manicuristas', d),
  editarManicurista: (id, d) => apiCall('PUT', '/api/manicuristas/' + id, d),
  borrarManicurista: (id) => apiCall('DELETE', '/api/manicuristas/' + id),
  horariosManicurista: (id) => apiCall('GET', '/api/horarios-manicurista/' + id),
  actualizarHorarios: (id, horarios) => apiCall('PUT', '/api/horarios-manicurista/' + id, { horarios }),
  citas: (params={}) => {
    const qs = new URLSearchParams(params).toString();
    return apiCall('GET', '/api/citas' + (qs ? '?' + qs : ''));
  },
  citaDetalle: (id) => apiCall('GET', '/api/citas/' + id),
  crearCita: (d) => apiCall('POST', '/api/citas', d),
  editarCita: (id, d) => apiCall('PUT', '/api/citas/' + id, d),
  cancelarCita: (id) => apiCall('DELETE', '/api/citas/' + id),
  pagarDeposito: (id, d) => apiCall('PUT', '/api/citas/' + id + '/deposito', d),
  disponibilidad: (mid, fecha) => apiCall('GET', '/api/disponibilidad?manicurista_id=' + mid + '&fecha=' + fecha),
  touchUpReglas: () => apiCall('GET', '/api/touch-up-reglas'),
  actualizarReglasTouchUp: (reglas) => apiCall('PUT', '/api/touch-up-reglas', { reglas }),
  touchUpCheck: (cliente_id, fecha, servicio_id) => {
    const qs = new URLSearchParams({ cliente_id, fecha, ...(servicio_id ? { servicio_id } : {}) });
    return apiCall('GET', '/api/touch-up-check?' + qs.toString());
  },
  clientes: () => apiCall('GET', '/api/clientes'),
  crearCliente: (d) => apiCall('POST', '/api/clientes', d),
  editarCliente: (id, d) => apiCall('PUT', '/api/clientes/' + id, d),
};
