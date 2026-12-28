// ÚNICO DATO QUE TIENES QUE PONER: la URL de tu Apps Script, la que acaba en /exec
const API = 'https://script.google.com/macros/s/AKfycbwoJUK3-r6MaUyzDXuY2I05ZGVo-rolqCnFc0w8l_SHfnw6UkCdQ4XkSfzTjF9eeYLl/exec';

// Mientras API esté vacía, o si abres la web con ?demo, se ve una casa de ejemplo (demo.js).
const DEMO = !API || new URLSearchParams(location.search).has('demo');
const DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const ALERGIAS = ['Gluten', 'Lactosa', 'Huevo', 'Frutos secos', 'Cacahuete', 'Pescado', 'Marisco', 'Soja', 'Sésamo'];
const SUPERS = ['Mercadona', 'Lidl', 'Carrefour', 'Aldi', 'Dia', 'Consum', 'Alcampo'];
const PESTANAS = [['menu', '🍽️', 'Menú'], ['compra', '🛒', 'Compra'], ['despensa', '🥕', 'Despensa'], ['observaciones', '✏️', 'Observaciones']];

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
  if (r.sesion) salir();
  throw new Error(r.error);
}
async function conBoton(b, fn) { // evita dobles pulsaciones y enseña el fallo
  const texto = b.innerHTML;
  b.disabled = true; b.textContent = texto.length < 3 ? '…' : 'Un momento…';
  try { await fn(); } catch (e) { toast(e.message); }
  if (b.isConnected) { b.disabled = false; b.innerHTML = texto; }
}
const fechaDe = (lunes, i) => { const d = new Date(lunes + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + i); return d; };
const hoyISO = () => new Intl.DateTimeFormat('en-CA', {timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit'}).format(ahora());
const ahora = () => Date.now() + S.desfase;
const rango = lunes => { const a = fechaDe(lunes, 0), b = fechaDe(lunes, 6); return `${a.getUTCDate()}${a.getUTCMonth() !== b.getUTCMonth() ? ' de ' + MESES[a.getUTCMonth()] : ''} al ${b.getUTCDate()} de ${MESES[b.getUTCMonth()]}`; };

// ---------- Estado ----------
const S = {t: guardado.leer('t'), d: null, vista: 'menu', semana: 0, dia: 0, ticks: guardado.leer('ticks') || {}, desfase: 0, cargado: 0};
let CONFIG = guardado.leer('config') || {nombre: 'Menú Resuelto', platos: [], whatsapp: ''};

function recibir(r) {
  S.d = {...S.d, ...r};
  S.desfase = r.ahora - Date.now();
  if (r.config) ponerConfig(r.config);
  if (r.semanas) S.cargado = Date.now();
  guardado.poner('datos', S.d);
}
function ponerConfig(c) { CONFIG = c; guardado.poner('config', c); document.title = c.nombre; }
function irAHoy() {
  const hoy = hoyISO();
  let i = S.d.semanas.findIndex(s => hoy >= s.lunes && hoy <= fechaDe(s.lunes, 6).toISOString().slice(0, 10));
  S.semana = Math.max(0, i);
  S.dia = i < 0 ? 0 : DIAS.findIndex((_, n) => fechaDe(S.d.semanas[i].lunes, n).toISOString().slice(0, 10) === hoy);
}
function salir() { S.t = null; S.d = null; S.ticks = {}; guardado.borrar(); entrada(); }

// ---------- Entrada ----------
function entrada() {
  app.className = 'entrada';
  app.innerHTML = `<img src="img/logo.png" alt="" class="logazo"><h1>${esc(CONFIG.nombre)}</h1>
  <p>Tu semana ya está decidida.</p>
  <form id="entrar"><label>Usuario<input name="usuario" required autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false"></label>
  <label>PIN<input name="pin" type="password" inputmode="numeric" required maxlength="6" autocomplete="current-password"></label>
  <button class="boton">Entrar</button></form>
  <button class="boton claro" id="nuevo">Soy nuevo: contar cómo es mi casa</button>
  ${CONFIG.whatsapp ? `<p><a href="https://wa.me/${esc(CONFIG.whatsapp)}" target="_blank" rel="noopener">¿Has perdido tu PIN? Escríbeme</a></p>` : ''}`;
  $('#entrar').onsubmit = e => {
    e.preventDefault();
    const f = e.target;
    conBoton(f.querySelector('button'), async () => {
      const r = await pedir({a: 'entrar', usuario: f.usuario.value, pin: f.pin.value});
      S.t = r.t; guardado.poner('t', r.t); delete r.t;
      recibir(r); irAHoy(); S.vista = 'menu'; pintar();
    });
  };
  $('#nuevo').onclick = () => asistente(null);
}

// ---------- Marco con las cuatro pestañas ----------
function pintar() {
  app.className = 'dentro';
  app.innerHTML = `<header><img src="img/logo.png" alt=""><p>Hola, ${esc(S.d.nombre.split(' ')[0])}</p><button id="micasa">🏠 Mi casa</button></header>
  <main id="vista"></main>
  <nav>${PESTANAS.map(p => `<button data-v="${p[0]}" ${S.vista === p[0] ? 'aria-current="page"' : ''}><i>${p[1]}</i>${p[2]}</button>`).join('')}</nav>`;
  $$('nav button').forEach(b => b.onclick = () => { S.vista = b.dataset.v; pintar(); scrollTo(0, 0); });
  $('#micasa').onclick = miCasa;
  ({menu: verMenu, compra: verCompra, despensa: verApuntes, observaciones: verApuntes})[S.vista]();
}
function selectorSemana() {
  if (S.d.semanas.length < 2) return '';
  return `<div class="semanas">${S.d.semanas.map((s, i) => `<button data-s="${i}" aria-pressed="${i === S.semana}">${i ? 'La que viene' : 'Esta semana'}</button>`).join('')}</div>`;
}
function activarSemanas() {
  $$('.semanas button').forEach(b => b.onclick = () => {
    const s = Number(b.dataset.s);
    irAHoy();
    if (s !== S.semana) { S.semana = s; S.dia = 0; }
    pintar();
  });
}
const sinMenu = () => `<div class="vacio"><i>🍳</i><h2>Tu menú está en camino</h2><p>En cuanto lo publique, lo verás aquí.</p></div>`;

// ---------- Menú: el día en grande y la semana en miniatura ----------
function verMenu() {
  const sem = S.d.semanas[S.semana];
  if (!sem) { $('#vista').innerHTML = sinMenu(); return; }
  const hoy = hoyISO();
  $('#vista').innerHTML = `${selectorSemana()}<section id="grande" aria-live="polite"></section>
  <h2 class="titulillo">Toda la semana <small>${rango(sem.lunes)}</small></h2>
  <div class="tira" tabindex="-1">${sem.dias.map((d, i) => {
    const f = fechaDe(sem.lunes, i), esHoy = f.toISOString().slice(0, 10) === hoy;
    return `<button class="mini" data-d="${i}" aria-label="${DIAS[i]} ${f.getUTCDate()}${esHoy ? ', hoy' : ''}"><b>${esHoy ? 'Hoy' : DIAS[i].slice(0, 3)}</b><span class="num">${f.getUTCDate()}</span>${d.map(c => `<span class="linea"><i>${esc(c.emoji || '🍽️')}</i>${esc(c.plato)}</span>`).join('')}</button>`;
  }).join('')}</div>`;
  $$('.mini').forEach(b => b.onclick = () => { S.dia = Number(b.dataset.d); verDia(true); });
  activarSemanas();
  verDia(false);
}
function verDia(mover) {
  const sem = S.d.semanas[S.semana], f = fechaDe(sem.lunes, S.dia), g = $('#grande');
  const esHoy = f.toISOString().slice(0, 10) === hoyISO();
  g.innerHTML = `<h1>${esHoy ? '<em>Hoy</em> ' : ''}${DIAS[S.dia]} ${f.getUTCDate()}</h1>
  ${sem.dias[S.dia].map(c => {
    const mas = c.ingredientes || c.receta;
    const cab = `<span class="plato"><i>${esc(c.emoji || '🍽️')}</i></span><span class="que"><small>${esc(c.comida)}${c.minutos ? ` · ${esc(c.minutos)} min` : ''}</small><strong>${esc(c.plato)}</strong></span>`;
    return mas ? `<details><summary>${cab}<span class="ver">Receta</span></summary><div class="receta">${c.ingredientes ? `<ul>${c.ingredientes.split(/,(?!\d)/).map(x => `<li>${esc(x.trim())}</li>`).join('')}</ul>` : ''}${c.receta ? `<p>${esc(c.receta)}</p>` : ''}</div></details>` : `<div class="fila">${cab}</div>`;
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
  const d = S.vista === 'despensa', c = S.d.cierre, lista = S.d[S.vista];
  const ideas = d ? ['🥚 Huevos', '🥔 Patatas', '🥕 Zanahorias', '🍚 Arroz', '🍗 Pollo', '🧀 Queso'] : ['El viernes ceno fuera', 'Vienen invitados el sábado', 'Esta semana, cenas rápidas'];
  $('#vista').innerHTML = `<h1 class="tit">${d ? '¿Qué tienes por gastar?' : '¿Algo que deba saber?'}</h1>
  <p class="sub">${d ? 'Lo meto en el menú' : 'Lo tengo en cuenta en el menú'} del ${rango(c.semana)}.</p>
  <div id="reloj" role="timer"></div>
  ${c.abierto ? `<form id="nuevo">${d
    ? '<label>Alimento<input name="texto" required maxlength="60" placeholder="Medio calabacín"></label><label>Cantidad (opcional)<input name="cantidad" maxlength="30" placeholder="1, 200 g, media bolsa"></label>'
    : '<label>Observación<textarea name="texto" required maxlength="300" rows="3" placeholder="El viernes como fuera"></textarea></label>'}
    <div class="chips">${ideas.map(i => `<button type="button" class="chip">${i}</button>`).join('')}</div><button class="boton">Añadir</button></form>` : ''}
  <ul class="apuntes">${lista.map(x => `<li><span>${esc(x.texto)}${x.cantidad ? ` <small>${esc(x.cantidad)}</small>` : ''}</span>${c.abierto ? `<button data-id="${esc(x.id)}" aria-label="Quitar ${esc(x.texto)}">✕</button>` : ''}</li>`).join('') || `<li class="nada">${d ? 'Aún no has apuntado nada.' : 'Sin observaciones por ahora.'}</li>`}</ul>`;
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
  conBoton(b, async () => { recibir(await pedir({...cuerpo, tipo: vista})); if (S.vista === vista && $('#reloj')) verApuntes(); });
}
function reloj() {
  const r = app.querySelector('#reloj');
  if (!r || !S.d) return;
  const c = S.d.cierre, falta = (c.abierto ? c.limite : c.reabre) - ahora();
  if (falta <= 0) { if (c.abierto) { c.abierto = false; verApuntes(); } refrescar(); return; }
  const m = Math.floor(falta / 6e4), partes = [[Math.floor(m / 1440), 'días'], [Math.floor(m / 60) % 24, 'horas'], [m % 60, 'min'], [Math.floor(falta / 1000) % 60, 'seg']];
  r.className = c.abierto ? (falta < 864e5 ? 'prisa' : '') : 'cerrado';
  r.innerHTML = `<p>${c.abierto ? `Tienes hasta ${esc(CONFIG.cierreTexto)}` : 'Cerrado: ya estoy preparando tu menú. Se abre otra vez en'}</p><div>${partes.map(p => `<span><b>${p[0]}</b>${p[1]}</span>`).join('')}</div>`;
}
setInterval(reloj, 1000);

// ---------- Mi casa ----------
function miCasa() {
  const c = S.d.casa;
  $$('nav button').forEach(b => b.removeAttribute('aria-current'));
  $('#vista').innerHTML = `<h1 class="tit">Mi casa</h1>
  <section class="grupo ficha">${c.personas.map((p, i) => `<p><b>Persona ${i + 1}</b> ${esc([p.edad + ' años', p.genero?.toLowerCase(), p.peso && p.peso.replace('.', ',') + ' kg'].filter(Boolean).join(', '))}${p.alergias ? `<br>⚠️ ${esc(p.alergias)}` : ''}</p>`).join('')}
  <p><b>No comemos</b> ${esc(c.no_comen || 'Nada indicado')}</p><p><b>Supermercado</b> ${esc(c.supermercado || 'Sin indicar')}</p>
  <p><b>Platos habituales</b> ${esc(c.platos.join(', ') || 'Ninguno todavía')}</p></section>
  <button class="boton" id="editar">Cambiar estos datos</button>
  ${CONFIG.whatsapp ? `<a class="boton claro" href="https://wa.me/${esc(CONFIG.whatsapp)}" target="_blank" rel="noopener">Escribirme por WhatsApp</a>` : ''}
  <button class="boton claro" id="salir">Cerrar sesión</button>`;
  $('#editar').onclick = () => asistente(c);
  $('#salir').onclick = salir;
  scrollTo(0, 0);
}

// ---------- Alta y edición de la casa, en cuatro pasos ----------
async function asistente(previa) {
  const c = previa ? structuredClone(previa) : {nombre: '', whatsapp: '', supermercado: '', no_comen: '', personas: [{}, {}], platos: []};
  let paso = 0;
  if (!CONFIG.platos.length && !DEMO) fetch(API).then(r => r.json()).then(r => { if (r.ok) { ponerConfig(r); if (paso === 2) dibujar(); } }).catch(() => {});
  const chip = (v, si, clase = '') => `<button type="button" class="chip ${clase}" data-v="${esc(v)}" aria-pressed="${!!si}">`;
  const pasos = [
    ['¿Quién eres?', () => `<label>Tu nombre<input name="nombre" required maxlength="60" autocomplete="name" value="${esc(c.nombre)}"></label>
      <label>Tu WhatsApp<input name="whatsapp" type="tel" required maxlength="20" autocomplete="tel" value="${esc(c.whatsapp)}"></label>
      <label>Supermercado habitual<input name="supermercado" maxlength="60" value="${esc(c.supermercado)}"></label>
      <div class="chips" id="supers">${SUPERS.map(s => chip(s, c.supermercado === s) + s + '</button>').join('')}</div><input name="web" class="trampa" tabindex="-1" autocomplete="off" aria-hidden="true">`],
    ['¿Cuántos sois en casa?', () => `<div class="contador"><button type="button" id="menos" aria-label="Quitar una persona">−</button><b>${c.personas.length}</b><button type="button" id="mas" aria-label="Añadir una persona">+</button></div>
      ${c.personas.map((p, i) => { const mias = trocear(p.alergias); return `<fieldset data-i="${i}"><legend>Persona ${i + 1}</legend><div class="dos">
      <label>Edad<input name="edad" type="number" inputmode="numeric" min="0" max="120" required value="${esc(p.edad)}"></label>
      <label>Peso (kg)<input name="peso" inputmode="decimal" maxlength="5" value="${esc(String(p.peso ?? '').replace('.', ','))}"></label></div>
      <label>Género<select name="genero">${['', 'Mujer', 'Hombre', 'Otro'].map(g => `<option value="${g}" ${p.genero === g ? 'selected' : ''}>${g || 'Elige'}</option>`).join('')}</select></label>
      <p class="rotulo">Alergias</p><div class="chips">${ALERGIAS.map(a => chip(a, mias.includes(a), 'alergia') + a + '</button>').join('')}</div>
      <label>Otras alergias<input name="otras" maxlength="100" value="${esc(mias.filter(a => !ALERGIAS.includes(a)).join(', '))}"></label></fieldset>`; }).join('')}`],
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
    if (paso === 0) ['nombre', 'whatsapp', 'supermercado'].forEach(k => c[k] = f[k].value.trim()), c.web = f.web.value;
    if (paso === 1) c.personas = [...f.querySelectorAll('fieldset')].map(s => {
      const v = n => s.querySelector(`[name=${n}]`).value.trim();
      return {edad: v('edad'), peso: v('peso').replace(',', '.'), genero: v('genero'), alergias: [...[...s.querySelectorAll('.alergia[aria-pressed=true]')].map(b => b.dataset.v), v('otras')].filter(Boolean).join(', ')};
    });
    if (paso === 3) c.no_comen = f.no_comen.value.trim();
  };
  function dibujar() {
    app.className = 'alta';
    app.innerHTML = `<header><button id="atras">← ${paso ? 'Atrás' : 'Salir'}</button><p>Paso ${paso + 1} de ${pasos.length}</p></header>
    <div class="progreso"><span style="width:${100 * (paso + 1) / pasos.length}%"></span></div>
    <form id="asis"><h1>${pasos[paso][0]}</h1>${pasos[paso][1]()}<button class="boton">${paso < pasos.length - 1 ? 'Siguiente' : previa ? 'Guardar cambios' : 'Enviar'}</button></form>`;
    const ir = n => { recoger(); paso = n; dibujar(); scrollTo(0, 0); };
    $('#atras').onclick = () => paso ? ir(paso - 1) : previa ? pintar() : entrada();
    $('#asis').onsubmit = e => {
      e.preventDefault();
      if (paso < pasos.length - 1) return ir(paso + 1);
      recoger();
      conBoton(e.target.querySelector('.boton'), async () => {
        const {web, ...casa} = c, r = await pedir({a: previa ? 'casa' : 'alta', casa, web});
        if (previa) { recibir(r); pintar(); miCasa(); toast('Guardado. Lo aplico en el próximo menú.'); } else gracias();
      });
    };
    $$('.alergia').forEach(b => b.onclick = () => b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'));
    if (paso === 0) $$('#supers .chip').forEach(b => b.onclick = () => { $('[name=supermercado]').value = b.dataset.v; $$('#supers .chip').forEach(x => x.setAttribute('aria-pressed', x === b)); });
    if (paso === 1) {
      $('#mas').onclick = () => { recoger(); if (c.personas.length < 12) c.personas.push({}); dibujar(); };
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
    if (app.className === 'dentro' && $('nav [aria-current]') && !$('details[open]') && !$('#nuevo :focus') && ![...$$('#nuevo input,#nuevo textarea')].some(x => x.value)) pintar();
  } catch { /* se queda lo último guardado */ } finally { setTimeout(() => refrescando = false, 15000); }
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - S.cargado > 3e5) refrescar(); });

(function empezar() {
  document.title = CONFIG.nombre;
  if (new URLSearchParams(location.search).has('alta')) return asistente(null);
  if (DEMO) { recibir(window.responderDemo({a: 'datos'})); irAHoy(); return pintar(); }
  S.d = S.t && guardado.leer('datos');
  if (S.d) { irAHoy(); pintar(); refrescar(); mandarTicks(0); return; }
  if (S.t) {
    app.innerHTML = '<p class="cargando">Cargando tu menú…</p>';
    pedir({a: 'datos'}).then(r => { recibir(r); irAHoy(); pintar(); }).catch(e => { if (S.t) app.innerHTML = `<p class="cargando">${esc(e.message)}</p>`; });
    return;
  }
  entrada();
  fetch(API).then(r => r.json()).then(r => { if (r.ok) { const antes = CONFIG.nombre + CONFIG.whatsapp; ponerConfig(r); if (antes !== r.nombre + r.whatsapp && app.className === 'entrada' && $('#entrar') && !$('#entrar input').value) entrada(); } }).catch(() => {});
})();
