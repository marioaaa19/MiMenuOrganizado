// La URL de tu Apps Script va en config.js, no aquí: este archivo se puede reemplazar sin perder nada.
const API = String(window.MI_URL || '').trim();

// Con ?demo se ve una casa de ejemplo (demo.js), y con ?demo=nutricion, la del plan de Nutrición.
const Q = new URLSearchParams(location.search);
const DEMO = Q.has('demo') || !!window.SOLO_DEMO;
const DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const ALERGIAS = ['Gluten', 'Lactosa', 'Huevo', 'Frutos secos', 'Cacahuete', 'Pescado', 'Marisco', 'Soja', 'Sésamo'];
const SUPERS = ['Mercadona', 'Lidl', 'Carrefour', 'Aldi', 'Dia', 'Consum', 'Alcampo'];
const PESTANAS = [['menu', '🍽️', 'Menú'], ['compra', '🛒', 'Compra'], ['despensa', '🥕', 'Despensa'], ['observaciones', '✏️', 'Observaciones']];
const PESTANAS_NUTRI = [['menu', '🍽️', 'Menú'], ['compra', '🛒', 'Compra'], ['diario', '📒', 'Diario'], ['progreso', '📈', 'Progreso'], ['despensa', '🥕', 'Despensa']];
const ACTIVIDAD = {'Sedentario': 'casi sin ejercicio', 'Actividad ligera': '1 a 3 días por semana', 'Actividad moderada': '3 a 5 días por semana', 'Actividad intensa': '6 o 7 días por semana', 'Actividad muy intensa': 'a diario y trabajo físico'};
const OBJETIVOS = ['Pérdida de grasa', 'Recomposición corporal', 'Mantenimiento', 'Ganancia muscular'];
const CICLO = ['Menstruación', 'Fase folicular', 'Ovulación', 'Fase lútea'];
const MOLESTIAS = ['Hinchazón', 'Gases', 'Acidez', 'Dolor', 'Náuseas'];

