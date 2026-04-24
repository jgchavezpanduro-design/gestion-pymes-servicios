const common = {
  renderSidebar(activeModule) {
    const user = auth.user();
    if (!user) return '';
    const nav = [
      { key: 'agenda',       label: 'Agenda',          href: '/agenda.html' },
      { key: 'clientes',     label: 'Clientes',        href: '/clientes.html' },
      { key: 'servicios',    label: 'Servicios',       href: '/servicios.html' },
      { key: 'manicuristas', label: 'Manicuristas',    href: '/manicuristas.html' },
      { key: 'touch-up',     label: 'Reglas Touch Up', href: '/touch-up.html' },
    ];
    return `
      <div class="sidebar-brand">
        <h1>Mystic Nails</h1>
        <div class="subtitle">Playa del Carmen</div>
      </div>
      <ul class="sidebar-nav">
        ${nav.map(n => '<li><a href="' + n.href + '" class="' + (activeModule === n.key ? 'active' : '') + '">' + n.label + '</a></li>').join('')}
      </ul>
      <div class="sidebar-footer">
        <div class="user-name">${user.nombre}</div>
        <div style="opacity:0.7;font-size:11px;margin-bottom:6px;">${user.rol}</div>
        <a href="#" onclick="event.preventDefault();auth.logout();">Cerrar sesion</a>
      </div>
    `;
  },
  layout(activeModule, mainHTML) {
    return '<div class="layout"><aside class="sidebar">' + this.renderSidebar(activeModule) + '</aside><main class="main">' + mainHTML + '</main></div>';
  },
  money(n) { return '$' + Number(n || 0).toLocaleString('es-MX', { minimumFractionDigits: 0, maximumFractionDigits: 2 }); },
  fechaISO(d = new Date()) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + dd;
  },
  hora(h) { return (h || '').substring(0,5); },
  horaAMin(h) { const [hh, mm] = h.split(':').map(Number); return hh * 60 + mm; },
  minAHora(min) {
    const hh = String(Math.floor(min / 60)).padStart(2, '0');
    const mm = String(min % 60).padStart(2, '0');
    return hh + ':' + mm;
  },
  nombreDia(n) { return ['Domingo','Lunes','Martes','Miercoles','Jueves','Viernes','Sabado'][n] || ''; },
  nombreDiaCorto(n) { return ['Dom','Lun','Mar','Mie','Jue','Vie','Sab'][n] || ''; },
  modal(titulo, contenidoHTML, onAccept, labelAccept = 'Guardar') {
    const bd = document.createElement('div');
    bd.className = 'modal-backdrop';
    bd.innerHTML = '<div class="modal"><div class="modal-title">' + titulo + '</div><div class="modal-content">' + contenidoHTML + '</div><div class="modal-actions"><button class="btn btn-secondary" id="mb-cancel">Cancelar</button><button class="btn btn-primary" id="mb-accept">' + labelAccept + '</button></div></div>';
    document.body.appendChild(bd);
    bd.querySelector('#mb-cancel').onclick = () => bd.remove();
    bd.querySelector('#mb-accept').onclick = async () => {
      try {
        const ok = await onAccept(bd);
        if (ok !== false) bd.remove();
      } catch (e) { alert('Error: ' + e.message); }
    };
    bd.onclick = (e) => { if (e.target === bd) bd.remove(); };
    return bd;
  },
  toast(msg, type='success') {
    const t = document.createElement('div');
    t.style.cssText = 'position:fixed;bottom:24px;right:24px;padding:12px 20px;border-radius:8px;color:white;z-index:2000;box-shadow:0 4px 12px rgba(0,0,0,0.2);font-size:14px;';
    t.style.background = type === 'error' ? '#D96B7E' : '#6FBF8A';
    t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 3000);
  }
};
