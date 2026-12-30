(function () {
  const { SUPABASE_URL: url, SUPABASE_ANON_KEY: key } = window.CONFIG;
  const $ = s => document.querySelector(s);
  const el = (t, x, c) => { const n = document.createElement(t); if (x != null) n.textContent = x; if (c) n.className = c; return n; };
  let token = ''; // solo en memoria: al cerrar la pestaña se cierra la sesión
  const call = (path, opt = {}) => fetch(url + path, { ...opt, headers: { apikey: key, 'Content-Type': 'application/json', ...(token && { Authorization: 'Bearer ' + token }) } });
  async function cargar() {
    const r = await call('/rest/v1/pedidos?select=*&order=creado.desc&limit=100');
    if (!r.ok) return void ($('#msg').textContent = 'No se pudo cargar. Vuelve a entrar.');
    const filas = await r.json();
    $('#msg').textContent = filas.length ? '' : 'No hay pedidos (o tu usuario no es administrador).';
    $('#pedidos').replaceChildren(...filas.map(p => {
      const c = el('article', null, 'card');
      const s = el('select');
      ['nuevo', 'confirmado', 'entregado', 'cancelado'].forEach(e => s.append(new Option(e, e, false, e === p.estado)));
      s.onchange = () => call('/rest/v1/pedidos?id=eq.' + Number(p.id), { method: 'PATCH', body: JSON.stringify({ estado: s.value }) })
        .then(r => { $('#msg').textContent = r.ok ? 'Guardado.' : 'No se pudo guardar.'; });
      c.append(el('h3', p.nombre), el('p', `${p.telefono} · ${p.tipo} · ${p.fecha}`), el('p', p.mensaje), s);
      return c;
    }));
  }
  $('#login').onsubmit = async e => {
    e.preventDefault();
    if (!url || !key) return void ($('#msg').textContent = 'Falta configurar config.js');
    const r = await call('/auth/v1/token?grant_type=password', { method: 'POST', body: JSON.stringify(Object.fromEntries(new FormData(e.target))) });
    if (!r.ok) return void ($('#msg').textContent = 'Correo o contraseña incorrectos.');
    token = (await r.json()).access_token; e.target.reset(); e.target.hidden = true; cargar();
  };
})();