// ---------- Utilidades ----------
const app = document.querySelector('#app');
const $ = s => app.querySelector(s), $$ = s => [...app.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const plano = v => String(v).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
const guardado = { // en modo ejemplo no se guarda nada en el móvil
  leer(k) { try { return DEMO ? null : JSON.parse(localStorage.getItem('menu_' + k)); } catch { return null; } },
  poner(k, v) { try { if (!DEMO) localStorage.setItem('menu_' + k, JSON.stringify(v)); } catch { /* sin espacio */ } },
  borrar() { try { ['t', 'datos', 'ticks'].forEach(k => localStorage.removeItem('menu_' + k)); } catch { /* nada */ } }
};
let avisoT;
function toast(texto) {
  const t = document.querySelector('#toast');
  t.textContent = texto; t.className = 'ver';
  clearTimeout(avisoT); avisoT = setTimeout(() => t.className = '', 3500);
}
async function pedir(cuerpo) {
  if (DEMO) return window.responderDemo(cuerpo);
  let r;
  try {
    r = await (await fetch(API, {method: 'POST', body: JSON.stringify({t: S.t, ...cuerpo})})).json();
  } catch { throw new Error('No hay conexión. Prueba otra vez.'); }
  if (r.ok) return r;
  if (r.sesion) salir(r.error);
  throw new Error(r.error);
}
async function conBoton(b, fn) { // evita dobles pulsaciones y enseña el fallo
  const texto = b.innerHTML;
  b.disabled = true; b.textContent = texto.length < 3 ? '…' : 'Un momento…';
  try { await fn(); } catch (e) { toast(e.message); }
  if (b.isConnected) { b.disabled = false; b.innerHTML = texto; }
}
const fechaDe = (lunes, i) => { const d = new Date(lunes + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + i); return d; };
const num = (v, dec = 1) => Number(v).toLocaleString('es-ES', {maximumFractionDigits: dec, useGrouping: 'always'});
const sumaDias = (iso, n) => fechaDe(iso, n).toISOString().slice(0, 10);
const nutri = () => S.d.tipo === 'Nutricion';
const hoyISO = () => new Intl.DateTimeFormat('en-CA', {timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit'}).format(ahora());
const ahora = () => Date.now() + S.desfase;
const diaDe = f => DIAS[(f.getUTCDay() + 6) % 7];
const rango = lunes => { const a = fechaDe(lunes, 0), b = fechaDe(lunes, 6); return `${a.getUTCDate()}${a.getUTCMonth() !== b.getUTCMonth() ? ' de ' + MESES[a.getUTCMonth()] : ''} al ${b.getUTCDate()} de ${MESES[b.getUTCMonth()]}`; };

// ---------- Estado ----------
const S = {t: guardado.leer('t'), d: null, vista: 'menu', semana: 0, dia: 0, ticks: guardado.leer('ticks') || {}, desfase: 0, cargado: 0, persona: '1', hist: null, sub: 'despensa', fecha: null, borr: {}};
let CONFIG = guardado.leer('config') || {nombre: 'Mi Menú Organizado', platos: [], whatsapp: ''};

function recibir(r) {
  S.d = {...S.d, ...r};
  S.desfase = r.ahora - Date.now();
  if (r.config) ponerConfig(r.config);
  if (r.semanas) S.cargado = Date.now();
  guardado.poner('datos', S.d);
}
function ponerConfig(c) { CONFIG = c; guardado.poner('config', c); document.title = c.nombre; }
function irAHoy() {
  S.hist = null;
  const hoy = hoyISO();
  // «lunes» es el primer día de cada menú, que puede ser cualquier día de la semana
  const i = S.d.semanas.reduce((a, s, n) => s.lunes <= hoy ? n : a, -1);
  S.semana = Math.max(0, i);
  S.dia = i < 0 ? 0 : Math.min(6, Math.round((fechaDe(hoy, 0) - fechaDe(S.d.semanas[i].lunes, 0)) / 864e5));
}
function salir(motivo) { S.t = null; S.d = null; S.ticks = {}; S.hist = null; S.borr = {}; S.persona = '1'; guardado.borrar(); entrada(typeof motivo === 'string' ? motivo : ''); }

// ---------- Entrada ----------
function entrada(motivo) {
  app.className = 'entrada';
  app.innerHTML = `<img src="logo.png" alt="" class="logazo"><h1>${esc(CONFIG.nombre)}</h1>
  ${motivo ? `<p class="nota">${esc(motivo)}</p>` : '<p>Tu semana ya está decidida.</p>'}
  <form id="entrar"><label>Usuario<input name="usuario" value="${esc(guardado.leer('usuario') || '')}" required autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false"></label>
  <label>PIN<input name="pin" type="password" inputmode="numeric" required maxlength="6" autocomplete="current-password"></label>
  <button class="boton">Entrar</button></form>
  <button class="boton claro" id="nuevo">Soy nuevo: contar cómo es mi casa</button>
  ${CONFIG.whatsapp ? `<p><a href="https://wa.me/${esc(CONFIG.whatsapp)}" target="_blank" rel="noopener">¿No puedes entrar? Escríbeme</a></p>` : ''}`;
  $('#entrar').onsubmit = e => {
    e.preventDefault();
    const f = e.target;
    conBoton(f.querySelector('button'), async () => {
      const r = await pedir({a: 'entrar', usuario: f.usuario.value, pin: f.pin.value});
      S.t = r.t; guardado.poner('t', r.t); guardado.poner('usuario', f.usuario.value.trim()); navigator.storage?.persist?.(); delete r.t;
      recibir(r); irAHoy(); S.vista = 'menu'; pintar();
    });
  };
  $('#nuevo').onclick = () => asistente(null);
}

// ---------- Marco con las cuatro pestañas ----------
function pintar() {
  app.className = 'dentro';
  app.innerHTML = `<header><img src="logo.png" alt=""><p>Hola, ${esc(S.d.nombre.split(' ')[0])}</p><button id="micasa">🏠 Mi casa</button></header>
  <main id="vista"></main>
  <nav>${(nutri() ? PESTANAS_NUTRI : PESTANAS).map(p => `<button data-v="${p[0]}" ${S.vista === p[0] ? 'aria-current="page"' : ''}><i>${p[1]}</i>${p[2]}</button>`).join('')}</nav>`;
  $$('nav button').forEach(b => b.onclick = () => { S.vista = b.dataset.v; S.hist = null; pintar(); scrollTo(0, 0); });
  $('#micasa').onclick = miCasa;
  ({menu: verMenu, compra: verCompra, despensa: verApuntes, observaciones: verApuntes, diario: verDiario, progreso: verProgreso})[S.vista]();
}
function selectorSemana() {
  if (S.d.semanas.length < 2) return '';
  return `<div class="semanas">${S.d.semanas.map((s, i) => `<button data-s="${i}" aria-pressed="${i === S.semana}">${s.lunes > hoyISO() ? 'La que viene' : 'Esta semana'}</button>`).join('')}</div>`;
}
function activarSemanas() {
  $$('.semanas [data-s]').forEach(b => b.onclick = () => {
    const s = Number(b.dataset.s);
    irAHoy();
    if (s !== S.semana) { S.semana = s; S.dia = 0; }
    pintar();
  });
}
// En el plan de Nutrición puede haber varias personas con la misma dieta
function selectorPersona() {
  const g = nutri() ? S.d.seguimiento.personas : [];
  if (!g.some(p => p.n === S.persona)) S.persona = '1';
  return g.length < 2 ? '' : `<div class="semanas personas">${g.map(p => `<button data-p="${esc(p.n)}" aria-pressed="${p.n === S.persona}">${esc(p.nombre || 'Persona ' + p.n)}</button>`).join('')}</div>`;
}
function activarPersonas(fn) { $$('.personas button').forEach(b => b.onclick = () => { S.persona = b.dataset.p; fn(); }); }
const yo = () => S.d.seguimiento.personas.find(p => p.n === S.persona) || {};
const sinMenu = () => `<div class="vacio"><i>🍳</i><h2>Tu menú está en camino</h2><p>En cuanto lo publique, lo verás aquí.</p></div>`;

// ---------- Menú: el día en grande y la semana en miniatura ----------
function verMenu() {
  const sem = semanaVista(), hay = S.d.historial?.length, abrir = () => { const b = $('#anteriores'); if (b) b.onclick = verHistorial; };
  if (!sem) { $('#vista').innerHTML = sinMenu() + (hay ? '<button class="boton claro" id="anteriores">Ver semanas anteriores</button>' : ''); abrir(); return; }
  const hoy = hoyISO();
  $('#vista').innerHTML = `${S.hist ? '<button class="volver">← Semanas anteriores</button>' : selectorSemana()}${selectorPersona()}${sem.nota ? `<p class="nota"><b>Nota para ti</b>${esc(sem.nota)}</p>` : ''}<section id="grande" aria-live="polite"></section>
  <h2 class="titulillo">Toda la semana <small>${rango(sem.lunes)}</small></h2>
  <div class="tira" tabindex="-1">${sem.dias.map((d, i) => {
    const f = fechaDe(sem.lunes, i), esHoy = f.toISOString().slice(0, 10) === hoy;
    return `<button class="mini" data-d="${i}" aria-label="${diaDe(f)} ${f.getUTCDate()}${esHoy ? ', hoy' : ''}"><b>${esHoy ? 'Hoy' : diaDe(f).slice(0, 3)}</b><span class="num">${f.getUTCDate()}</span>${d.map(c => `<span class="linea"><i>${esc(c.emoji || '🍽️')}</i>${esc(c.plato)}</span>`).join('')}</button>`;
  }).join('')}</div><div id="semacros">${tablaMacros(sem)}</div>${!S.hist && hay ? '<button class="boton claro" id="anteriores">Ver semanas anteriores</button>' : ''}`;
  abrir();
  if (S.hist) $('.volver').onclick = verHistorial;
  activarPersonas(verMenu);
  $$('.mini').forEach(b => b.onclick = () => { S.dia = Number(b.dataset.d); verDia(true); });
  activarSemanas();
  verDia(false);
}
const semanaVista = () => S.hist || S.d.semanas[S.semana];
function verHistorial() {
  S.hist = null;
  $('#vista').innerHTML = `<button class="volver">← Menú</button><h1 class="tit">Semanas anteriores</h1><div class="lista">${S.d.historial.map(l => `<button data-l="${esc(l)}">${rango(l)} <small>${l.slice(0, 4)}</small></button>`).join('')}</div>`;
  $('.volver').onclick = () => { irAHoy(); pintar(); };
  $$('.lista button').forEach(b => b.onclick = () => conBoton(b, async () => {
    const r = await pedir({a: 'semana', lunes: b.dataset.l});
    if (!b.isConnected) return;
    S.hist = r.semana; S.dia = 0; verMenu(); scrollTo(0, 0);
  }));
  scrollTo(0, 0);
}
// Si el menú no trae macros, se enseña al menos el objetivo de cada día
function cabeceraMacros(sem, t, meta) {
  if (t) return tarjetaMacros(t, meta);
  return !S.hist && yo().kcal ? `<p class="meta">Tu objetivo de cada día</p>${tarjetaMacros(yo())}` : '';
}
function tablaMacros(sem) {
  const f = nutri() ? (sem.totales || []).map((d, i) => ({f: fechaDe(sem.lunes, i), t: d.find(t => t.n === S.persona)})) : [], con = f.filter(x => x.t);
  if (!con.length) return '';
  const media = k => num(con.reduce((a, x) => a + x.t[k], 0) / con.length, 0), hoy = hoyISO();
  return `<section class="grupo"><h2>Macros de la semana</h2><table><tr><th>Día</th><th>kcal</th><th>Prot.</th><th>Hidr.</th><th>Grasas</th></tr>${f.map(x => `<tr${x.f.toISOString().slice(0, 10) === hoy ? ' class="hoy"' : ''}><td>${diaDe(x.f)}</td>${['kcal', 'p', 'h', 'g'].map(k => `<td>${x.t ? num(x.t[k], 0) : '–'}</td>`).join('')}</tr>`).join('')}<tr class="media"><td>Media</td>${['kcal', 'p', 'h', 'g'].map(k => `<td>${media(k)}</td>`).join('')}</tr></table></section>`;
}
function tarjetaMacros(t, meta) {
  if (!t) return '';
  const una = (k, nombre) => `<p><b>${num(t[k], 0)} g</b>${nombre}${meta?.[k] ? `<span class="tope"><span style="width:${Math.min(100, 100 * t[k] / meta[k])}%"></span></span>` : ''}</p>`;
  return `<div class="macros"><p class="kcal"><b>${num(t.kcal, 0)}</b> kcal${meta?.kcal ? ` <small>de ${num(meta.kcal, 0)}</small>` : ''}</p><div>${una('p', 'Proteínas')}${una('h', 'Hidratos')}${una('g', 'Grasas')}</div></div>`;
}
function verDia(mover) {
  const sem = semanaVista(), f = fechaDe(sem.lunes, S.dia), g = $('#grande');
  const esHoy = f.toISOString().slice(0, 10) === hoyISO();
  g.innerHTML = `<h1>${esHoy ? '<em>Hoy</em> ' : ''}${diaDe(f)} ${f.getUTCDate()}</h1>
  ${nutri() ? cabeceraMacros(sem, (sem.totales?.[S.dia] || []).find(t => t.n === S.persona), S.hist || sem.dias[S.dia].some(c => /^(libre|fuera de casa)/i.test(c.plato)) ? null : yo()) : ''}
  ${sem.dias[S.dia].map(c => {
    const rac = (c.raciones || []).find(x => x.n === S.persona), mas = c.ingredientes || c.receta || rac?.cant;
    const lista = rac ? rac.cant.split(/[,;](?!\d)/) : c.ingredientes.split(nutri() ? /\.\s+/ : /,(?!\d)/);
    const cab = `<span class="plato"><i>${esc(c.emoji || '🍽️')}</i></span><span class="que"><small>${esc(c.comida)}${c.minutos ? ` · ${esc(c.minutos)} min` : ''}${rac ? ` · ${num(rac.kcal, 0)} kcal` : ''}</small><strong>${esc(c.plato)}</strong></span>`;
    return mas ? `<details><summary>${cab}<span class="ver">${nutri() ? 'Ver' : 'Receta'}</span></summary><div class="receta">${lista.join('') ? `<ul>${lista.filter(x => x.trim()).map(x => `<li>${esc(x.trim())}</li>`).join('')}</ul>` : ''}${rac ? `<p class="mini-macros">${num(rac.p, 0)} g proteínas, ${num(rac.h, 0)} g hidratos, ${num(rac.g, 0)} g grasas</p>` : ''}${c.receta ? `<p>${esc(c.receta)}</p>` : ''}</div></details>` : `<div class="fila">${cab}</div>`;
  }).join('') || '<p>Este día no tiene comidas.</p>'}`;
  g.classList.remove('entra'); void g.offsetWidth; if (mover) g.classList.add('entra');
  $$('.mini').forEach((b, i) => b.setAttribute('aria-pressed', i === S.dia));
  const tira = $('.tira'), m = $$('.mini')[S.dia];
  tira.scrollTo({left: m.offsetLeft - (tira.clientWidth - m.clientWidth) / 2, behavior: mover && !matchMedia('(prefers-reduced-motion:reduce)').matches ? 'smooth' : 'auto'});
  if (mover && g.getBoundingClientRect().top < 0) scrollTo({top: 0, behavior: 'smooth'});
}

// ---------- Lista de la compra ----------
const tachado = x => S.ticks[x.id] ?? x.ok;
function verCompra() {
  const sem = S.d.semanas[S.semana];
  if (!sem) { $('#vista').innerHTML = sinMenu(); return; }
  const secciones = [...new Set(sem.compra.map(x => x.seccion))];
  $('#vista').innerHTML = `${selectorSemana()}<h1 class="tit">Lista de la compra</h1>
  <div class="avance"><p id="cuantos"></p><div><span id="barra"></span></div></div>
  ${secciones.map(s => `<section class="grupo"><h2>${esc(s)}</h2>${sem.compra.filter(x => x.seccion === s).map(x =>
    `<label class="item"><input type="checkbox" data-id="${esc(x.id)}" ${tachado(x) ? 'checked' : ''}><i>${esc(x.emoji || '🛒')}</i><span>${esc(x.producto)}</span><small>${esc(x.cantidad)}</small></label>`).join('')}</section>`).join('')}`;
  const contar = () => {
    const n = sem.compra.filter(tachado).length, t = sem.compra.length;
    $('#cuantos').textContent = n === t ? '¡Compra hecha! 🎉' : `Llevas ${n} de ${t}`;
    $('#barra').style.width = 100 * n / t + '%';
  };
  $$('.item input').forEach(c => c.onchange = () => {
    S.ticks[c.dataset.id] = c.checked;
    guardado.poner('ticks', S.ticks); contar(); mandarTicks();
  });
  activarSemanas(); contar();
}
// Los ticks se ven al momento y se mandan agrupados. Sin cobertura, esperan en el móvil.
let ticksT, mandando = false;
function mandarTicks(espera = 1200) {
  clearTimeout(ticksT);
  ticksT = setTimeout(async () => {
    const lote = {...S.ticks};
    if (mandando || !S.t && !DEMO || !Object.keys(lote).length) return;
    mandando = true;
    let bien = false;
    try {
      await pedir({a: 'marcar', items: lote}); bien = true;
      if (!S.d) return;
      S.d.semanas.forEach(s => s.compra.forEach(x => { if (x.id in lote) x.ok = lote[x.id]; }));
      Object.keys(lote).forEach(k => { if (S.ticks[k] === lote[k]) delete S.ticks[k]; });
      guardado.poner('ticks', S.ticks); guardado.poner('datos', S.d);
    } catch { /* se reintenta abajo */ } finally {
      mandando = false;
      if (S.d && Object.keys(S.ticks).length) mandarTicks(bien ? 300 : 20000);
    }
  }, espera);
}
addEventListener('online', () => mandarTicks(0));

// ---------- Despensa y observaciones, con cuenta atrás ----------
function verApuntes() {
  const que = nutri() ? S.sub : S.vista, d = que === 'despensa', c = S.d.cierre, lista = S.d[que];
  const ideas = d ? ['🥚 Huevos', '🥔 Patatas', '🥕 Zanahorias', '🍚 Arroz', '🍗 Pollo', '🧀 Queso'] : ['El viernes ceno fuera', 'Vienen invitados el sábado', 'Esta semana, cenas rápidas'];
  $('#vista').innerHTML = `${nutri() ? `<div class="semanas sub"><button data-q="despensa" aria-pressed="${d}">Despensa</button><button data-q="observaciones" aria-pressed="${!d}">Observaciones</button></div>` : ''}<h1 class="tit">${d ? '¿Qué tienes por gastar?' : '¿Algo que deba saber?'}</h1>
  <p class="sub">${d ? 'Lo meto en el menú' : 'Lo tengo en cuenta en el menú'} ${c.semana ? `que empieza el ${diaDe(fechaDe(c.semana, 0)).toLowerCase()} ${fechaDe(c.semana, 0).getUTCDate()}` : 'siguiente'}.</p>
  <div id="reloj" role="timer"></div>
  ${c.abierto ? `<form id="nuevo">${d
    ? '<label>Alimento<input name="texto" required maxlength="60" placeholder="Medio calabacín"></label><label>Cantidad (opcional)<input name="cantidad" maxlength="30" placeholder="1, 200 g, media bolsa"></label>'
    : '<label>Observación<textarea name="texto" required maxlength="300" rows="3" placeholder="El viernes como fuera"></textarea></label>'}
    <div class="chips">${ideas.map(i => `<button type="button" class="chip">${i}</button>`).join('')}</div><button class="boton">Añadir</button></form>` : ''}
  <ul class="apuntes">${lista.map(x => `<li><span>${esc(x.texto)}${x.cantidad ? ` <small>${esc(x.cantidad)}</small>` : ''}</span>${c.abierto ? `<button data-id="${esc(x.id)}" aria-label="Quitar ${esc(x.texto)}">✕</button>` : ''}</li>`).join('') || `<li class="nada">${d ? 'Aún no has apuntado nada.' : 'Sin observaciones por ahora.'}</li>`}</ul>
  ${c.abierto ? (S.d.pedido ? '<p class="hecho">✅ Menú pedido. Puedes seguir apuntando hasta el cierre.</p>' : '<button class="boton verde" id="pedir">Ya está todo: pedir mi menú</button>') : ''}`;
  $$('.sub button').forEach(b => b.onclick = () => { S.sub = b.dataset.q; verApuntes(); });
  if ($('#pedir')) $('#pedir').onclick = e => conBoton(e.target, async () => { recibir(await pedir({a: 'pedir'})); if ($('#reloj')) verApuntes(); toast('¡Pedido! Ya lo tengo apuntado.'); });
  const f = $('#nuevo');
  if (f) {
    $$('.chip').forEach(b => b.onclick = () => { f.texto.value = d ? b.textContent.replace(/^\S+\s/, '') : b.textContent; (d ? f.cantidad : f.texto).focus(); });
    f.onsubmit = e => { e.preventDefault(); cambiarApuntes(f.querySelector('.boton'), {a: 'anadir', texto: f.texto.value, cantidad: f.cantidad?.value}); };
  }
  $$('.apuntes button').forEach(b => b.onclick = () => cambiarApuntes(b, {a: 'quitar', id: b.dataset.id}));
  reloj();
}
function cambiarApuntes(b, cuerpo) {
  const vista = S.vista;
  conBoton(b, async () => { recibir(await pedir({...cuerpo, tipo: nutri() ? S.sub : vista})); if (S.vista === vista && $('#reloj')) verApuntes(); });
}
function reloj() {
  const r = app.querySelector('#reloj');
  if (!r || !S.d) return;
  const c = S.d.cierre;
  if (!(c.abierto ? c.limite : c.reabre)) { // sin fecha: o aún no hay menú, o el nuevo está a punto de salir
    r.className = c.abierto ? 'suelto' : 'cerrado';
    r.innerHTML = `<p>${c.abierto ? 'Apúntalo antes de que prepare tu menú' : 'Cerrado: ya estoy preparando tu menú'}</p>`;
    return;
  }
  const falta = (c.abierto ? c.limite : c.reabre) - ahora();
  if (falta <= 0) { if (c.abierto) { c.abierto = false; verApuntes(); } refrescar(); return; }
  const m = Math.floor(falta / 6e4), partes = [[Math.floor(m / 1440), 'días'], [Math.floor(m / 60) % 24, 'horas'], [m % 60, 'min'], [Math.floor(falta / 1000) % 60, 'seg']];
  r.className = c.abierto ? (falta < 864e5 ? 'prisa' : '') : 'cerrado';
  r.innerHTML = `<p>${c.abierto ? `Tienes hasta ${esc(c.texto || CONFIG.cierreTexto)}` : 'Cerrado: ya estoy preparando tu menú. Se abre otra vez en'}</p><div>${partes.map(p => `<span><b>${p[0]}</b>${p[1]}</span>`).join('')}</div>`;
}
setInterval(reloj, 1000);

// ---------- Diario del plan de Nutrición ----------
const cabecDia = f => f === hoyISO() ? 'Hoy' : f === sumaDias(hoyISO(), -1) ? 'Ayer' : DIAS[(fechaDe(f, 0).getUTCDay() + 6) % 7] + ' ' + fechaDe(f, 0).getUTCDate();
function borrador() { // lo apuntado sin guardar se conserva aunque cambies de pestaña
  const k = S.persona + S.fecha, ya = S.d.seguimiento.diario.find(x => x.n === S.persona && x.fecha === S.fecha);
  return S.borr[k] || (S.borr[k] = ya ? structuredClone(ya) : {hechas: [], saltadas: [], fuera: '', agua: '', sueno: '', calidad: '', energia: '', pasos: '', molestias: '', ciclo: ''});
}
function verDiario() {
  const hoy = hoyISO();
  if (!S.fecha || S.fecha > hoy || S.fecha < sumaDias(hoy, -7)) S.fecha = hoy;
  const b = borrador(), seg = S.d.seguimiento, guardado = seg.diario.some(x => x.n === S.persona && x.fecha === S.fecha);
  const sem = S.d.semanas.filter(s => S.fecha >= s.lunes && S.fecha <= sumaDias(s.lunes, 6)).pop(), dia = sem ? sem.dias[Math.round((fechaDe(S.fecha, 0) - fechaDe(sem.lunes, 0)) / 864e5)] : [];
  const entrenos = seg.entrenos.filter(x => x.n === S.persona && x.fecha === S.fecha), acts = CONFIG.actividades || [];
  const paso = (k, titulo, emoji, uni) => `<div class="paso"><span>${emoji} ${titulo}</span><button type="button" data-k="${k}" data-d="-1" aria-label="Menos ${titulo.toLowerCase()}">−</button><b>${b[k] === '' ? '–' : num(b[k], 2)}<small> ${uni}</small></b><button type="button" data-k="${k}" data-d="1" aria-label="Más ${titulo.toLowerCase()}">+</button></div>`;
  const nota10 = (k, titulo, emoji) => `<label class="desliza">${emoji} ${titulo} <output>${b[k] || '–'}</output><input type="range" name="${k}" min="1" max="10" value="${b[k] || 5}" class="${b[k] ? '' : 'vacia'}"></label>`;
  $('#vista').innerHTML = `${selectorPersona()}<div class="fecha"><button data-f="-1" aria-label="Día anterior" ${S.fecha <= sumaDias(hoy, -7) ? 'disabled' : ''}>‹</button><h1>${cabecDia(S.fecha)}</h1><button data-f="1" aria-label="Día siguiente" ${S.fecha === hoy ? 'disabled' : ''}>›</button></div>
  <section class="grupo"><h2>¿Qué comidas has hecho?</h2>${seg.comidas.map(c => { const m = dia.find(x => x.comida === c); return `<div class="comi"><i>${esc(m?.emoji || '🍽️')}</i><span><b>${esc(c)}</b>${m ? `<small>${esc(m.plato)}</small>` : ''}</span><button data-c="${esc(c)}" data-l="hechas" aria-pressed="${b.hechas.includes(c)}" aria-label="${esc(c)}: hecha">✓</button><button data-c="${esc(c)}" data-l="saltadas" aria-pressed="${b.saltadas.includes(c)}" aria-label="${esc(c)}: no hecha">✕</button></div>`; }).join('')}
  <label>¿Algo fuera del plan?<textarea name="fuera" rows="2" maxlength="300" placeholder="Un trozo de tarta, una cerveza">${esc(b.fuera)}</textarea></label></section>
  <section class="grupo"><h2>Agua, sueño y energía</h2>${paso('agua', 'Agua', '💧', 'l')}${paso('sueno', 'Sueño', '😴', 'h')}${nota10('calidad', 'Calidad del sueño', '🌙')}${nota10('energia', 'Energía', '⚡')}
  <label>👟 Pasos<input name="pasos" inputmode="numeric" maxlength="5" value="${esc(b.pasos)}" placeholder="7500"></label></section>
  <section class="grupo"><h2>¿Cómo te ha sentado?</h2><div class="chips" id="mol">${MOLESTIAS.map(m => `<button type="button" class="chip alergia" data-v="${m}" aria-pressed="${trocear(b.molestias).includes(m)}">${m}</button>`).join('')}</div>
  <label>Otras molestias<input name="otras" maxlength="100" value="${esc(trocear(b.molestias).filter(m => !MOLESTIAS.includes(m)).join(', '))}"></label>
  ${yo().ciclo ? `<label>Ciclo<select name="ciclo"><option value="">Sin indicar</option>${[...new Set([...CICLO, b.ciclo])].filter(Boolean).map(c => `<option ${b.ciclo === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></label>` : ''}</section>
  <button class="boton" id="guardaDia">${guardado ? 'Guardar cambios' : 'Guardar el día'}</button>
  <section class="grupo"><h2>Entrenos</h2>${entrenos.map(x => `<div class="comi"><i>${esc(acts.find(a => a.nombre === x.tipo)?.emoji || '💪')}</i><span><b>${esc(x.tipo)}</b><small>${esc(x.minutos)} min${x.kcal ? `, unas ${num(x.kcal, 0)} kcal` : ''}</small></span><button data-e="${esc(x.id)}" aria-label="Quitar ${esc(x.tipo)}">✕</button></div>`).join('') || '<p>Ninguno este día.</p>'}
  <details class="mas"><summary>Añadir entreno</summary><form id="entreno"><div class="chips" id="acts">${acts.map(a => `<button type="button" class="chip alergia" data-v="${esc(a.nombre)}" aria-pressed="false">${esc(a.emoji + ' ' + a.nombre)}</button>`).join('')}</div>
  <div class="dos"><label>Minutos<input name="minutos" inputmode="numeric" maxlength="3" required></label><label>Esfuerzo (1 a 10)<input name="intensidad" inputmode="numeric" maxlength="2"></label></div><button class="boton">Añadir</button></form></details></section>`;
  activarPersonas(verDiario);
  const quedarse = fn => { const y = scrollY; fn(); scrollTo(0, y); };
  $$('.fecha button').forEach(x => x.onclick = () => { S.fecha = sumaDias(S.fecha, Number(x.dataset.f)); verDiario(); });
  $$('[data-c]').forEach(x => x.onclick = () => {
    const c = x.dataset.c, l = x.dataset.l, otra = l === 'hechas' ? 'saltadas' : 'hechas', esta = b[l].includes(c);
    b[l] = b[l].filter(y => y !== c); b[otra] = b[otra].filter(y => y !== c);
    if (!esta) b[l].push(c);
    $$('[data-c]').forEach(y => y.setAttribute('aria-pressed', b[y.dataset.l].includes(y.dataset.c)));
  });
  $$('[data-k]').forEach(x => x.onclick = () => {
    const k = x.dataset.k, inc = k === 'agua' ? 0.25 : 0.5, v = b[k] === '' ? (k === 'agua' ? 0 : 7 - inc * x.dataset.d) : Number(b[k]);
    b[k] = String(Math.min(k === 'agua' ? 10 : 16, Math.max(0, v + inc * x.dataset.d)));
    x.parentNode.querySelector('b').firstChild.textContent = num(b[k], 2);
  });
  $$('.desliza input').forEach(x => x.oninput = x.onclick = () => { b[x.name] = x.value; x.className = ''; x.parentNode.querySelector('output').textContent = x.value; });
  ['fuera', 'pasos', 'ciclo'].forEach(k => { const x = $(`#vista [name=${k}]`); if (x) x.oninput = () => b[k] = k === 'pasos' ? x.value.replace(/\D/g, '') : x.value; });
  const mol = () => b.molestias = [...$$('#mol [aria-pressed=true]').map(x => x.dataset.v), $('[name=otras]').value.trim()].filter(Boolean).join(', ');
  $$('#mol .chip').forEach(x => x.onclick = () => { x.setAttribute('aria-pressed', x.getAttribute('aria-pressed') !== 'true'); mol(); });
  $('[name=otras]').oninput = mol;
  $('#guardaDia').onclick = e => { const k = S.persona + S.fecha, persona = S.persona, fecha = S.fecha; conBoton(e.target, async () => { recibir(await pedir({a: 'diario', persona, fecha, d: b})); delete S.borr[k]; toast('Día guardado. ¡Bien hecho!'); if (S.vista === 'diario' && $('#guardaDia')) quedarse(verDiario); }); };
  $$('[data-e]').forEach(x => x.onclick = () => conBoton(x, async () => { recibir(await pedir({a: 'quitarEntreno', persona: S.persona, fecha: S.fecha, id: x.dataset.e})); if ($('#guardaDia')) quedarse(verDiario); }));
  $$('#acts .chip').forEach(x => x.onclick = () => $$('#acts .chip').forEach(y => y.setAttribute('aria-pressed', y === x)));
  $('#entreno').onsubmit = e => {
    e.preventDefault();
    const f = e.target, tipo = $('#acts [aria-pressed=true]')?.dataset.v;
    if (!tipo) return toast('Elige qué has hecho.');
    conBoton(f.querySelector('.boton'), async () => { recibir(await pedir({a: 'entreno', persona: S.persona, fecha: S.fecha, d: {tipo, minutos: f.minutos.value, intensidad: f.intensidad.value}})); if ($('#guardaDia')) quedarse(verDiario); });
  };
}

// ---------- Progreso del plan de Nutrición ----------
function verProgreso() {
  const p = yo(), seg = S.d.seguimiento, med = seg.medidas.filter(m => m.n === S.persona), pesos = med.filter(m => m.peso), ult = pesos.at(-1), pri = pesos[0], desde = sumaDias(hoyISO(), -6);
  const sem = seg.diario.filter(x => x.n === S.persona && x.fecha >= desde), ent = seg.entrenos.filter(x => x.n === S.persona && x.fecha >= desde);
  const media = k => { const v = sem.map(x => x[k]).filter(Boolean).map(Number); return v.length ? num(v.reduce((a, c) => a + c, 0) / v.length) : '–'; };
  const h = sem.reduce((a, x) => a + x.hechas.length, 0), t = h + sem.reduce((a, x) => a + x.saltadas.length, 0), cambio = ult ? ult.peso - pri.peso : 0;
  const graf = (k, titulo, uni) => { const v = med.filter(m => m[k]); return v.length > 1 ? `<section class="grupo"><h2>${titulo}</h2><div class="graf" data-k="${k}" data-u="${uni}"></div></section>` : ''; };
  $('#vista').innerHTML = `${selectorPersona()}<h1 class="tit">Mi progreso</h1>
  <section class="grupo"><h2>Peso</h2>${ult ? `<p class="cifra"><b>${num(ult.peso)}</b> kg <small>${pesos.length > 1 ? `${cambio > 0 ? '+' : ''}${num(cambio)} kg desde el ${fechaTxt(pri.fecha)}` : fechaTxt(ult.fecha)}</small></p>` : '<p>Apunta tu primer peso para ver aquí cómo evoluciona.</p>'}${pesos.length > 1 ? '<div class="graf" data-k="peso" data-u="kg"></div>' : ''}
  <details class="mas" ${ult ? '' : 'open'}><summary>Apuntar peso de hoy</summary><form id="medida"><p>Mejor en ayunas y después de ir al baño.</p><label>Peso (kg)<input name="peso" inputmode="decimal" maxlength="6" required></label><div class="dos"><label>Grasa (%)<input name="grasa" inputmode="decimal" maxlength="5"></label><label>Músculo (kg)<input name="musculo" inputmode="decimal" maxlength="5"></label></div><button class="boton">Guardar</button></form></details></section>
  <section class="grupo"><h2>Últimos 7 días</h2><div class="datos"><p><b>${sem.length}</b>días apuntados</p><p><b>${t ? Math.round(100 * h / t) + ' %' : '–'}</b>comidas hechas</p><p><b>${media('agua')}</b>l de agua al día</p><p><b>${media('sueno')}</b>h de sueño</p><p><b>${media('energia')}</b>energía, sobre 10</p><p><b>${num(ent.reduce((a, x) => a + Number(x.minutos || 0), 0), 0)}</b>min de entreno</p></div></section>
  ${p.kcal ? `<section class="grupo"><h2>Mi objetivo diario</h2><p class="sub2">${esc(p.objetivo)}</p>${tarjetaMacros(p)}${p.get ? `<details class="mas"><summary>¿De dónde sale?</summary><dl><dt>${num(p.tmb, 0)} kcal en reposo</dt><dd>Lo que gasta tu cuerpo sin hacer nada (TMB).</dd><dt>+ ${num(p.geaf, 0)} kcal de actividad</dt><dd>Trabajo, pasos y entrenos (GEAF).</dd><dt>+ ${num(p.eta, 0)} kcal de digestión</dt><dd>Lo que cuesta digerir lo que comes (ETA).</dd><dt>= ${num(p.get, 0)} kcal al día</dt><dd>Con eso te mantienes (GET). Desde ahí ajusto según tu objetivo.</dd></dl></details>` : ''}</section>` : ''}
  ${graf('grasa', 'Grasa corporal', '%')}${graf('musculo', 'Masa muscular', 'kg')}
  ${med.length ? `<details class="mas grupo"><summary>Ver todos los registros</summary><table><tr><th>Fecha</th><th>Peso</th><th>Grasa</th><th>Músculo</th></tr>${[...med].reverse().map(m => `<tr><td>${fechaTxt(m.fecha)}</td><td>${m.peso ? num(m.peso) : ''}</td><td>${m.grasa ? num(m.grasa) + ' %' : ''}</td><td>${m.musculo ? num(m.musculo) : ''}</td></tr>`).join('')}</table></details>` : ''}`;
  activarPersonas(verProgreso);
  $$('.graf').forEach(g => dibujarLinea(g, med.filter(m => m[g.dataset.k]).map(m => ({f: m.fecha, v: Number(m[g.dataset.k])})), g.dataset.u));
  $('#medida').onsubmit = e => {
    e.preventDefault();
    const f = e.target;
    conBoton(f.querySelector('.boton'), async () => { recibir(await pedir({a: 'medida', persona: S.persona, d: {peso: f.peso.value, grasa: f.grasa.value, musculo: f.musculo.value}})); toast('Guardado.'); if (S.vista === 'progreso' && $('#medida')) verProgreso(); });
  };
}
const fechaTxt = f => { const d = fechaDe(f, 0); return `${d.getUTCDate()} ${MESES[d.getUTCMonth()].slice(0, 3)}`; };
function dibujarLinea(caja, datos, uni) { // una sola serie por gráfica; al tocar se ve cada valor
  const W = Math.max(240, caja.clientWidth), H = 170, iz = 38, de = 14, ar = 26, ab = 24, x0 = Date.parse(datos[0].f), x1 = Date.parse(datos.at(-1).f), vs = datos.map(d => d.v);
  let lo = Math.min(...vs), hi = Math.max(...vs); const m = Math.max((hi - lo) * 0.15, 0.5); lo -= m; hi += m;
  const X = d => x1 === x0 ? (iz + W - de) / 2 : iz + (Date.parse(d.f) - x0) / (x1 - x0) * (W - iz - de), Y = v => ar + (hi - v) / (hi - lo) * (H - ar - ab), ult = datos.at(-1);
  caja.innerHTML = `<svg width="${W}" height="${H}" role="img" aria-label="De ${num(datos[0].v)} a ${num(ult.v)} ${uni}">${[lo + m, (lo + hi) / 2, hi - m].map(v => `<line x1="${iz}" x2="${W - de}" y1="${Y(v)}" y2="${Y(v)}" class="rej"/><text x="${iz - 6}" y="${Y(v) + 4}" text-anchor="end">${num(v)}</text>`).join('')}
  <text x="${iz}" y="${H - 5}">${fechaTxt(datos[0].f)}</text>${x1 > x0 ? `<text x="${W - de}" y="${H - 5}" text-anchor="end">${fechaTxt(ult.f)}</text>` : ''}
  <polyline points="${datos.map(d => X(d) + ',' + Y(d.v)).join(' ')}"/><line class="guia" y1="${ar}" y2="${H - ab}"/><circle r="5"/><text class="valor" y="16"></text></svg>`;
  const c = caja.querySelector('circle'), g = caja.querySelector('.guia'), t = caja.querySelector('.valor');
  const marcar = d => { const x = X(d); c.setAttribute('cx', x); c.setAttribute('cy', Y(d.v)); g.setAttribute('x1', x); g.setAttribute('x2', x); t.setAttribute('x', Math.min(W - 4, Math.max(iz, x))); t.setAttribute('text-anchor', x > W * 0.6 ? 'end' : x < W * 0.3 ? 'start' : 'middle'); t.textContent = `${num(d.v)} ${uni}, ${fechaTxt(d.f)}`; };
  marcar(ult);
  caja.onpointermove = caja.onpointerdown = e => { const x = e.clientX - caja.getBoundingClientRect().left; marcar(datos.reduce((a, d) => Math.abs(X(d) - x) < Math.abs(X(a) - x) ? d : a)); };
  caja.onpointerleave = () => marcar(ult);
}

// ---------- Mi casa ----------
function miCasa() {
  const c = S.d.casa;
  $$('nav button').forEach(b => b.removeAttribute('aria-current'));
  $('#vista').innerHTML = `<h1 class="tit">Mi casa</h1>
  <section class="grupo ficha">${c.personas.map((p, i) => `<p><b>${esc(p.nombre || 'Persona ' + (i + 1))}</b> ${esc([p.edad + ' años', p.genero?.toLowerCase(), p.peso && p.peso.replace('.', ',') + ' kg', p.altura && p.altura + ' cm'].filter(Boolean).join(', '))}${p.objetivo ? `<br>🎯 ${esc(p.objetivo)}` : ''}${p.actividad ? `<br>🏃 ${esc(p.actividad)}` : ''}${p.alergias ? `<br>⚠️ ${esc(p.alergias)}` : ''}</p>`).join('')}
  <p><b>No comemos</b> ${esc(c.no_comen || 'Nada indicado')}</p><p><b>Supermercado</b> ${esc(c.supermercado || 'Sin indicar')}</p>
  <p><b>Platos habituales</b> ${esc(c.platos.join(', ') || 'Ninguno todavía')}</p></section>
  <button class="boton" id="editar">Cambiar estos datos</button>
  ${CONFIG.whatsapp ? `<a class="boton claro" href="https://wa.me/${esc(CONFIG.whatsapp)}" target="_blank" rel="noopener">Escribirme por WhatsApp</a>` : ''}
  ${DEMO ? `<button class="boton claro" id="otra">Ver el ejemplo de ${nutri() ? 'Organización' : 'Nutrición'}</button>` : ''}
  <button class="boton claro" id="salir">Cerrar sesión</button>`;
  if (DEMO) $('#otra').onclick = () => { S.d = null; recibir(window.responderDemo({a: 'cambiar'})); S.vista = 'menu'; irAHoy(); pintar(); scrollTo(0, 0); };
  $('#editar').onclick = () => asistente(c);
  $('#salir').onclick = () => { guardado.poner('usuario', ''); salir(); };
  scrollTo(0, 0);
}

// ---------- Alta y edición de la casa, en cuatro pasos ----------
async function asistente(previa) {
  const c = previa ? structuredClone(previa) : {nombre: '', whatsapp: '', supermercado: '', no_comen: '', personas: [{}, {}], platos: [], email: ''};
  let paso = 0, plan = previa ? S.d.tipo : 'Organizacion';
  const esNutri = () => plan === 'Nutricion', maxP = () => esNutri() ? 3 : 12;
  if (!CONFIG.platos.length && !DEMO) fetch(API).then(r => r.json()).then(r => { if (r.ok) { ponerConfig(r); if (paso === 2) dibujar(); } }).catch(() => {});
  const chip = (v, si, clase = '') => `<button type="button" class="chip ${clase}" data-v="${esc(v)}" aria-pressed="${!!si}">`;
  const pasos = [
    ['¿Quién eres?', () => `${previa ? '' : `<p class="rotulo">¿Qué buscas?</p><div class="planes"><button type="button" data-plan="Organizacion" aria-pressed="${!esNutri()}"><i>🗓️</i><b>Organizar la semana</b>Menú y compra para toda la casa</button><button type="button" data-plan="Nutricion" aria-pressed="${esNutri()}"><i>🎯</i><b>Plan de Nutrición</b>Con calorías, macros y objetivo</button></div>`}<label>Tu nombre<input name="nombre" required maxlength="60" autocomplete="name" value="${esc(c.nombre)}"></label>
      <label>Tu WhatsApp<input name="whatsapp" type="tel" required maxlength="20" autocomplete="tel" value="${esc(c.whatsapp)}"></label>
      <label>Tu correo (opcional, para avisarte cuando esté tu menú)<input name="email" type="email" maxlength="100" autocomplete="email" value="${esc(c.email)}"></label>
      <label>Supermercado habitual<input name="supermercado" maxlength="60" value="${esc(c.supermercado)}"></label>
      <div class="chips" id="supers">${SUPERS.map(s => chip(s, c.supermercado === s) + s + '</button>').join('')}</div><input name="web" class="trampa" tabindex="-1" autocomplete="off" aria-hidden="true">`],
    [() => esNutri() ? '¿Para quién es el plan?' : '¿Cuántos sois en casa?', () => `${esNutri() ? '<p>Hasta 3 personas con la misma dieta, cada una con sus cantidades.</p>' : ''}<div class="contador"><button type="button" id="menos" aria-label="Quitar una persona">−</button><b>${c.personas.length}</b><button type="button" id="mas" aria-label="Añadir una persona">+</button></div>
      ${c.personas.map((p, i) => { const mias = trocear(p.alergias); return `<fieldset data-i="${i}"><legend>Persona ${i + 1}</legend>${esNutri() ? `<label>Nombre<input name="nombre" maxlength="30" value="${esc(p.nombre)}"></label>` : ''}<div class="dos">
      <label>Edad<input name="edad" type="number" inputmode="numeric" min="0" max="120" required value="${esc(p.edad)}"></label>
      <label>Peso (kg)<input name="peso" inputmode="decimal" maxlength="5" ${esNutri() ? 'required' : ''} value="${esc(String(p.peso ?? '').replace('.', ','))}"></label></div>
      ${esNutri() ? `<label>Altura (cm)<input name="altura" type="number" inputmode="numeric" min="50" max="250" required value="${esc(p.altura)}"></label>` : ''}<label>Género<select name="genero" ${esNutri() ? 'required' : ''}>${['', 'Mujer', 'Hombre', 'Otro'].map(g => `<option value="${g}" ${p.genero === g ? 'selected' : ''}>${g || 'Elige'}</option>`).join('')}</select></label>
      ${esNutri() ? `<label>Objetivo<select name="objetivo" required><option value="">Elige</option>${[...new Set([...(CONFIG.objetivos || OBJETIVOS), p.objetivo])].filter(Boolean).map(o => `<option ${p.objetivo === o ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select></label>
      <label>Actividad<select name="actividad" required><option value="">Elige</option>${Object.keys(ACTIVIDAD).map(o => `<option value="${o}" ${p.actividad === o ? 'selected' : ''}>${o.replace('Actividad ', '').replace(/^./, x => x.toUpperCase())}: ${ACTIVIDAD[o]}</option>`).join('')}</select></label>` : ''}
      <p class="rotulo">Alergias</p><div class="chips">${ALERGIAS.map(a => chip(a, mias.includes(a), 'alergia') + a + '</button>').join('')}</div>
      <label>Otras alergias<input name="otras" maxlength="100" value="${esc(mias.filter(a => !ALERGIAS.includes(a)).join(', '))}"></label>${esNutri() ? `<label>Suplementos que tomas<input name="suplementos" maxlength="200" placeholder="Creatina, vitamina D" value="${esc(p.suplementos)}"></label><label>¿Algo de salud que deba saber?<input name="salud" maxlength="300" placeholder="Embarazo, lactancia, medicación, una enfermedad" value="${esc(p.salud)}"></label><div class="chips"><button type="button" class="chip alergia ciclo" data-v="" aria-pressed="${p.ciclo === 'Sí'}">Quiero apuntar mi ciclo menstrual</button></div>` : ''}</fieldset>`; }).join('')}`],
    ['¿Qué soléis comer?', () => {
      const comidas = [...new Set(CONFIG.platos.map(p => p.comida))], propios = c.platos.filter(x => !CONFIG.platos.some(p => p.plato === x));
      return `<p>Toca vuestros platos de siempre. <b id="van"></b></p><div class="dos anade"><label>Añade otro<input id="otro" maxlength="60" placeholder="Croquetas de la abuela"></label><button type="button" class="boton" id="mete">Añadir</button></div>
      <div class="chips platos">${propios.map(x => chip(x, true) + '⭐ ' + esc(x) + '</button>').join('')}</div>
      ${comidas.map(m => `<h3>${esc(m)}</h3><div class="chips platos">${CONFIG.platos.filter(p => p.comida === m).map(p => chip(p.plato, c.platos.includes(p.plato)) + esc(p.emoji + ' ' + p.plato) + '</button>').join('')}</div>`).join('')}`;
    }],
    ['¿Qué no coméis?', () => `<label>Alimentos o platos que no os gustan<textarea name="no_comen" rows="4" maxlength="400" placeholder="Coliflor, hígado, pimiento">${esc(c.no_comen)}</textarea></label><p>Las alergias ya las tengo del paso 2.</p>`]
  ];
  const recoger = () => {
    const f = $('#asis');
    if (paso === 0) ['nombre', 'whatsapp', 'supermercado', 'email'].forEach(k => c[k] = f[k].value.trim()), c.web = f.web.value;
    if (paso === 1) c.personas = [...f.querySelectorAll('fieldset')].map(s => {
      const v = n => s.querySelector(`[name=${n}]`)?.value.trim() ?? '', antes = c.personas[s.dataset.i] || {};
      return {...antes, ...(esNutri() ? {nombre: v('nombre'), altura: v('altura'), objetivo: v('objetivo'), actividad: v('actividad'), suplementos: v('suplementos'), salud: v('salud'), ciclo: s.querySelector('.ciclo').getAttribute('aria-pressed') === 'true' ? 'Sí' : ''} : {}), edad: v('edad'), peso: v('peso').replace(',', '.'), genero: v('genero'), alergias: [...[...s.querySelectorAll('.alergia:not(.ciclo)[aria-pressed=true]')].map(b => b.dataset.v), v('otras')].filter(Boolean).join(', ')};
    });
    if (paso === 3) c.no_comen = f.no_comen.value.trim();
  };
  function dibujar() {
    app.className = 'alta';
    app.innerHTML = `<header><button id="atras">← ${paso ? 'Atrás' : 'Salir'}</button><p>Paso ${paso + 1} de ${pasos.length}</p></header>
    <div class="progreso"><span style="width:${100 * (paso + 1) / pasos.length}%"></span></div>
    <form id="asis"><h1>${typeof pasos[paso][0] === 'string' ? pasos[paso][0] : pasos[paso][0]()}</h1>${pasos[paso][1]()}<button class="boton">${paso < pasos.length - 1 ? 'Siguiente' : previa ? 'Guardar cambios' : 'Enviar'}</button></form>`;
    const ir = n => { recoger(); paso = n; dibujar(); scrollTo(0, 0); };
    $('#atras').onclick = () => paso ? ir(paso - 1) : previa ? pintar() : entrada();
    $('#asis').onsubmit = e => {
      e.preventDefault();
      if (paso < pasos.length - 1) return ir(paso + 1);
      recoger();
      conBoton(e.target.querySelector('.boton'), async () => {
        const {web, ...casa} = c, r = await pedir({a: previa ? 'casa' : 'alta', tipo: plan, casa, web});
        if (previa) { recibir(r); pintar(); miCasa(); toast('Guardado. Lo aplico en el próximo menú.'); } else gracias();
      });
    };
    $$('.alergia').forEach(b => b.onclick = () => b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'));
    if (paso === 0) $$('#supers .chip').forEach(b => b.onclick = () => { $('[name=supermercado]').value = b.dataset.v; $$('#supers .chip').forEach(x => x.setAttribute('aria-pressed', x === b)); });
    $$('[data-plan]').forEach(b => b.onclick = () => {
      recoger(); plan = b.dataset.plan;
      if (c.personas.every(p => !p.edad)) c.personas = esNutri() ? [{}] : [{}, {}];
      c.personas = c.personas.slice(0, maxP());
      $$('[data-plan]').forEach(x => x.setAttribute('aria-pressed', x === b));
    });
    if (paso === 1) {
      $('#mas').onclick = () => { recoger(); if (c.personas.length < maxP()) c.personas.push({}); dibujar(); };
      $('#menos').onclick = () => { recoger(); if (c.personas.length > 1) c.personas.pop(); dibujar(); };
    }
    if (paso === 2) {
      const van = () => $('#van').textContent = c.platos.length ? `Llevas ${c.platos.length}.` : '';
      $$('.platos .chip').forEach(b => b.onclick = () => {
        const si = b.getAttribute('aria-pressed') !== 'true';
        b.setAttribute('aria-pressed', si);
        c.platos = si ? [...c.platos, b.dataset.v] : c.platos.filter(x => x !== b.dataset.v);
        van();
      });
      const mete = () => {
        const v = $('#otro').value.trim();
        if (!v) return;
        const igual = CONFIG.platos.find(p => plano(p.plato) === plano(v));
        if (!c.platos.some(x => plano(x) === plano(v))) c.platos.push(igual ? igual.plato : v);
        dibujar(); $('#otro').focus();
      };
      $('#mete').onclick = mete;
      $('#otro').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); mete(); } };
      van();
    }
  }
  dibujar();
}
const trocear = t => String(t || '').split(',').map(x => x.trim()).filter(Boolean);
function gracias() {
  app.className = 'entrada';
  app.innerHTML = `<p class="fiesta">🎉</p><h1>¡Lo tengo!</h1><p>Reviso tus datos y te mando tu usuario y tu PIN por WhatsApp.</p><button class="boton" id="fin">Volver al inicio</button>`;
  $('#fin').onclick = entrada; scrollTo(0, 0);
}

// ---------- Arranque ----------
let refrescando = false;
async function refrescar() {
  if (refrescando || !S.t && !DEMO || !S.d) return;
  refrescando = true;
  try {
    const antes = S.d.semanas.map(s => s.lunes).join();
    recibir(await pedir({a: 'datos'}));
    if (antes !== S.d.semanas.map(s => s.lunes).join()) irAHoy();
    // No se repinta si la persona está escribiendo, leyendo una receta o en otra pantalla
    if (app.className === 'dentro' && !S.hist && !$('.lista') && !['diario', 'progreso'].includes(S.vista) && $('nav [aria-current]') && !$('details[open]') && !$('#nuevo :focus') && ![...$$('#nuevo input,#nuevo textarea')].some(x => x.value)) pintar();
  } catch { /* se queda lo último guardado */ } finally { setTimeout(() => refrescando = false, 15000); }
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - S.cargado > 3e5) refrescar(); });

(function empezar() {
  document.title = CONFIG.nombre;
  if (!DEMO && !API) { app.innerHTML = '<p class="cargando">Falta poner tu URL en config.js</p>'; return; }
  if (Q.has('alta')) return asistente(null);
  if (DEMO) { recibir(window.responderDemo({a: 'datos'})); irAHoy(); return pintar(); }
  S.d = S.t && guardado.leer('datos');
  if (S.d && S.d.tipo) { irAHoy(); pintar(); refrescar(); mandarTicks(0); return; }
  S.d = null;
  if (S.t) {
    app.innerHTML = '<p class="cargando">Cargando tu menú…</p>';
    pedir({a: 'datos'}).then(r => { recibir(r); irAHoy(); pintar(); }).catch(e => { if (S.t) app.innerHTML = `<p class="cargando">${esc(e.message)}</p>`; });
    return;
  }
  entrada();
  fetch(API).then(r => r.json()).then(r => { if (r.ok) { const antes = CONFIG.nombre + CONFIG.whatsapp; ponerConfig(r); if (antes !== r.nombre + r.whatsapp && app.className === 'entrada' && $('#entrar') && !$('#entrar input').value) entrada(); } }).catch(() => {});
})();
