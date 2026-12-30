(function () {
  const $ = s => document.querySelector(s);
  const el = (tag, text, cls) => { const n = document.createElement(tag); if (text != null) n.textContent = text; if (cls) n.className = cls; return n; };
  const { SUPABASE_URL: url, SUPABASE_ANON_KEY: key } = window.CONFIG;
  const conBD = Boolean(url && key);
  const api = (path, opt = {}) => fetch(url + '/rest/v1/' + path, {
    ...opt, signal: AbortSignal.timeout(8000),
    headers: { apikey: key, ...(key.startsWith('ey') ? { Authorization: 'Bearer ' + key } : {}), 'Content-Type': 'application/json', ...opt.headers }
  });

  // Animaciones al hacer scroll
  document.documentElement.classList.add('js');
  const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && (e.target.classList.add('in'), io.unobserve(e.target))));
  document.querySelectorAll('.reveal').forEach(n => io.observe(n));

  // Menú
  let menu = window.MENU, actual = 'Frappés';
  function pintarMenu() {
    const cats = [...new Set(menu.map(m => m.categoria))];
    if (!cats.includes(actual)) actual = cats[0];
    $('#tabs').replaceChildren(...cats.map(c => {
      const b = el('button', c); b.type = 'button'; b.setAttribute('aria-pressed', c === actual);
      b.onclick = () => { actual = c; pintarMenu(); }; return b;
    }));
    $('#lista').replaceChildren(...menu.filter(m => m.categoria === actual).map(m => {
      const li = el('li'); li.append(el('span', m.nombre), el('i'), el('b', '$' + m.precio)); return li;
    }));
  }
  pintarMenu();
  if (conBD) api('platillos?select=categoria,nombre,precio&disponible=is.true&order=id')
    .then(r => r.ok ? r.json() : Promise.reject()).then(d => { if (d.length) { menu = d; pintarMenu(); } }).catch(() => {});

  // Horario (hora de Ciudad de México). Índice 0 = domingo; null = cerrado
  const H = [[14, 22], [13, 20], [13, 20], null, [13, 20], [13, 22], [13, 22]];
  const DIAS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
  const ahora = () => new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Mexico_City' }));
  const h12 = h => `${h % 12 || 12}:00 ${h < 12 ? 'a.m.' : 'p.m.'}`;
  const t = ahora(), hoy = t.getDay();
  $('#semana').replaceChildren(...[1, 2, 3, 4, 5, 6, 0].map(i => {
    const d = el('div', null, 'day' + (i === hoy ? ' today' : '') + (H[i] ? '' : ' closed'));
    const bar = el('div', null, 'bar');
    if (H[i]) { const s = el('span'); s.style.top = (H[i][0] - 12) * 10 + '%'; s.style.bottom = (22 - H[i][1]) * 10 + '%'; bar.append(s); }
    d.append(el('b', DIAS[i]), bar, el('p', H[i] ? `${h12(H[i][0])} – ${h12(H[i][1])}` : 'Cerrado'));
    return d;
  }));
  const hora = t.getHours() + t.getMinutes() / 60, h = H[hoy];
  $('#estado').textContent = h && hora >= h[0] && hora < h[1] ? `🟢 Abierto ahora · cerramos ${h12(h[1])}`
    : h && hora < h[0] ? `🟡 Hoy abrimos a la ${h12(h[0])}` : '🔴 Cerrado por ahora';

  // Pedidos
  const form = $('#form'), aviso = $('#aviso'), wa = $('#wa');
  const iso = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
  form.fecha.min = iso;
  form.onsubmit = async ev => {
    ev.preventDefault(); wa.hidden = true;
    if (form.web.value) return; // trampa para bots
    const { datos, errores } = window.validar(Object.fromEntries(new FormData(form)), iso);
    if (errores.length) { aviso.textContent = errores.join(' '); return; }
    const texto = `Hola, soy ${datos.nombre}. Quiero: ${form.tipo.selectedOptions[0].text} para el ${datos.fecha}. ${datos.mensaje}`;
    wa.href = 'https://wa.me/527121425747?text=' + encodeURIComponent(texto);
    const boton = form.querySelector('button'); boton.disabled = true; aviso.textContent = 'Enviando…';
    let guardado = false;
    if (conBD) try { guardado = (await api('pedidos', { method: 'POST', body: JSON.stringify(datos), headers: { Prefer: 'return=minimal' } })).ok; } catch {}
    aviso.textContent = guardado ? '¡Pedido registrado! Confírmalo por WhatsApp.' : 'Envíanos tu pedido por WhatsApp con este botón.';
    wa.hidden = false; boton.disabled = false;
  };
})();
