// La URL de tu Apps Script va en config.js, no aquí: este archivo se puede reemplazar sin perder nada.
const API = String(window.MI_URL || '').trim();

const Q = new URLSearchParams(location.search);
const DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const ALERGIAS = ['Gluten', 'Lactosa', 'Huevo', 'Frutos secos', 'Cacahuete', 'Pescado', 'Marisco', 'Soja', 'Sésamo', 'Mostaza', 'Apio', 'Sulfitos', 'Altramuces', 'Proteína de leche'];
const SUPERS = ['Mercadona', 'Lidl', 'Carrefour', 'Aldi', 'Dia', 'Consum', 'Alcampo'];
// Los supermercados se guardan en un solo texto, separados por comas. Los clientes de antes tienen uno solo, a veces escrito a mano
const elSuper = x => SUPERS.find(s => plano(s) === plano(x));
const susSupers = t => String(t || '').split(/[,;\/]/).flatMap(x => { const l = x.split(/\s+y\s+/i); return l.some(elSuper) ? l : [x]; }).map(x => x.trim()).filter(Boolean).map(x => elSuper(x) || x);
const PESTANAS = [['menu', '🍽️', 'Menú'], ['compra', '🛒', 'Compra'], ['entrenos', '💪', 'Entrenos'], ['progreso', '⚖️', 'Peso'], ['despensa', '🥕', 'Despensa'], ['observaciones', '✏️', 'Observaciones']];
const PESTANAS_NUTRI = [['menu', '🍽️', 'Menú'], ['compra', '🛒', 'Compra'], ['diario', '📒', 'Diario'], ['entrenos', '💪', 'Entrenos'], ['progreso', '📈', 'Progreso'], ['despensa', '🥕', 'Despensa']];
const ACTIVIDAD = {'Sedentario': 'casi sin ejercicio', 'Actividad ligera': '1 a 3 días por semana', 'Actividad moderada': '3 a 5 días por semana', 'Actividad intensa': '6 o 7 días por semana', 'Actividad muy intensa': 'a diario y trabajo físico'};
const OBJETIVOS = ['Pérdida de grasa', 'Recomposición corporal', 'Mantenimiento', 'Ganancia muscular'];
const CICLO = ['Menstruación', 'Fase folicular', 'Ovulación', 'Fase lútea'];
const MOLESTIAS = ['Hinchazón', 'Gases', 'Acidez', 'Dolor', 'Náuseas'];

// ---------- Utilidades ----------
const app = document.querySelector('#app');
const $ = s => app.querySelector(s), $$ = s => [...app.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const plano = v => String(v).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
const guardado = {
  leer(k) { try { return JSON.parse(localStorage.getItem('menu_' + k)); } catch { return null; } },
  poner(k, v) { try { localStorage.setItem('menu_' + k, JSON.stringify(v)); } catch { /* sin espacio */ } },
  borrar() { try { ['t', 'datos', 'ticks', 'sesion', 'quien', 'cuest'].forEach(k => localStorage.removeItem('menu_' + k)); } catch { /* nada */ } }
};
let avisoT;
function toast(texto, bien) {
  const t = document.querySelector('#toast');
  t.textContent = texto; t.className = bien ? 'ver bien' : 'ver';
  clearTimeout(avisoT); avisoT = setTimeout(() => t.className = '', 3500);
}
async function pedir(cuerpo) {
  let r;
  const lee = ['entrar', 'datos', 'semana', 'platos'].includes(cuerpo.a); // repetir una lectura no cambia nada en la hoja
  for (let vez = 0; ; vez++) {
    r = null;
    try { r = await (await fetch(API, {method: 'POST', body: JSON.stringify({t: S.t, ...cuerpo})})).json(); } catch { /* se mira abajo */ }
    if (r && !r.ocupado || vez || !lee || !navigator.onLine) break;
    await new Promise(ok => setTimeout(ok, 1500));
  }
  if (!r) throw new Error(navigator.onLine ? 'Google no ha respondido. Prueba otra vez en un minuto.' : 'No hay conexión. Prueba otra vez.');
  if (r.ok) return r;
  if (r.sesion) salir(r.error);
  throw Object.assign(new Error(r.error), {viejo: !!r.viejo});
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
// Una sola persona se lee en singular; una casa, en plural
const sois = (una, varias) => S.d.casa.personas.length > 1 ? varias : una;
const miSitio = () => sois('Mi perfil', 'Mi casa');
const hoyISO = () => new Intl.DateTimeFormat('en-CA', {timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit'}).format(ahora());
const ahora = () => Date.now() + S.desfase;
const diaDe = f => DIAS[(f.getUTCDay() + 6) % 7];
const rango = lunes => { const a = fechaDe(lunes, 0), b = fechaDe(lunes, 6); return `${a.getUTCDate()}${a.getUTCMonth() !== b.getUTCMonth() ? ' de ' + MESES[a.getUTCMonth()] : ''} al ${b.getUTCDate()} de ${MESES[b.getUTCMonth()]}`; };

// ---------- Modo oscuro: se recuerda en cada móvil ----------
let TEMA = document.documentElement.dataset.tema === 'oscuro';
const botonOpciones = () => '<button id="opciones" aria-label="Opciones">⚙️</button>';
function cambiarTema() {
  TEMA = !TEMA; guardado.poner('tema', TEMA ? 'oscuro' : 'claro');
  document.documentElement.dataset.tema = TEMA ? 'oscuro' : 'claro';
  document.querySelector('meta[name=theme-color]').content = TEMA ? '#17101b' : '#32173a';
}
const TAMANOS = [['peq', 'Pequeño'], ['normal', 'Normal'], ['grande', 'Grande'], ['max', 'Enorme']];
function cambiarTamano(t) { guardado.poner('tam', t); document.documentElement.dataset.tam = t; }
// Todo lo que antes ocupaba la barra de arriba: tamaño, colores, recordatorios y datos
function opciones() {
  const dentro = S.d && app.className === 'dentro', tam = document.documentElement.dataset.tam || 'normal';
  const fila = (id, emoji, titulo, texto) => `<button class="opcion" id="${id}"><i>${emoji}</i><span><b>${titulo}</b>${texto}</span><em>›</em></button>`;
  const v = ventana(`<h2>Opciones</h2><p class="rotulo" id="rt">Tamaño</p><div class="tamanos" role="group" aria-labelledby="rt">${TAMANOS.map(([k, n]) => `<button data-tam="${k}" aria-pressed="${k === tam}"><b aria-hidden="true">A</b>${n}</button>`).join('')}</div>
  <p class="rotulo" id="rc">Colores</p><div class="tamanos dosop" role="group" aria-labelledby="rc"><button data-luz="" aria-pressed="${!TEMA}">☀️ Claro</button><button data-luz="1" aria-pressed="${TEMA}">🌙 Oscuro</button></div>
  ${dentro ? `<div class="filas">${fila('actual', '🔄', 'Actualizar', 'Trae los últimos cambios')}${haySup() ? fila('misup', '💊', 'Mis suplementos', 'Qué tomas y cómo tomarlo') : ''}${fila('campana', '🔔', 'Recordatorios', 'Menú publicado y lo que quieras')}${fila('micasa', sois('👤', '🏠'), miSitio(), S.d.amigo ? 'Datos, plan y código de amigo' : 'Datos, alergias y platos')}${hayCuest() ? fila('micuest', '📝', 'Mi cuestionario', 'Cambia tus respuestas de salud') : ''}${fila('otuto', '🎓', 'Tutorial', 'Qué hacer cada día y cómo pedir tu menú')}${fila('onoved', '✨', 'Novedades', 'Qué ha cambiado en la app')}${S.d.ideas ? fila('ideas', '💡', 'Ideas y errores', 'Ayúdame a mejorar la app') : ''}</div>` : ''}`, 'opcs');
  const marca = (s, b) => v.querySelectorAll(s).forEach(x => x.setAttribute('aria-pressed', x === b));
  v.querySelectorAll('[data-tam]').forEach(b => b.onclick = () => { cambiarTamano(b.dataset.tam); marca('[data-tam]', b); });
  v.querySelectorAll('[data-luz]').forEach(b => b.onclick = () => { if (!!b.dataset.luz !== TEMA) cambiarTema(); marca('[data-luz]', b); });
  const al = (id, fn) => { const b = v.querySelector(id); if (b) b.onclick = fn; };
  al('#actual', () => conBoton(v.querySelector('#actual'), async () => {
    recibir(await pedir({a: 'datos'}));
    if (!v.open || !S.d) return;
    irAHoy(); v.close(); pintar(); scrollTo(0, 0); toast('Todo al día.', true);
  }));
  al('#misup', () => { v.close(); irA('suplementos'); }); al('#campana', () => { v.close(); irA('avisos'); }); al('#micasa', () => { v.close(); miCasa(); }); al('#micuest', () => { v.close(); cuestionario(true); }); al('#otuto', () => verTutorial()); al('#onoved', () => verNovedades(true)); al('#ideas', () => verIdeas());
}

// ---------- Estado ----------
const S = {t: guardado.leer('t'), d: null, vista: 'menu', semana: 0, dia: 0, ticks: guardado.leer('ticks') || {}, desfase: 0, cargado: 0, persona: '1', hist: null, sub: 'despensa', fecha: null, borr: {}, abre: {comidas: true}, entreno: null, peso: false, ir: Q.get('ir')};
let CONFIG = guardado.leer('config') || {nombre: 'Mi Menú Organizado', platos: [], whatsapp: ''};

function recibir(r) {
  S.d = {...S.d, ...r};
  S.desfase = r.ahora - Date.now();
  if (r.config) ponerConfig(r.config);
  if (r.semanas) S.cargado = Date.now();
  guardado.poner('datos', S.d);
  if (!USO.antes) contarUso();
}
function ponerConfig({base, ...c}) { if (base) BASE = base; CONFIG = c; guardado.poner('config', c); document.title = c.nombre; }
function irAHoy() {
  S.hist = null;
  const hoy = S.hoy = hoyISO();
  // «lunes» es el primer día de cada menú, que puede ser cualquier día de la semana
  const i = S.d.semanas.reduce((a, s, n) => s.lunes <= hoy ? n : a, -1);
  S.semana = Math.max(0, i);
  S.dia = i < 0 ? 0 : Math.min(6, Math.round((fechaDe(hoy, 0) - fechaDe(S.d.semanas[i].lunes, 0)) / 864e5));
  // Si viene del aviso «Ya tienes tu menú», se abre el último publicado
  if (S.ultimo && S.d.semanas.length && S.d.semanas.at(-1).lunes > hoy) { S.semana = S.d.semanas.length - 1; S.dia = 0; }
}
function salir(motivo) { cerrarVentana(); S.idea = null; S.saltado = false; S.rango = 7; S.novedades = false; S.quien = null; S.reparto = false; S.abierta = null; S.entreno = null; S.ses = undefined; S.subE = S.diaE = S.ejer = S.cross = S.marcaV = null; S.marcaF = false; S.peso = false; S.t = null; S.d = null; S.platos = null; S.ticks = {}; S.hist = null; S.borr = {}; S.persona = '1'; guardado.borrar(); entrada(typeof motivo === 'string' ? motivo : ''); }

// Si la app se queda abierta y cambia el día, vuelve a hoy. No interrumpe si estás leyendo, escribiendo o en otra pantalla
function diarioSinGuardar() {
  const k = S.persona + S.fecha, b = S.borr[k];
  if (!b || !S.fecha) return false;
  delete S.borr[k]; const limpio = JSON.stringify(borrador()); S.borr[k] = b;
  return JSON.stringify(b) !== limpio;
}
function cambiaDia() { // solo lo que se recuerda, sin pintar
  if (!S.d || S.hoy === hoyISO() || S.hist) return false;
  irAHoy();
  if (!diarioSinGuardar()) S.fecha = null;
  return true;
}
function diaNuevo(vuelve) {
  if (!S.d || S.hoy === hoyISO() || S.hist || app.className !== 'dentro' || document.hidden || document.querySelector('dialog[open]') || !$('nav [aria-current]')) return;
  // Con el diario a medias no se mueve: solo pasa a decir «Ayer»
  if (S.vista === 'diario' && diarioSinGuardar()) { $('.fecha h1').textContent = cabecDia(S.fecha); return; }
  if ($('#vista form :focus') || !vuelve && $('details[open]')) return;
  S.abierta = null;
  if (cambiaDia() && ['menu', 'compra', 'diario'].includes(S.vista)) { pintar(); scrollTo(0, 0); }
}
setInterval(diaNuevo, 30000);

// ---------- Entrada ----------
function entrada(motivo) {
  app.className = 'entrada';
  app.innerHTML = `${botonOpciones()}<img src="logo.png" alt="" class="logazo"><h1>${esc(CONFIG.nombre)}</h1>
  ${motivo ? `<p class="nota">${esc(motivo)}</p>` : '<p>Tu semana ya está decidida.</p>'}
  <form id="entrar"><label>Usuario<input name="usuario" value="${esc(guardado.leer('usuario') || '')}" required autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false"></label>
  <label>PIN<input name="pin" type="password" inputmode="numeric" required maxlength="6" autocomplete="current-password"></label>
  <button class="boton">Entrar</button></form>
  <button class="boton claro" id="nuevo">Quiero empezar: darme de alta</button>
  ${CONFIG.whatsapp ? `<p><a href="https://wa.me/${esc(CONFIG.whatsapp)}" target="_blank" rel="noopener">¿No puedes entrar? Escríbeme</a></p>` : ''}`;
  $('#entrar').onsubmit = e => {
    e.preventDefault();
    const f = e.target;
    conBoton(f.querySelector('button'), async () => {
      const r = await pedir({a: 'entrar', usuario: f.usuario.value, pin: f.pin.value});
      S.t = r.t; guardado.poner('t', r.t); guardado.poner('usuario', f.usuario.value.trim()); olvidarMovilAjeno(); navigator.storage?.persist?.(); delete r.t;
      recibir(r); irAHoy(); S.vista = destino(); pintar(); alEntrar();
    });
  };
  $('#nuevo').onclick = () => asistente(null);
  $('#opciones').onclick = opciones;
}

// ---------- Marco con las pestañas ----------
const pestanas = () => nutri() ? PESTANAS_NUTRI : PESTANAS;
function destino() { const v = S.ir; S.ir = null; if (v === 'publicado') { S.ultimo = true; irAHoy(); return 'menu'; } return pestanas().some(p => p[0] === v) ? v : 'menu'; } // la pantalla que pide un recordatorio
function irA(v, sub) { S.abierta = null; if (v !== S.vista) { S.diaE = S.ejer = S.marcaV = null; S.marcaF = false; } S.vista = v; if (sub) S.sub = sub; S.hist = null; cambiaDia(); pintar(); scrollTo(0, 0); }
function pintar() {
  if (faltaCuest()) return cuestionario(); // hasta que no lo acaba, no sigue
  app.className = 'dentro';
  app.innerHTML = `<header><img src="logo.png" alt=""><p>Hola, ${esc(pila(S.d.nombre))}</p><button id="ayudar" aria-label="Ayuda">💬</button>${botonOpciones()}</header>
  <main id="vista"></main>
  <nav>${pestanas().map(p => `<button data-v="${p[0]}" ${S.vista === p[0] ? 'aria-current="page"' : ''}><i>${p[1]}</i>${p[2]}</button>`).join('')}</nav>`;
  $$('nav button').forEach(b => b.onclick = () => irA(b.dataset.v));
  $('#ayudar').onclick = () => abrirAyuda();
  $('#opciones').onclick = opciones;
  ({menu: verMenu, compra: verCompra, despensa: verApuntes, observaciones: verApuntes, diario: verDiario, progreso: verProgreso, entrenos: verEntrenos, avisos: verAvisos, suplementos: verSuplementos})[S.vista]();
  if (S.d.sustituir) cargarPlatos().catch(() => {}); // si falla, se vuelve a pedir al sustituir
}
function selectorSemana() {
  if (S.d.semanas.length < 2) return '';
  return `<div class="semanas">${S.d.semanas.map((s, i) => `<button data-s="${i}" aria-pressed="${i === S.semana}">${s.lunes > hoyISO() ? 'La que viene' : 'Esta semana'}</button>`).join('')}</div>`;
}
function activarSemanas() {
  $$('.semanas [data-s]').forEach(b => b.onclick = () => {
    const s = Number(b.dataset.s);
    S.ultimo = false; irAHoy();
    if (s !== S.semana) { S.semana = s; S.dia = 0; }
    pintar();
  });
}
function selectorPersona() {
  const g = S.d.seguimiento?.personas || [];
  if (!g.some(p => p.n === S.persona)) S.persona = '1';
  return g.length < 2 ? '' : `<div class="semanas personas">${g.map(p => `<button data-p="${esc(p.n)}" aria-pressed="${p.n === S.persona}">${esc(p.nombre || 'Persona ' + p.n)}</button>`).join('')}</div>`;
}
function activarPersonas(fn) { $$('.personas button').forEach(b => b.onclick = () => { S.persona = b.dataset.p; S.diaE = S.ejer = S.marcaV = null; fn(); }); }
const deQuien = () => S.d.seguimiento.personas.length > 1 ? yo().nombre || 'Persona ' + S.persona : ''; // con varias personas, para no apuntar en la de otra
const yo = () => S.d.seguimiento.personas.find(p => p.n === S.persona) || {};
const sinMenu = () => `<div class="vacio"><i>🍳</i><h2>Tu menú está en camino</h2><p>En cuanto lo publique, lo verás aquí.</p>${S.d.plan?.espera ? '<p>Tu plan no empieza a contar hasta entonces.</p>' : ''}</div>`;

// ---------- Menú: el día en grande y la semana en miniatura ----------
function verMenu() {
  const sem = semanaVista(), hay = S.d.historial?.length, abrir = () => { const b = $('#anteriores'); if (b) b.onclick = verHistorial; };
  if (!sem) { $('#vista').innerHTML = (nutri() ? selectorPersona() : '') + tarjetaFaltan() + sinMenu() + (hay ? '<button class="boton claro" id="anteriores">Ver semanas anteriores</button>' : '') + tarjetaPedir(); abrir(); activarPedir(); activarFaltan(); activarPersonas(verMenu); return; }
  const hoy = hoyISO();
  $('#vista').innerHTML = `${S.hist ? '<button class="volver">← Semanas anteriores</button>' : selectorSemana()}${nutri() ? selectorPersona() : ''}${tarjetaFaltan()}${sem.nota ? `<p class="nota"><b>Nota para ti</b>${esc(sem.nota)}</p>` : ''}<section id="grande" aria-live="polite"></section>
  <h2 class="titulillo">Toda la semana <small>${rango(sem.lunes)}</small></h2>
  <div class="tira" tabindex="-1">${sem.dias.map((d, i) => {
    const f = fechaDe(sem.lunes, i), esHoy = f.toISOString().slice(0, 10) === hoy;
    return `<button class="mini" data-d="${i}" aria-label="${diaDe(f)} ${f.getUTCDate()}${esHoy ? ', hoy' : ''}"><b>${esHoy ? 'Hoy' : diaDe(f).slice(0, 3)}</b><span class="num">${f.getUTCDate()}</span>${d.map(c => `<span class="linea"><i>${esc(c.emoji || '🍽️')}</i>${esc(nombrePlato(c))}</span>`).join('')}</button>`;
  }).join('')}</div><div id="semacros">${tablaMacros(sem)}</div>${!S.hist && hay ? '<button class="boton claro" id="anteriores">Ver semanas anteriores</button>' : ''}${S.hist ? '' : tarjetaPedir()}${accesoSup()}`;
  abrir(); activarPedir(); activarFaltan();
  if (S.hist) $('.volver').onclick = verHistorial;
  activarPersonas(verMenu);
  $$('.mini').forEach(b => b.onclick = () => { S.dia = Number(b.dataset.d); S.abierta = null; verDia(true); });
  activarSemanas();
  verDia(false);
}
// Al final de Menú y de Compra, mientras se pueda pedir el siguiente menú
function tarjetaPedir() {
  const c = S.d.cierre;
  if (S.d.pedido || !c.abierto || c.limite && c.limite <= ahora()) return '';
  return `<button class="pide"><i>🥕</i><span><b>¿Pides tu próximo menú?</b>${c.limite ? `Tienes hasta ${esc(c.texto || CONFIG.cierreTexto)}.` : 'Cuéntame qué tienes en la despensa.'}</span><em>›</em></button>`;
}
function activarPedir() { const b = $('.pide:not(#faltan)'); if (b) b.onclick = () => irA('despensa', 'despensa'); }
// En Nutrición, sin estos datos no se pueden calcular las calorías: por ejemplo, si vienes de Organización
function tarjetaFaltan() {
  if (!nutri() || S.hist || yo().kcal) return '';
  if (yo().espera) return '<p class="nota"><b>Estoy revisando tus datos</b>En cuanto confirme tu objetivo, verás aquí tu objetivo de calorías.</p>';
  const p = S.d.casa.personas[S.d.seguimiento.personas.findIndex(x => x.n === S.persona)] || {};
  const l = [['peso', 'peso'], ['altura', 'altura'], ['genero', 'género'], ['objetivo', 'objetivo'], ['actividad', 'nivel de actividad']].filter(([k]) => !p[k]).map(x => x[1]);
  return l.length ? `<button class="pide" id="faltan"><i>📏</i><span><b>${l.length > 1 ? 'Me faltan datos' : 'Me falta un dato'}</b>Para calcular tus calorías: ${l.length > 1 ? l.slice(0, -1).join(', ') + ' y ' : ''}${l[l.length - 1]}.</span><em>›</em></button>` : '';
}
function activarFaltan() { const b = $('#faltan'); if (b) b.onclick = () => { asistente(S.d.casa, 1); scrollTo(0, 0); }; }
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
  const suyo = !S.hist && yo().kcal && yo().objetivo ? `<p class="meta">🎯 ${esc([deQuien(), yo().objetivo].filter(Boolean).join(': '))}</p>` : '';
  if (t) return suyo + tarjetaMacros(t, meta);
  return !S.hist && yo().kcal ? `${suyo}<p class="meta">Tu objetivo de cada día</p>${tarjetaMacros(yo())}` : '';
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
// 👍 y 👎: una opinión por plato, vale para todos los menús
const votable = c => !!S.d.opiniones && !!c.plato && !c.revision && !c.revisar && !esLibre(c);
const claveVoto = t => plano(t).replace(/\s+/g, ' '), votoDe = t => (S.d.opiniones.find(x => x[0] === claveVoto(t)) || [])[1] || '';
const botonesVoto = (c, ix) => votable(c) ? `<span class="votos">${[['si', '👍', 'Me gusta'], ['no', '👎', 'No me gusta']].map(([v, e, t]) => `<button class="voto" data-voto="${v}" data-ix="${ix}" aria-label="${t}: ${esc(c.plato)}" aria-pressed="${votoDe(c.plato) === v}">${e}</button>`).join('')}</span>` : '';
let turnoVoto = 0;
function activarVotos(dia) {
  const pinta = () => { if (S.d) $$('.voto').forEach(b => { const m = dia[b.dataset.ix]; if (m) b.setAttribute('aria-pressed', votoDe(m.plato) === b.dataset.voto); }); };
  $$('.voto').forEach(b => b.onclick = async e => {
    e.preventDefault(); e.stopPropagation(); // va dentro de la tarjeta: no la abre ni la cierra
    const plato = dia[b.dataset.ix].plato, antes = votoDe(plato), voto = antes === b.dataset.voto ? '' : b.dataset.voto, turno = ++turnoVoto, k = claveVoto(plato);
    const pon = v => { S.d.opiniones = S.d.opiniones.filter(x => x[0] !== k).concat(v ? [[k, v]] : []); pinta(); };
    pon(voto);
    try {
      const r = await pedir({a: 'opinar', plato, voto});
      if (!S.d) return;
      if (turno === turnoVoto) S.d.opiniones = r.opiniones;
      guardado.poner('datos', S.d);
      toast(voto === 'si' ? 'Apuntado: te gusta. Lo tendré en cuenta.' : voto === 'no' ? 'Apuntado: procuraré no repetirlo.' : 'Opinión quitada.', true);
    } catch (x) { if (S.d && votoDe(plato) === voto) pon(antes); toast(x.message); }
  });
}
const nombrePlato = c => c.revision ? 'Elige otro plato' : c.plato;
function verDia(mover) {
  const sem = semanaVista(), f = fechaDe(sem.lunes, S.dia), g = $('#grande');
  const esHoy = f.toISOString().slice(0, 10) === hoyISO(), diaN = (f.getUTCDay() + 6) % 7 + 1, comidasDia = sem.dias[S.dia].map(c => c.comida);
  g.innerHTML = `<h1>${esHoy ? '<em>Hoy</em> ' : ''}${diaDe(f)} ${f.getUTCDate()}</h1>
  ${nutri() ? cabeceraMacros(sem, (sem.totales?.[S.dia] || []).find(t => t.n === S.persona), S.hist || sem.dias[S.dia].some(c => /^(libre|fuera de casa)/i.test(c.plato)) ? null : yo()) : ''}
  ${suplesSueltos(diaN, comidasDia, true)}${sem.dias[S.dia].map((c, ix) => {
    const rac = (c.raciones || []).find(x => x.n === S.persona), mas = c.ingredientes || c.receta || rac?.cant || c.cambio || c.revision;
    const lista = rac ? rac.cant.split(/[,;](?!\d)/) : c.ingredientes.split(nutri() ? /\.\s+/ : /,(?!\d)/);
    const cab = `<span class="plato"><i>${esc(c.revision ? '🍽️' : c.emoji || '🍽️')}</i></span><span class="que"><small>${esc(c.comida)}${c.minutos ? ` · ${esc(c.minutos)} min` : ''}${rac ? ` · ${num(rac.kcal, 0)} kcal` : ''}${marcaMesa(c)}</small><strong>${esc(nombrePlato(c))}</strong>${c.cambio ? '<small class="marca">🔁 Cambiado por ti</small>' : ''}${queVerduras(c)}${avisoRevisar(c)}</span>`, dejar = c.revisar && !S.hist ? `<button class="otra deja" data-ok="${ix}">✓ Sin problema<span class="oculto"> con ${esc(c.plato)}</span></button>` : '', cambia = cambiable(c) ? `<button class="otra" data-entero="${ix}">🔄 ${c.revision ? 'Elegir otro' : 'Sustituir'}<span class="oculto"> ${esc(c.comida)}</span></button>` : '', acc = cambia || dejar || votable(c) ? `<span class="acciones">${dejar}${cambia}${botonesVoto(c, ix)}</span>` : '';
    return (mas ? `<details data-m="${ix}" ${S.abierta === c.comida ? 'open' : ''}><summary>${cab}<span class="ver">${nutri() ? 'Ver' : 'Receta'}</span>${acc}</summary><div class="receta">${avisoCambio(c)}${panelMesa(c)}${listaSustituible(c, lista)}${repartoMesa(c)}${rac ? `<p class="mini-macros">${num(rac.p, 0)} g proteínas, ${num(rac.h, 0)} g hidratos, ${num(rac.g, 0)} g grasas</p>` : ''}${c.receta ? `<p>${esc(c.receta)}</p>${marcaMesa(c) && /\d/.test(c.receta) ? '<p class="aviso2">La receta está escrita para toda la casa: usa las cantidades de arriba.</p>' : ''}` : ''}${c.visto && !S.hist ? `<p class="visto">👌 Dijiste que sin problema. <button data-nook="${ix}">Avísame otra vez</button></p>` : ''}</div></details>` : `<div class="fila">${cab}${acc}</div>`) + suplesDe(diaN, c.comida);
  }).join('') || '<p>Este día no tiene comidas.</p>'}${suplesSueltos(diaN, comidasDia, false)}`;
  activarSustituir(sem.dias[S.dia]); activarVotos(sem.dias[S.dia]); activarVisto(sem.dias[S.dia]); activarSuples(); activarMesa(sem.dias[S.dia]);
  $$('#grande > details').forEach(d => d.ontoggle = () => { const n = sem.dias[S.dia][d.dataset.m].comida; if (d.open) S.abierta = n; else if (S.abierta === n) S.abierta = null; });
  g.classList.remove('entra'); void g.offsetWidth; if (mover) g.classList.add('entra');
  $$('.mini').forEach((b, i) => b.setAttribute('aria-pressed', i === S.dia));
  const tira = $('.tira'), m = $$('.mini')[S.dia];
  tira.scrollTo({left: m.offsetLeft - (tira.clientWidth - m.clientWidth) / 2, behavior: mover && !matchMedia('(prefers-reduced-motion:reduce)').matches ? 'smooth' : 'auto'});
  if (mover && g.getBoundingClientRect().top < 0) scrollTo({top: 0, behavior: 'smooth'});
}

// ---------- Lista de la compra ----------
const avisoProducto = x => { const c = S.semana >= 0 && vetosCasa(), l = c ? SUST.revisarProducto(c, x.producto).etiqueta : []; return l.length ? `<em class="eti">🏷️ Etiqueta: sin ${esc(l.map(bonito).join(' ni '))}</em>` : ''; };
const tachado = x => S.ticks[x.id] ?? x.ok;
function verCompra() {
  const sem = S.d.semanas[S.semana];
  if (!sem) { $('#vista').innerHTML = sinMenu() + tarjetaPedir(); activarPedir(); return; }
  if (!sem.compra.length) { $('#vista').innerHTML = `${selectorSemana()}<h1 class="tit">Lista de la compra</h1><div class="vacio"><i>🛒</i><h2>Este menú no tiene lista</h2><p>No hay nada apuntado para comprar.</p></div>${tarjetaPedir()}`; activarPedir(); activarSemanas(); return; }
  const secciones = [...new Set(sem.compra.map(x => x.seccion))];
  $('#vista').innerHTML = `${selectorSemana()}<h1 class="tit">Lista de la compra</h1>
  <div class="avance"><p id="cuantos"></p><div><span id="barra"></span></div></div>
  ${secciones.map(s => `<section class="grupo"><h2>${esc(s)}</h2>${sem.compra.filter(x => x.seccion === s).map(x =>
    `<label class="item"><input type="checkbox" data-id="${esc(x.id)}" ${tachado(x) ? 'checked' : ''}><i>${esc(x.emoji || '🛒')}</i><span>${esc(x.producto)}${llevaGenerico(x.producto)}${avisoProducto(x)}</span><small>${esc(x.cantidad)}</small></label>`).join('')}</section>`).join('')}${tarjetaPedir()}`;
  activarPedir();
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
    if (mandando || !S.t || !Object.keys(lote).length) return;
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
  ${c.abierto ? (S.d.pedido ? '<p class="hecho">✅ Menú pedido. Puedes seguir apuntando hasta el cierre.</p>' : '<button class="boton verde" id="pedir">Ya está todo: pedir mi menú</button>') : ''}${d ? '' : seccionPreferidos() + seccionGustos()}`;
  if (!d) activarGustos();
  $$('.sub button').forEach(b => b.onclick = () => { S.sub = b.dataset.q; verApuntes(); });
  if ($('#pedir')) $('#pedir').onclick = repasar;
  const f = $('#nuevo');
  if (f) {
    $$('#nuevo .chip').forEach(b => b.onclick = () => { f.texto.value = d ? b.textContent.replace(/^\S+\s/, '') : b.textContent; (d ? f.cantidad : f.texto).focus(); });
    f.onsubmit = e => { e.preventDefault(); cambiarApuntes(f.querySelector('.boton'), {a: 'anadir', texto: f.texto.value, cantidad: f.cantidad?.value}); };
  }
  $$('.apuntes button').forEach(b => b.onclick = () => cambiarApuntes(b, {a: 'quitar', id: b.dataset.id}));
  reloj();
}
// Antes de pedir el menú: todo lo apuntado, para confirmar o volver a por lo que falte
function repasar() {
  const suelto = ['#nuevo', '#prefe', '#gusto'].map(s => $(s)?.texto).find(x => x && x.value.trim());
  if (suelto) { suelto.focus(); return toast('Has escrito algo sin añadirlo. Pulsa «Añadir» o bórralo.'); }
  const {despensa: de, observaciones: ob, casa, cierre: c} = S.d, gustos = [['💚', 'Preferidos', casa.preferidos], ['🚫', sois('No me gusta', 'No nos gusta'), casa.no_comen]].filter(x => trocear(x[2]).length);
  const bloque = (emoji, titulo, l, nada, mas = '') => `<section class="${l.length ? '' : 'falta'}"><h3>${emoji} ${titulo}</h3>${l.length ? `<ul>${l.map(x => `<li>${esc(x.texto)}${x.cantidad ? ` <small>${esc(x.cantidad)}</small>` : ''}</li>`).join('')}</ul>` : `<p>⚠️ ${nada}</p>`}${mas}</section>`;
  const v = ventana(`<h2>¿Está todo?</h2><p>Repasa lo que has apuntado${c.semana ? ` para el menú que empieza el ${diaDe(fechaDe(c.semana, 0)).toLowerCase()} ${fechaDe(c.semana, 0).getUTCDate()}` : ''}.</p>
  ${bloque('🥕', 'Despensa', de, 'No has apuntado nada por gastar.')}
  ${bloque('✏️', 'Observaciones', ob, 'No has apuntado ninguna.', gustos.map(([e, t, x]) => `<p class="tus">${e} <b>${t}:</b> ${esc(trocear(x).join(', '))}</p>`).join(''))}
  <div class="pie"><button class="boton verde" id="confirma">✓ Todo bien, pedir mi menú</button><p>Me falta añadir algo en:</p><div class="dos"><button class="boton claro" data-falta="despensa">🥕 Despensa</button><button class="boton claro" data-falta="observaciones">✏️ Observaciones</button></div></div>`, 'repaso');
  v.querySelectorAll('[data-falta]').forEach(b => b.onclick = () => { const q = b.dataset.falta; v.close(); irA(nutri() ? 'despensa' : q, q); });
  v.querySelector('#confirma').onclick = e => conBoton(e.target, async () => {
    try { recibir(await pedir({a: 'pedir'})); } finally { cerrarVentana(); } // cerrada, para que el aviso no quede tapado
    if ($('#reloj')) verApuntes();
    toast('¡Pedido! Ya lo tengo apuntado.', true);
  });
}
function cambiarApuntes(b, cuerpo) {
  const vista = S.vista;
  conBoton(b, async () => { recibir(await pedir({...cuerpo, tipo: nutri() ? S.sub : vista})); if (S.vista === vista && $('#reloj')) verApuntes(); });
}
// Preferidos y lo que no gusta se pueden cambiar siempre, aunque la despensa esté cerrada
function seccionPreferidos() {
  if (S.d.casa.preferidos === undefined) return ''; // la hoja aún no tiene la columna
  const l = trocear(S.d.casa.preferidos), c = contextoCasa(), no = c ? l.filter(x => SUST.vetadoEnTexto(c, x).length) : [];
  return `<section class="grupo gustos"><h2>Alimentos preferidos</h2><p>Los tengo en cuenta en tus menús. Se quedan guardados para las próximas semanas.</p>
  <div class="chips">${l.map(x => `<span class="chip">💚 ${esc(x)}<button data-pf="${esc(x)}" aria-label="Quitar ${esc(x)}">✕</button></span>`).join('')}</div>${no.length ? `<p class="veto duda">${esc(no.join(', '))}: no ${no.length > 1 ? 'saldrán' : 'saldrá'} en tu menú, por tus alergias o por «Lo que no me gusta».</p>` : ''}
  <form id="prefe" class="dos anade"><label>Alimento<input name="texto" required maxlength="60" placeholder="Salmón" list="alis" autocomplete="off"></label><button class="boton">Añadir</button></form></section>`;
}
function seccionGustos() {
  const l = trocear(S.d.casa.no_comen);
  return `<section class="grupo gustos"><h2>Lo que no me gusta</h2><p>No saldrá en tus menús ni al sustituir. Las alergias van en ${miSitio()}.</p>
  <div class="chips">${l.map(x => `<span class="chip">${esc(x)}<button data-g="${esc(x)}" aria-label="Quitar ${esc(x)}">✕</button></span>`).join('')}</div>
  <form id="gusto" class="dos anade"><label>Alimento o comida<input name="texto" required maxlength="60" placeholder="Coliflor" list="alis" autocomplete="off"></label><button class="boton">Añadir</button></form><datalist id="alis">${(S.d.sustituir?.alimentos || []).map(x => `<option value="${esc(x.n)}">`).join('')}</datalist><div id="vetoG" aria-live="polite">${estadoVeto(S.d.casa.no_comen, false)}</div></section>`;
}
function activarGustos() {
  $('#gusto').texto.oninput = e => { $('#vetoG').innerHTML = estadoVeto(e.target.value.trim() ? e.target.value : S.d.casa.no_comen, false); };
  const cambiar = (b, cuerpo, a = 'gusto') => conBoton(b, async () => { recibir(await pedir({a, ...cuerpo})); if ($('#gusto')) { const y = scrollY; verApuntes(); scrollTo(0, y); } });
  $('#gusto').onsubmit = e => { e.preventDefault(); cambiar(e.target.querySelector('.boton'), {texto: e.target.texto.value}); };
  $$('[data-g]').forEach(b => b.onclick = () => cambiar(b, {texto: b.dataset.g, quitar: true}));
  if ($('#prefe')) $('#prefe').onsubmit = e => { e.preventDefault(); cambiar(e.target.querySelector('.boton'), {texto: e.target.texto.value}, 'preferido'); };
  $$('[data-pf]').forEach(b => b.onclick = () => cambiar(b, {texto: b.dataset.pf, quitar: true}, 'preferido'));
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
  const plega = (k, titulo) => `<details class="grupo plega" data-a="${k}" ${S.abre[k] ? 'open' : ''}><summary><h2>${titulo}</h2><small></small></summary>`;
  const paso = (k, titulo, emoji, uni) => `<div class="paso"><span>${emoji} ${titulo}</span><button type="button" data-k="${k}" data-d="-1" aria-label="Menos ${titulo.toLowerCase()}">−</button><b>${b[k] === '' ? '–' : num(b[k], 2)}<small> ${uni}</small></b><button type="button" data-k="${k}" data-d="1" aria-label="Más ${titulo.toLowerCase()}">+</button></div>`;
  const nota10 = (k, titulo, emoji) => `<label class="desliza">${emoji} ${titulo} <output>${b[k] || '–'}</output><input type="range" name="${k}" min="1" max="10" value="${b[k] || 5}" class="${b[k] ? '' : 'vacia'}"></label>`;
  $('#vista').innerHTML = `${selectorPersona()}<div class="fecha"><button data-f="-1" aria-label="Día anterior" ${S.fecha <= sumaDias(hoy, -7) ? 'disabled' : ''}>‹</button><h1>${cabecDia(S.fecha)}</h1><button data-f="1" aria-label="Día siguiente" ${S.fecha === hoy ? 'disabled' : ''}>›</button></div>
  ${plega('comidas', '¿Qué comidas has hecho?')}${seg.comidas.map(c => { const m = dia.find(x => x.comida === c); return `<div class="comi"><i>${esc(m?.emoji || '🍽️')}</i><span><b>${esc(c)}</b>${m ? `<small>${esc(m.plato)}</small>` : ''}</span><button data-c="${esc(c)}" data-l="hechas" aria-pressed="${b.hechas.includes(c)}" aria-label="${esc(c)}: hecha">✓</button><button data-c="${esc(c)}" data-l="saltadas" aria-pressed="${b.saltadas.includes(c)}" aria-label="${esc(c)}: no hecha">✕</button></div>`; }).join('')}
  <label>¿Algo fuera del plan?<textarea name="fuera" rows="2" maxlength="300" placeholder="Un trozo de tarta, una cerveza">${esc(b.fuera)}</textarea></label></details>
  ${plega('agua', 'Agua, sueño y energía')}${paso('agua', 'Agua', '💧', 'l')}${paso('sueno', 'Sueño', '😴', 'h')}${nota10('calidad', 'Calidad del sueño', '🌙')}${nota10('energia', 'Energía', '⚡')}
  <label>👟 Pasos<input name="pasos" inputmode="numeric" maxlength="5" value="${esc(b.pasos)}" placeholder="7500"></label></details>
  ${plega('sienta', '¿Cómo te ha sentado?')}<div class="chips" id="mol">${MOLESTIAS.map(m => `<button type="button" class="chip alergia" data-v="${m}" aria-pressed="${trocear(b.molestias).includes(m)}">${m}</button>`).join('')}</div>
  <label>Otras molestias<input name="otras" maxlength="100" value="${esc(trocear(b.molestias).filter(m => !MOLESTIAS.includes(m)).join(', '))}"></label>
  ${yo().ciclo ? `<label>Ciclo<select name="ciclo"><option value="">Sin indicar</option>${[...new Set([...CICLO, b.ciclo])].filter(Boolean).map(c => `<option ${b.ciclo === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></label>` : ''}</details>
  <button class="boton" id="guardaDia">${guardado ? 'Guardar cambios' : 'Guardar el día'}${deQuien() ? ' de ' + esc(deQuien()) : ''}</button>
  <div class="dos accesos"><button class="boton claro" id="irEntreno">💪 Añadir entreno</button><button class="boton claro" id="irPeso">⚖️ Añadir registro de peso</button></div>`;
  $('#irEntreno').onclick = () => { S.entreno = S.fecha; irA('entrenos'); };
  $('#irPeso').onclick = () => { S.peso = true; irA('progreso'); };
  const resumen = () => { // lo apuntado se lee también con el apartado plegado
    const t = {comidas: `${b.hechas.length} de ${seg.comidas.length}`, agua: [b.agua !== '' && num(b.agua, 2) + ' l', b.sueno !== '' && num(b.sueno, 1) + ' h', b.energia && '⚡ ' + b.energia].filter(Boolean).join(', '), sienta: b.molestias ? trocear(b.molestias).length + ' ⚠️' : ''};
    $$('.plega').forEach(x => x.querySelector('summary small').textContent = t[x.dataset.a]);
  };
  $$('.plega').forEach(x => x.ontoggle = () => S.abre[x.dataset.a] = x.open);
  $('#vista').onclick = $('#vista').oninput = resumen; resumen();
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
  $('#guardaDia').onclick = e => { const k = S.persona + S.fecha, persona = S.persona, fecha = S.fecha, de = deQuien(); conBoton(e.target, async () => { recibir(await pedir({a: 'diario', persona, fecha, d: b})); delete S.borr[k]; toast(de ? `Día de ${de} guardado.` : 'Día guardado. ¡Bien hecho!', true); if (S.vista === 'diario' && $('#guardaDia')) quedarse(verDiario); }); };
}

// ---------- Entrenos, en los dos planes ----------
const lunesDe = f => sumaDias(f, -((fechaDe(f, 0).getUTCDay() + 6) % 7));
function curiosidad(kcal, min) { // una distinta cada semana, de la pestaña Curiosidades
  const l = CONFIG.curiosidades || [], turno = Math.round(Date.parse(lunesDe(hoyISO())) / 6048e5), vale = l.filter(c => c.medida === 'min' || kcal > 0);
  const c = l.length && (vale.includes(l[turno % l.length]) ? l[turno % l.length] : vale[turno % vale.length]);
  if (!c || !min) return '';
  const v = (c.medida === 'min' ? min : kcal) / c.cada, n = v >= 10 ? Math.round(v) : Math.round(v * 10) / 10;
  return c.texto.replace('{n}', num(n)).replace(/\{([^|{}]*)\|([^|{}]*)\}/g, (_, uno, varios) => n === 1 ? uno : varios);
}
function verEntrenos() {
  const seg = S.d.seguimiento;
  if (!seg) { $('#vista').innerHTML = '<p class="cargando">Cargando tus entrenos…</p>'; return; }
  if (S.entreno) S.subE = 'registro'; // viene del botón del diario
  const gim = S.d.gimnasio && typeof verRutina === 'function', cab = pestanasEntreno(), cross = hayCross();
  if (S.subE === 'marcas' && hayMarcas()) return verMarcas();
  if (gim && S.subE === 'rutina') return verRutina();
  if (gim && S.subE === 'ejercicios') return verEjercicios();
  const elige = selectorPersona(), hoy = hoyISO(), lunes = lunesDe(hoy), acts = CONFIG.actividades || [], meta = CONFIG.metaEntreno || 150;
  const mios = seg.entrenos.filter(x => x.n === S.persona), entre = (a, b) => mios.filter(x => x.fecha >= a && x.fecha <= b), suma = (l, k) => l.reduce((a, x) => a + Number(x[k] || 0), 0);
  const esta = entre(lunes, hoy).sort((a, b) => a.fecha < b.fecha ? 1 : -1), min = suma(esta, 'minutos'), kcal = suma(esta, 'kcal'), dato = curiosidad(kcal, min);
  const antes = [4, 3, 2, 1].map(k => { const l = sumaDias(lunes, -7 * k); return {l, m: suma(entre(l, sumaDias(l, 6)), 'minutos')}; }), top = Math.max(meta, ...antes.map(x => x.m));
  $('#vista').innerHTML = `${cab}${elige}<h1 class="tit">${deQuien() ? 'Entrenos de ' + esc(deQuien()) : 'Mis entrenos'}</h1>
  <section class="semana"><p>Esta semana</p><p class="cifra"><b>${num(min, 0)}</b> min <small>de ${num(meta, 0)}</small></p>
  <div class="barra" role="progressbar" aria-label="Minutos de esta semana" aria-valuemin="0" aria-valuemax="${meta}" aria-valuenow="${Math.min(min, meta)}"><span style="width:${Math.min(100, 100 * min / meta)}%"></span></div>
  <p class="dato">${dato ? `<i>💡</i><span>${esc(dato)}.</span>` : '<i>👟</i><span>Apunta tu primer entreno y te cuento a qué equivale.</span>'}</p>${min >= meta ? '<p class="logro">🎉 Meta de la semana cumplida</p>' : ''}</section>
  <div class="${cross ? 'dos anade' : ''}" id="botonesE" ${S.entreno || S.cross ? 'hidden' : ''}><button class="boton" id="abreEntreno">💪 Añadir<br>entreno</button>${cross ? '<button class="boton fuego" id="abreCross">🔥 CrossFit<br>e Hyrox</button>' : ''}</div>
  ${S.cross && cross ? `<div class="grupo" id="cross"></div>${desplegableMarca()}` : ''}
  <form id="entreno" class="grupo" ${S.entreno ? '' : 'hidden'}><h2>¿Qué has hecho?</h2><div id="acts"></div>
  <label>Día<select name="fecha">${[0, 1, 2, 3, 4, 5, 6, 7].map(k => sumaDias(hoy, -k)).map(f => `<option value="${f}" ${f === S.entreno ? 'selected' : ''}>${cabecDia(f)}</option>`).join('')}</select></label>
  <div class="dos"><label>Minutos<input name="minutos" inputmode="numeric" maxlength="3" required></label><label>Esfuerzo (1 a 10)<input name="intensidad" inputmode="numeric" maxlength="2"></label></div><p class="calc" id="calc" aria-live="polite"></p><button class="boton">Guardar entreno</button><button type="button" class="boton claro" id="cierraEntreno">Cancelar</button></form>
  <section class="grupo"><h2>Entrenos de esta semana</h2>${esta.map(x => `<div class="comi"><i>${esc(EMOJI_DISC[x.tipo] || acts.find(a => a.nombre === x.tipo)?.emoji || '💪')}</i><span><b>${esc(x.sesion || x.tipo)}</b><small>${x.sesion || x.esp ? esc([x.sesion && x.tipo, x.esp].filter(Boolean).join(', ')) + '<br>' : ''}${cabecDia(x.fecha)}, ${esc(x.minutos)} min${x.kcal ? `, unas ${num(x.kcal, 0)} kcal` : ''}</small></span><button data-e="${esc(x.id)}" data-f="${esc(x.fecha)}" aria-label="Quitar ${esc(x.sesion || x.tipo)}">✕</button></div>${detalleCross(x)}`).join('') || '<p>Todavía ninguno.</p>'}${nutri() && yo().get && esta.length ? '<p class="peq">Tu objetivo diario ya cuenta con tus entrenos: no hace falta comer más por ellos.</p>' : ''}</section>
  ${antes.some(x => x.m) ? `<section class="grupo"><h2>Semanas anteriores</h2><div class="barras">${antes.map(x => `<p><b>${num(x.m, 0)}</b><span style="height:${Math.round(90 * x.m / top)}px"></span><small>${fechaTxt(x.l)}</small></p>`).join('')}</div><p>Minutos por semana, desde cada lunes.</p></section>` : ''}`;
  activarPestanasEntreno();
  if (S.cross && cross) { pintarCross(); activarDesplegable(() => S.cross.d); }
  if (cross) $('#abreCross').onclick = abrirCross;
  activarPersonas(verEntrenos);
  const elegido = elegirActividad($('#acts'), () => { if (cross && /crossfit/i.test(elegido.act?.nombre || '')) return abrirCross(); calcula(); }), f0 = $('#entreno'), calcula = () => $('#calc').textContent = kcalTxt(elegido.esp?.met, f0.minutos.value);
  f0.minutos.oninput = calcula;
  const abrir = v => { S.entreno = v; $('#entreno').hidden = !v; $('#botonesE').hidden = !!v; if (v) $('#entreno').scrollIntoView({block: 'start'}); };
  $('#abreEntreno').onclick = () => abrir(hoy);
  $('#cierraEntreno').onclick = () => abrir(null);
  if (S.entreno) setTimeout(() => $('#entreno')?.scrollIntoView({block: 'start'}));
  $$('[data-e]').forEach(x => x.onclick = () => conBoton(x, async () => { recibir(await pedir({a: 'quitarEntreno', persona: S.persona, fecha: x.dataset.f, id: x.dataset.e})); if ($('#entreno')) { const y = scrollY; verEntrenos(); scrollTo(0, y); } }));
  $('#entreno').onsubmit = e => {
    e.preventDefault();
    const f = e.target, tipo = elegido.act?.nombre, esp = elegido.esp?.nombre || '';
    if (!tipo) return toast('Elige qué has hecho.');
    if (elegido.act.esp?.length && !elegido.esp) return toast('Elige cómo ha sido.');
    const de = deQuien();
    conBoton(f.querySelector('.boton'), async () => {
      recibir(await pedir({a: 'entreno', persona: S.persona, fecha: f.fecha.value, d: {tipo, esp, minutos: f.minutos.value, intensidad: f.intensidad.value}}));
      S.entreno = null; toast(de ? `Entreno de ${de} guardado.` : 'Entreno guardado. ¡Bien hecho!', true);
      if ($('#entreno')) { verEntrenos(); scrollTo(0, 0); }
    });
  };
}

// ---------- Recordatorios en el móvil ----------
const esIphone = /iPhone|iPad|iPod/.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
const instalada = () => matchMedia('(display-mode:standalone)').matches || navigator.standalone === true;
const puedeAvisar = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
const yoUsuario = () => String(guardado.leer('usuario') || '').toLowerCase();
async function suscripcion() {
  if (!puedeAvisar()) return null;
  const reg = await navigator.serviceWorker.getRegistration('./');
  return reg ? reg.pushManager.getSubscription() : null;
}
async function mandarMovil(sub, quitar) {
  const j = sub.toJSON();
  recibir(await pedir({a: 'movil', direccion: j.endpoint, clave: j.keys.p256dh, secreto: j.keys.auth, quitar: !!quitar}));
  guardado.poner('movil', quitar ? null : {quien: yoUsuario(), direccion: j.endpoint});
}
async function olvidarMovilAjeno() { // si entra otra casa en este móvil, no le llegan los avisos de la anterior
  try { const m = guardado.leer('movil'); if (m && m.quien !== yoUsuario()) { await (await suscripcion())?.unsubscribe(); guardado.poner('movil', null); } } catch { /* nada */ }
}
async function repasarMovil() { // el navegador puede cambiar la dirección del móvil con el tiempo
  try { const m = guardado.leer('movil'), s = m && m.quien === yoUsuario() && await suscripcion(); if (s && s.endpoint !== m.direccion) await mandarMovil(s); } catch { /* se intenta otro día */ }
}
async function activarMovil() {
  const permiso = await Notification.requestPermission(); // tiene que ir justo después del toque
  if (permiso !== 'granted') { verAvisos(); throw new Error('No has dado permiso para los avisos.'); }
  await navigator.serviceWorker.register('sw.js');
  const reg = await navigator.serviceWorker.ready, clave = Uint8Array.from(atob(CONFIG.clavePush.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
  let sub;
  try {
    const vieja = await reg.pushManager.getSubscription();
    if (vieja) await vieja.unsubscribe();
    sub = await reg.pushManager.subscribe({userVisibleOnly: true, applicationServerKey: clave});
  } catch { throw new Error('Tu móvil no ha podido activar los avisos. Prueba otra vez.'); }
  await mandarMovil(sub);
  const r = S.d.recordatorios; // la primera vez se encienden todos; luego cada quien quita los que quiera
  if (!r.menu && !r.diario && !r.peso) recibir(await pedir({a: 'avisos', d: {menu: true, diario: nutri(), peso: nutri() ? 'Semanal' : ''}}));
}
async function verAvisos() {
  const r = S.d.recordatorios, h = CONFIG.avisos || {};
  if (!r) { $('#vista').innerHTML = '<p class="cargando">Los recordatorios todavía no están disponibles.</p>'; return; }
  let sub = null;
  try { sub = await suscripcion(); } catch { /* sin avisos */ }
  if (S.vista !== 'avisos' || !$('#vista')) return;
  const activo = sub && r.moviles > 0 && Notification.permission === 'granted';
  const estado = activo ? '<p class="hecho">✅ Avisos activados en este móvil</p><button class="boton claro" id="prueba">Enviarme una prueba</button><button class="boton claro" id="apagar">Apagar en este móvil</button>'
    : esIphone && !instalada() ? '<p class="nota"><b>Primero, pon la app en tu pantalla de inicio</b>En Safari, toca Compartir y luego «Añadir a pantalla de inicio». Ábrela desde ahí y vuelve a ⚙️ Recordatorios.</p>'
    : !puedeAvisar() || !CONFIG.clavePush ? '<p class="nota"><b>Este navegador no permite avisos</b>Prueba con Chrome en Android o con Safari en iPhone, con iOS 16.4 o posterior.</p>'
    : Notification.permission === 'denied' ? '<p class="nota"><b>Los avisos están bloqueados</b>Actívalos en los ajustes del móvil, en las notificaciones de esta app, y vuelve aquí.</p>'
    : '<button class="boton verde" id="activar">🔔 Activar en este móvil</button>';
  const uno = (k, emoji, titulo, texto) => `<label class="item aviso"><i>${emoji}</i><span><b>${titulo}</b>${texto}</span><input type="checkbox" data-r="${k}" ${r[k] ? 'checked' : ''}></label>`;
  $('#vista').innerHTML = `<h1 class="tit">Recordatorios</h1>${estado}
  <section class="grupo"><h2>¿Qué te recuerdo?</h2>${r.publicado === undefined ? '' : uno('publicado', '🍽️', 'Menú publicado', 'En cuanto tengas tu menú nuevo.')}${uno('menu', '🥕', 'Pedir tu menú', `Unas ${num(h.menu || 24, 0)} horas antes de que cierre la despensa, si no lo has pedido.`)}
  ${nutri() ? uno('diario', '📒', 'Rellenar tu diario', `Cada día desde las ${h.diario ?? 21}:00, si aún no lo has hecho.`) : ''}<div class="aviso2"><p><i>⚖️</i><span><b>${sois('Pesarte', 'Pesaros')}</b>Por la mañana, cuando toque.</span></p><div class="chips">${[['', 'Nunca'], ['Semanal', 'Cada semana'], ['Quincenal', 'Cada 2 semanas'], ['Dos por semana', '2 veces por semana']].map(([v, t]) => `<button class="chip alergia" data-w="${v}" aria-pressed="${r.peso === v}">${t}</button>`).join('')}</div></div></section>`;
  const guardar = async d => { try { recibir(await pedir({a: 'avisos', d: {menu: r.menu, diario: r.diario, peso: r.peso, publicado: r.publicado, ...d}})); toast('Guardado.'); } catch (e) { toast(e.message); } if (S.vista === 'avisos') verAvisos(); };
  $$('[data-r]').forEach(x => x.onchange = () => guardar({[x.dataset.r]: x.checked}));
  $$('[data-w]').forEach(x => x.onclick = () => guardar({peso: x.dataset.w}));
  const boton = (id, fn) => { const b = $(id); if (b) b.onclick = () => conBoton(b, fn); };
  boton('#activar', async () => { await activarMovil(); if (S.vista === 'avisos') verAvisos(); toast('Listo. Mándate una prueba para verlo.'); });
  boton('#prueba', async () => { await pedir({a: 'prueba'}); toast('Enviado. Te llegará en unos segundos.'); });
  boton('#apagar', async () => { await mandarMovil(sub, true); await sub.unsubscribe(); if (S.vista === 'avisos') verAvisos(); });
}
if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', e => { if (!e.data?.ir) return; S.ir = e.data.ir; if (S.d && app.className === 'dentro') { const nuevo = S.ir === 'publicado'; irA(destino(), 'despensa'); if (nuevo) { refrescando = false; refrescar(); } } });

// ---------- Progreso en Nutrición y Peso en Organización ----------
function pesosCasa() { // en Organización, el último peso de cada uno, para ver a quién le falta
  const g = S.d.seguimiento.personas;
  if (nutri() || g.length < 2) return '';
  return `<section class="grupo"><h2>Toda la casa</h2>${g.map(p => { const u = S.d.seguimiento.medidas.filter(m => m.n === p.n && m.peso).at(-1); return `<button class="opcion" data-de="${esc(p.n)}"><span><b>${esc(p.nombre || 'Persona ' + p.n)}</b>${u ? 'Apuntado el ' + fechaTxt(u.fecha) : p.peso ? 'El que pusiste en tus datos' : 'Sin apuntar'}</span><strong>${u || p.peso ? num(u ? u.peso : p.peso) + ' kg' : '–'}</strong></button>`; }).join('')}</section>`;
}
function verProgreso() {
  const p = yo(), seg = S.d.seguimiento, med = seg.medidas.filter(m => m.n === S.persona), pesos = med.filter(m => m.peso), ult = pesos.at(-1), pri = pesos[0], rango = S.rango === 28 ? 28 : 7, desde = sumaDias(hoyISO(), 1 - rango), delMes = pesos.filter(m => m.fecha >= desde);
  const sem = seg.diario.filter(x => x.n === S.persona && x.fecha >= desde), ent = seg.entrenos.filter(x => x.n === S.persona && x.fecha >= desde);
  const media = k => { const v = sem.map(x => x[k]).filter(Boolean).map(Number); return v.length ? num(v.reduce((a, c) => a + c, 0) / v.length) : '–'; };
  const h = sem.reduce((a, x) => a + x.hechas.length, 0), t = h + sem.reduce((a, x) => a + x.saltadas.length, 0), cambio = ult ? ult.peso - pri.peso : 0;
  const graf = (k, titulo, uni) => { const v = med.filter(m => m[k]); return v.length > 1 ? `<section class="grupo"><h2>${titulo}</h2><div class="graf" data-k="${k}" data-u="${uni}"></div></section>` : ''; };
  $('#vista').innerHTML = `${selectorPersona()}<h1 class="tit">${deQuien() ? (nutri() ? 'Progreso de ' : 'Peso de ') + esc(deQuien()) : nutri() ? 'Mi progreso' : 'Mi peso'}</h1>${tarjetaFaltan()}
  <section class="grupo"><h2>Peso</h2>${ult ? `<p class="cifra"><b>${num(ult.peso)}</b> kg <small>${pesos.length > 1 ? `${cambio > 0 ? '+' : ''}${num(cambio)} kg desde el ${fechaTxt(pri.fecha)}` : fechaTxt(ult.fecha)}</small></p>` : '<p>Apunta tu primer peso para ver aquí cómo evoluciona.</p>'}${pesos.length > 1 ? '<div class="graf" data-k="peso" data-u="kg"></div>' : ''}
  <button class="boton" id="abrePeso" ${S.peso ? 'hidden' : ''}>⚖️ Añadir ${deQuien() ? 'peso de ' + esc(deQuien()) : 'registro de peso'}</button><form id="medida" ${S.peso ? '' : 'hidden'}><p>Mejor en ayunas y después de ir al baño.</p><div class="dos"><label>Peso (kg)<input name="peso" inputmode="decimal" maxlength="6" required></label><label>Día<select name="fecha">${[0, 1, 2, 3, 4, 5, 6, 7].map(k => sumaDias(hoyISO(), -k)).map(f => `<option value="${f}">${cabecDia(f)}</option>`).join('')}</select></label></div><div class="dos"><label>Grasa (%)<input name="grasa" inputmode="decimal" maxlength="5"></label><label>Músculo (kg)<input name="musculo" inputmode="decimal" maxlength="5"></label></div><button class="boton">Guardar</button></form></section>
  ${pesosCasa()}${nutri() ? `<section class="grupo" id="resumenP"><h2>${rango === 28 ? 'Mis últimas 4 semanas' : 'Últimos 7 días'}</h2><div class="semanas" role="group" aria-label="Periodo"><button data-rango="7" aria-pressed="${rango === 7}">7 días</button><button data-rango="28" aria-pressed="${rango === 28}">4 semanas</button></div><div class="datos">${rango === 28 && delMes.length > 1 ? `<p><b>${delMes.at(-1).peso > delMes[0].peso ? '+' : ''}${num(delMes.at(-1).peso - delMes[0].peso)}</b>kg de cambio</p>` : ''}<p><b>${sem.length}</b>días apuntados</p><p><b>${t ? Math.round(100 * h / t) + ' %' : '–'}</b>comidas hechas</p><p><b>${media('agua')}</b>l de agua al día</p><p><b>${media('sueno')}</b>h de sueño</p><p><b>${media('energia')}</b>energía, sobre 10</p><p><b>${num(ent.reduce((a, x) => a + Number(x.minutos || 0), 0), 0)}</b>min de entreno</p></div></section>` : ''}
  ${p.kcal ? `<section class="grupo"><h2>Mi objetivo diario</h2><p class="sub2">${esc(p.objetivo)}</p>${tarjetaMacros(p)}${p.get ? `<details class="mas"><summary>¿De dónde sale?</summary><dl><dt>${num(p.tmb, 0)} kcal en reposo</dt><dd>Lo que gasta tu cuerpo sin hacer nada (TMB).</dd><dt>+ ${num(p.geaf, 0)} kcal de actividad</dt><dd>Trabajo, pasos y entrenos (GEAF).</dd><dt>+ ${num(p.eta, 0)} kcal de digestión</dt><dd>Lo que cuesta digerir lo que comes (ETA).</dd><dt>= ${num(p.get, 0)} kcal al día</dt><dd>Con eso te mantienes (GET). Desde ahí ajusto según tu objetivo.</dd></dl></details>` : ''}</section>` : ''}
  ${graf('grasa', 'Grasa corporal', '%')}${graf('musculo', 'Masa muscular', 'kg')}
  ${med.length ? `<details class="mas grupo"><summary>Ver todos los registros</summary><table><tr><th>Fecha</th><th>Peso</th><th>Grasa</th><th>Músculo</th></tr>${[...med].reverse().map(m => `<tr><td>${fechaTxt(m.fecha)}</td><td>${m.peso ? num(m.peso) : ''}</td><td>${m.grasa ? num(m.grasa) + ' %' : ''}</td><td>${m.musculo ? num(m.musculo) : ''}</td></tr>`).join('')}</table></details>` : ''}`;
  activarPersonas(verProgreso); activarFaltan();
  $$('[data-rango]').forEach(b => b.onclick = () => { S.rango = Number(b.dataset.rango); const y = scrollY; verProgreso(); scrollTo(0, y); });
  $$('[data-de]').forEach(b => b.onclick = () => { S.persona = b.dataset.de; S.diaE = S.ejer = S.marcaV = null; verProgreso(); scrollTo(0, 0); });
  $('#abrePeso').onclick = () => { S.peso = true; $('#abrePeso').hidden = true; $('#medida').hidden = false; $('#medida input').focus(); };
  $$('.graf').forEach(g => dibujarLinea(g, med.filter(m => m[g.dataset.k]).map(m => ({f: m.fecha, v: Number(m[g.dataset.k])})), g.dataset.u));
  $('#medida').onsubmit = e => {
    e.preventDefault();
    const f = e.target, de = deQuien();
    conBoton(f.querySelector('.boton'), async () => { recibir(await pedir({a: 'medida', persona: S.persona, fecha: f.fecha.value, d: {peso: f.peso.value, grasa: f.grasa.value, musculo: f.musculo.value}})); S.peso = false; toast(de ? `Peso de ${de} guardado.` : 'Guardado.', true); if (S.vista === 'progreso' && $('#medida')) verProgreso(); });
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
const fechaLarga = iso => { const f = fechaDe(iso, 0); return `${f.getUTCDate()} de ${MESES[f.getUTCMonth()]} de ${f.getUTCFullYear()}`; };
function miPlan() { // desde cuándo cuenta. Sin precios: solo salen en el alta
  const p = S.d.plan;
  if (!p || !p.espera && !p.desde && !p.renueva) return '';
  return `<section class="grupo ficha"><h2>📆 ${sois('Tu plan', 'Vuestro plan')}</h2><p><b>${PLANES[S.d.tipo][1]}${p.cada ? ', ' + p.cada.toLowerCase() : ''}</b></p><p>${p.espera ? 'Empieza a contar el primer día de tu primer menú.' : [p.desde && `${p.desde > hoyISO() ? 'Empieza' : 'Empezó'} el ${fechaLarga(p.desde)}.`, p.renueva && `Se renueva el ${fechaLarga(p.renueva)}.`].filter(Boolean).join('<br>')}</p></section>`;
}
function miAmigo() {
  const a = S.d.amigo;
  if (!a) return '';
  const g = Number(a.guardados) || 0;
  return `<section class="grupo amigo" id="amigo"><h2>🎁 Invita a un amigo</h2><p>Tu amigo paga menos al empezar y tú te guardas un descuento para tu próximo pago.${CONFIG.tarifas?.some(t => t.plazas && !t.codigo) ? ' No vale para el anual de oferta.' : ''}</p>
  ${a.codigo ? `<p class="rotulo">Tu código de amigo</p><p class="micod">${esc(a.codigo)}</p><div class="dos"><button class="boton claro" id="copiac">Copiar</button><a class="boton verde" id="enviac" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(invitacion(a.codigo))}">Enviar</a></div>`
    : a.parado ? '<p>Tu código no está activo ahora mismo. Escríbeme y lo miramos.</p>' : '<button class="boton" id="creac">Crear mi código de amigo</button>'}
  ${g ? `<p class="logro">🎉 ${g > 1 ? `Tienes ${g} descuentos guardados` : 'Tienes 1 descuento guardado'}</p>` : ''}</section>`;
}
const invitacion = c => `Te invito a ${CONFIG.nombre}: cada semana, tu menú y tu lista de la compra hechos. Con mi código ${c} pagas menos al empezar. Míralo aquí:\n${new URL('info.html', location.href.split(/[?#]/)[0]).href}?codigo=${encodeURIComponent(c)}`;
function activarAmigo() {
  if ($('#creac')) $('#creac').onclick = e => conBoton(e.target, async () => {
    recibir(await pedir({a: 'miCodigo'}));
    if ($('#amigo')) { $('#amigo').outerHTML = miAmigo(); activarAmigo(); }
  });
  if ($('#copiac')) $('#copiac').onclick = async () => {
    try { await navigator.clipboard.writeText(S.d.amigo.codigo); toast('Código copiado.', true); } catch { getSelection().selectAllChildren($('.micod')); toast('Mantén pulsado el código para copiarlo.'); }
  };
}
function miCasa() {
  if (!$('#vista')) return; // está saliendo el cuestionario
  const c = S.d.casa;
  $$('nav button').forEach(b => b.removeAttribute('aria-current'));
  $('#vista').innerHTML = `<h1 class="tit">${miSitio()}</h1>
  <section class="grupo ficha">${c.personas.map((p, i) => `<p><b>${esc(p.nombre || sois(c.nombre, 'Persona ' + (i + 1)))}</b> ${esc([p.edad + ' años', p.genero?.toLowerCase(), p.peso && p.peso.replace('.', ',') + ' kg', p.altura && p.altura + ' cm'].filter(Boolean).join(', '))}${p.objetivo ? `<br>🎯 ${esc(p.objetivo)}` : ''}${p.actividad ? `<br>🏃 ${esc(p.actividad)}` : ''}${p.alergias ? `<br>⚠️ ${esc(p.alergias)}` : ''}</p>`).join('')}
  <p><b>${sois('No como', 'No comemos')}</b> ${esc(c.no_comen || 'Nada indicado')}</p>${trocear(c.preferidos).length ? `<p><b>Alimentos preferidos</b> ${esc(c.preferidos)}</p>` : ''}<p><b>${susSupers(c.supermercado).length > 1 ? 'Supermercados' : 'Supermercado'}</b> ${esc(susSupers(c.supermercado).join(', ') || 'Sin indicar')}</p>
  ${vetosCasa()?.estricto ? resumenVeto(vetosCasa(), vetosCasa().alergias) : ''}
  <p><b>Platos habituales</b> ${esc(c.platos.join(', ') || 'Ninguno todavía')}</p></section>
  <button class="boton" id="editar">Cambiar estos datos</button>
  ${miPlan()}${miAmigo()}
  ${CONFIG.whatsapp ? `<a class="boton claro" href="https://wa.me/${esc(CONFIG.whatsapp)}" target="_blank" rel="noopener">Escribirme por WhatsApp</a>` : ''}
  <button class="boton claro" id="noved">✨ Novedades de la app</button>
  <button class="boton claro" id="salir">Cerrar sesión</button>`;
  activarAmigo();
  $('#noved').onclick = () => verNovedades(true);
  $('#editar').onclick = () => asistente(c);
  $('#salir').onclick = e => conBoton(e.target, async () => {
    try { const s = await suscripcion(); if (s) { await mandarMovil(s, true).catch(() => {}); await s.unsubscribe(); } } catch { /* se cierra igual */ }
    guardado.poner('movil', null); guardado.poner('usuario', ''); salir();
  });
  scrollTo(0, 0);
}

// ---------- Alta (cinco pasos, el último es la tarifa) y edición de la casa (cuatro) ----------
// Solo para el primer momento: los precios que mandan son los de la pestaña Tarifas de la hoja
const TARIFAS = [['Organizacion', 'Mensual', 20, 0, true], ['Organizacion', 'Trimestral', 50, 0, true], ['Organizacion', 'Anual', 100, 10], ['Nutricion', 'Mensual', 35, 0, true], ['Nutricion', 'Trimestral', 90, 0, true], ['Nutricion', 'Anual', 300, 0, true]].map(([plan, cada, precio, plazas = 0, codigo = false]) => ({plan, cada, precio, plazas, codigo, agotada: false}));
const PLANES = {Organizacion: ['🗓️', 'Organización', 'Menú y compra para toda la casa'], Nutricion: ['🎯', 'Nutrición', 'Lo mismo, con calorías, macros y progreso']};
const CADA = {Mensual: ['Mes a mes', 1], Trimestral: ['3 meses', 3], Anual: ['1 año', 12]};
const euros = n => (n % 1 ? n.toLocaleString('es-ES', {minimumFractionDigits: 2, maximumFractionDigits: 2}) : n) + '\u00a0€';
const altaGuardada = { // lo escrito en el alta aguanta si el móvil recarga la página; se borra al enviarla o al cerrar la pestaña
  leer() { try { return JSON.parse(sessionStorage.getItem('menu_alta')); } catch { return null; } },
  poner(v) { try { v ? sessionStorage.setItem('menu_alta', JSON.stringify(v)) : sessionStorage.removeItem('menu_alta'); } catch { /* sin espacio */ } }
};
async function asistente(previa, empieza = 0) {
  const borr = previa ? null : altaGuardada.leer(), pedido = {nutricion: 'Nutricion', organizacion: 'Organizacion'}[plano(Q.get('alta') || '')];
  const c = previa ? structuredClone(previa) : borr ? borr.c : {nombre: '', whatsapp: '', supermercado: '', no_comen: '', personas: [{}, {}], platos: [], email: ''};
  let tarifa = borr?.tarifa || '', cod = borr?.cod || null; // cod: los códigos ya comprobados, con sus precios
  let traido = cod ? '' : (Q.get('codigo') || '').trim().slice(0, 30); // el código que venía en el enlace de un amigo: sale ya escrito
  let paso = borr ? borr.paso : empieza, plan = previa ? S.d.tipo : pedido && pedido !== borr?.pedido ? pedido : borr?.plan || '';
  if (!previa && plan === 'Nutricion') c.personas = borr ? c.personas.slice(0, 3) : [{}];
  if (previa) c.personas.forEach(p => p.pesoAntes = p.peso);
  const esNutri = () => plan === 'Nutricion', uno = () => c.personas.length === 1, sois = (una, varias) => uno() ? una : varias, maxP = () => esNutri() ? 3 : 12;
  if ((!CONFIG.platos.length || !previa && !BASE.length)) fetch(API).then(r => r.json()).then(r => { if (r.ok) { ponerConfig(r); if ((paso === 2 || paso === 4) && app.className === 'alta') dibujar(); vetosAlta(); } }).catch(() => {});
  const chip = (v, si, clase = '') => `<button type="button" class="chip ${clase}" data-v="${esc(v)}" aria-pressed="${!!si}">`;
  const pasos = [
    ['¿Quién eres?', () => `${previa ? '' : `<p class="rotulo">¿Qué buscas?</p><div class="planes"><button type="button" data-plan="Organizacion" aria-pressed="${plan === 'Organizacion'}"><i>🗓️</i><b>Organizar la semana</b>Menú y compra para toda la casa</button><button type="button" data-plan="Nutricion" aria-pressed="${esNutri()}"><i>🎯</i><b>Plan de Nutrición</b>Con calorías, macros y objetivo</button></div>`}<label>Tu nombre<input name="nombre" required maxlength="60" autocomplete="name" value="${esc(c.nombre)}"></label>
      <label>Tu WhatsApp<input name="whatsapp" type="tel" required maxlength="20" autocomplete="tel" value="${esc(c.whatsapp)}"></label>
      <label>Tu correo (opcional, para avisarte cuando esté tu menú)<input name="email" type="email" maxlength="100" autocomplete="email" value="${esc(c.email)}"></label>
      <p class="rotulo" id="rs">Supermercados habituales <small>(marca todos los que quieras)</small></p>
      <div class="chips" id="supers" role="group" aria-labelledby="rs">${SUPERS.map(s => chip(s, susSupers(c.supermercado).includes(s)) + s + '</button>').join('')}</div>
      <label>Otro supermercado (opcional)<input name="otrosuper" maxlength="60" placeholder="Ahorramas, Eroski" value="${esc(susSupers(c.supermercado).filter(s => !SUPERS.includes(s)).join(', '))}"></label><input name="web" class="trampa" tabindex="-1" autocomplete="off" aria-hidden="true">`],
    [() => uno() && (esNutri() || previa) ? 'Cuéntame de ti' : esNutri() ? '¿Para quién es el plan?' : '¿Para cuántas personas?', () => `${esNutri() && !uno() ? '<p>Hasta 3 personas con la misma dieta, cada una con sus cantidades.</p>' : ''}<div class="contador"${esNutri() && uno() ? ' hidden' : ''}><button type="button" id="menos" aria-label="Quitar una persona">−</button><b>${c.personas.length}</b><button type="button" id="mas" aria-label="Añadir una persona">+</button></div>
      ${c.personas.map((p, i) => { const mias = trocear(p.alergias); return `<fieldset data-i="${i}"><legend>${sois('Tus datos', 'Persona ' + (i + 1))}</legend><label${uno() ? ' hidden' : ''}>Nombre${esNutri() ? '' : ' (opcional)'}<input name="nombre" maxlength="30" value="${esc(p.nombre)}"></label><div class="dos">
      <label>Edad<input name="edad" type="number" inputmode="numeric" min="0" max="120" required value="${esc(p.edad)}"></label>
      <label>Peso (kg)<input name="peso" inputmode="decimal" maxlength="5" ${esNutri() ? 'required' : ''} value="${esc(String(p.peso ?? '').replace('.', ','))}"></label></div>
      <div class="dos"><label>Altura (cm)<input name="altura" type="number" inputmode="decimal" min="50" max="250" step="any" placeholder="170" ${esNutri() ? 'required' : ''} value="${esc(p.altura)}"></label><label>Género<select name="genero" ${esNutri() ? 'required' : ''}>${['', 'Mujer', 'Hombre', 'Otro'].map(g => `<option value="${g}" ${p.genero === g ? 'selected' : ''}>${g || 'Elige'}</option>`).join('')}</select></label></div>
      ${esNutri() ? `<label>Objetivo<select name="objetivo" required><option value="">Elige</option>${[...new Set([...(CONFIG.objetivos || OBJETIVOS), p.objetivo])].filter(Boolean).map(o => `<option ${p.objetivo === o ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select></label>
      <label>Actividad<select name="actividad" required><option value="">Elige</option>${Object.keys(ACTIVIDAD).map(o => `<option value="${o}" ${p.actividad === o ? 'selected' : ''}>${o.replace('Actividad ', '').replace(/^./, x => x.toUpperCase())}: ${ACTIVIDAD[o]}</option>`).join('')}</select></label>` : ''}
      <p class="rotulo">Alergias</p><div class="chips">${ALERGIAS.map(a => chip(a, mias.includes(a), 'alergia') + a + '</button>').join('')}</div>
      <label>Otras alergias<input name="otras" maxlength="100" placeholder="Kiwi, fresas" value="${esc(mias.filter(a => !ALERGIAS.includes(a)).join(', '))}"></label><div class="vetoA" aria-live="polite"></div>${previa ? '' : `<label>Suplementos que ${sois('tomas', 'toma')} (opcional)<input name="suplementos" maxlength="200" placeholder="Creatina, vitamina D" value="${esc(p.suplementos)}"></label>`}${esNutri() ? `${previa && hayCuest() ? '' : `<label>¿Algo de salud que deba saber?<input name="salud" maxlength="300" placeholder="Embarazo, lactancia, medicación, una enfermedad" value="${esc(p.salud)}"></label>`}<div class="chips"><button type="button" class="chip alergia ciclo" data-v="" aria-pressed="${p.ciclo === 'Sí'}">Quiero apuntar mi ciclo menstrual</button></div>` : ''}${uno() ? '' : `<button type="button" class="quita" data-q="${i}">✕ Quitar a ${p.nombre ? esc(p.nombre) : 'esta persona'}</button>`}</fieldset>`; }).join('')}${esNutri() && uno() ? '<button type="button" class="boton claro" id="otraP">+ Añadir a otra persona</button>' : ''}`],
    [() => sois('¿Qué sueles comer?', '¿Qué soléis comer?'), () => {
      const comidas = [...new Set(CONFIG.platos.map(p => p.comida))], propios = c.platos.filter(x => !CONFIG.platos.some(p => p.plato === x));
      return `<p>Toca ${sois('tus', 'vuestros')} platos de siempre. <b id="van"></b></p><div class="dos anade"><label>Añade otro<input id="otro" maxlength="60" placeholder="Croquetas de la abuela"></label><button type="button" class="boton" id="mete">Añadir</button></div>
      <div class="chips platos">${propios.map(x => chip(x, true) + '⭐ ' + esc(x) + '</button>').join('')}</div>
      ${comidas.map(m => `<h3>${esc(m)}</h3><div class="chips platos">${CONFIG.platos.filter(p => p.comida === m).map(p => chip(p.plato, c.platos.includes(p.plato)) + esc(p.emoji + ' ' + p.plato) + '</button>').join('')}</div>`).join('')}`;
    }],
    [() => sois('¿Qué no comes?', '¿Qué no coméis?'), () => `<label>Alimentos o platos que no ${sois('te', 'os')} gustan<textarea name="no_comen" rows="4" maxlength="400" placeholder="Coliflor, hígado, pimiento">${esc(c.no_comen)}</textarea></label><div class="vetoA" aria-live="polite"></div><p>Las alergias ya las tengo del paso 2.</p>`]
  ];
  const tarifas = () => CONFIG.tarifas?.length ? CONFIG.tarifas : TARIFAS;
  const una = (pl, ca) => tarifas().find(t => t.plan === pl && t.cada === ca);
  const precio = t => cod?.precios.find(x => x.plan === t.plan && x.cada === t.cada)?.precio ?? t.precio;
  const elegida = () => { const t = tarifa && una(plan, tarifa); return t && !t.agotada ? t : null; };
  const faltaNutri = () => esNutri() && c.personas.some(p => !p.peso || !p.altura || !p.genero || !p.actividad || !p.objetivo);
  if (!previa) pasos.push(['Elige tu tarifa', () => {
    const columna = pl => { const [emoji, nombre, que] = PLANES[pl], mio = plan === pl, conCodigos = tarifas().some(x => x.codigo), m1 = una(pl, 'Mensual');
      return `<section class="${mio ? 'mia' : ''}" aria-label="${nombre}${mio ? ', tu elección' : ''}"><p class="senal">${mio ? '✓ Tu elección' : ''}</p><div class="cab"><h2><i>${emoji}</i>${nombre}</h2><p>${que}</p></div>${Object.entries(CADA).map(([ca, [dura, n]]) => {
        const t = una(pl, ca), p = precio(t), /* los códigos valen una vez: solo rebajan el primer mes */ ahorro = Math.round((precio(m1) + m1.precio * (n - 1) - p) * 100) / 100, si = mio && tarifa === ca && !t.agotada;
        return `<button type="button" class="tarifa" data-pl="${pl}" data-ca="${ca}" aria-pressed="${si}" ${t.agotada ? 'disabled' : ''}><span>${ca}</span><b>${p < t.precio ? `<s>${euros(t.precio)}</s> ` : ''}${euros(p)}</b><small>${n > 1 ? `Sale a ${euros(Math.round(p / n * 100) / 100)} al mes` : dura}</small>${t.agotada ? '<em>Plazas agotadas</em>' : ahorro > 0 ? `<em>Ahorras ${euros(ahorro)}</em>` : ''}${t.plazas && !t.agotada ? `<small>Precio de las ${t.plazas} primeras plazas${conCodigos ? '. No admite códigos' : ''}</small>` : ''}</button>`; }).join('')}</section>`; };
    const t = elegida(), conCod = [...new Set(tarifas().filter(x => x.codigo).map(x => PLANES[x.plan][1]))].join(' y ');
    return `<details class="tarifas" open><summary><span>Planes y precios</span><b id="resumen">${t ? `${PLANES[plan][1]}, ${tarifa.toLowerCase()}: ${euros(precio(t))}` : 'Toca el precio que quieras'}</b></summary><div class="compara">${columna('Organizacion')}${columna('Nutricion')}</div></details>
      ${conCod ? `${cod ? `<ul class="codigos">${cod.codigos.map((x, i) => `<li><span>✓ <b>${esc(x.c)}</b> ${x.amigo ? 'código de amigo' : 'código de descuento'}</span><button type="button" data-sin="${i}" aria-label="Quitar ${esc(x.c)}">✕</button></li>`).join('')}</ul>` : ''}${cod?.codigos.length > 1 ? '' : `<div class="dos anade"><label>${!cod ? 'Código de amigo o descuento' : cod.codigos[0].amigo ? 'Suma uno de descuento' : 'Suma uno de amigo'}<input id="cod" value="${cod ? '' : esc(traido)}" maxlength="30" autocapitalize="characters" autocomplete="off" autocorrect="off" spellcheck="false"></label><button type="button" class="boton" id="aplica">Aplicar</button></div>`}<p class="codigo">${cod ? t && !t.codigo ? '<b>En esta tarifa no se aplica ningún código.</b> No lo gastas: guárdalo para otro pago.' : `Aplicado a ${conCod}, para este pago.` : `Baja el precio de ${conCod}. Puedes juntar uno de amigo y uno de descuento, y cada uno vale una vez.`}</p>` : ''}
      ${faltaNutri() ? '<p class="nota"><b>Para Nutrición me faltan unos datos</b>Te los pido ahora y luego vuelves aquí.</p>' : '<p>Aquí no se paga nada. Te explico la forma de pago por WhatsApp.</p><p>Tu plan empieza a contar el primer día de tu primer menú.</p>'}`;
  }]);
  const suyos = () => cod ? cod.codigos.map(x => x.c) : [];
  const probar = async lista => { if (!lista.length) { cod = null; return; } const r = await pedir({a: 'codigo', codigos: lista, whatsapp: c.whatsapp}); cod = {codigos: r.codigos, precios: r.precios}; };
  const comprobar = async () => {
    const v = $('#cod').value.trim();
    if (!v) throw new Error('Escribe el código primero.');
    await probar([...suyos(), v]); traido = '';
    if (paso === 4 && app.className === 'alta') { dibujar(); apunta(); const t = elegida(); toast(t && !t.codigo ? 'Código válido, pero esta tarifa no admite códigos.' : 'Código aplicado. Mira tu precio.', !t || t.codigo); }
  };
  const recoger = () => {
    const f = $('#asis');
    if (paso === 0) ['nombre', 'whatsapp', 'email'].forEach(k => c[k] = f[k].value.trim()), c.supermercado = [...new Set([...$$('#supers [aria-pressed=true]').map(b => b.dataset.v), ...susSupers(f.otrosuper.value)])].join(', '), c.web = f.web.value;
    if (paso === 1) c.personas = [...f.querySelectorAll('fieldset')].map(s => {
      const v = n => s.querySelector(`[name=${n}]`)?.value.trim() ?? '', antes = c.personas[s.dataset.i] || {};
      return {...antes, nombre: uno() ? v('nombre') || pila(c.nombre) : v('nombre'), altura: v('altura'), ...(previa ? {} : {suplementos: v('suplementos')}), ...(esNutri() ? {objetivo: v('objetivo'), actividad: v('actividad'), ...(previa && hayCuest() ? {} : {salud: v('salud')}), ciclo: s.querySelector('.ciclo').getAttribute('aria-pressed') === 'true' ? 'Sí' : ''} : {}), edad: v('edad'), peso: v('peso').replace(',', '.'), genero: v('genero'), alergias: [...[...s.querySelectorAll('.alergia:not(.ciclo)[aria-pressed=true]')].map(b => b.dataset.v), v('otras')].filter(Boolean).join(', ')};
    });
    if (paso === 3) c.no_comen = f.no_comen.value.trim();
  };
  const apunta = () => { if (previa || app.className !== 'alta' || !$('#asis')) return; recoger(); altaGuardada.poner({c, plan, paso, pedido, tarifa, cod}); };
  const falla = () => { // lo que no comprueba el navegador, en el mismo paso y no al final
    const f = $('#asis'), mal = (campo, texto) => { campo.focus(); toast(texto); return true; };
    if (paso === 0) {
      if (!plan) { $('.planes').scrollIntoView({block: 'center'}); toast('Elige primero qué buscas: organizar la semana o Nutrición.'); return true; }
      if (f.whatsapp.value.replace(/\D/g, '').replace(/^00/, '').length < 9) return mal(f.whatsapp, 'Revisa el número de WhatsApp.');
    }
    if (paso === 1) for (const x of $$('#asis [name=peso]')) { const n = Number(x.value.trim().replace(',', '.')); if (x.value.trim() && !(n >= 1 && n <= 350)) return mal(x, 'Revisa el peso: solo el número, en kilos.'); }
    if (paso === 4 && !elegida()) { $('.tarifas').open = true; $('.compara').scrollIntoView({block: 'center'}); toast('Toca un precio: mensual, trimestral o anual.'); return true; }
    return false;
  };
  function vetosAlta() { // al momento, qué queda bloqueado con lo que acaba de poner
    if (app.className !== 'alta' || !$('#asis')) return;
    if (paso === 1) $$('#asis fieldset').forEach(s => { if (s.querySelector('[name=otras]')) s.querySelector('.vetoA').innerHTML = estadoVeto([...[...s.querySelectorAll('.alergia:not(.ciclo)[aria-pressed=true]')].map(b => b.dataset.v), s.querySelector('[name=otras]').value].filter(Boolean).join(', '), true); });
    if (paso === 3 && $('#asis').no_comen) $('#asis .vetoA').innerHTML = estadoVeto($('#asis').no_comen.value, false);
  }
  function dibujar() {
    app.className = 'alta';
    app.innerHTML = `<header><button id="atras">← ${paso ? 'Atrás' : 'Salir'}</button><p>Paso ${paso + 1} de ${pasos.length}</p></header>
    <div class="progreso"><span style="width:${100 * (paso + 1) / pasos.length}%"></span></div>
    <form id="asis"><h1>${typeof pasos[paso][0] === 'string' ? pasos[paso][0] : pasos[paso][0]()}</h1>${pasos[paso][1]()}<button class="boton">${paso < pasos.length - 1 ? 'Siguiente' : previa ? 'Guardar cambios' : faltaNutri() ? 'Completar mis datos' : 'Enviar'}</button></form>`;
    const ir = n => { recoger(); paso = n; dibujar(); apunta(); scrollTo(0, 0); };
    $('#atras').onclick = () => paso ? ir(paso - 1) : previa ? pintar() : entrada();
    $('#asis').onsubmit = e => {
      e.preventDefault();
      if (falla()) return;
      if (paso === 2 && $('#otro').value.trim()) $('#mete').click(); // lo que quedó escrito sin pulsar Añadir
      if (paso < pasos.length - 1) return ir(paso + 1);
      if (!previa) {
        if ($('#cod')?.value.trim()) return conBoton(e.target.querySelector('#aplica'), comprobar); // escrito sin pulsar Aplicar: antes de enviar, que vea el precio
        if (faltaNutri()) return ir(1);
      }
      recoger();
      conBoton(e.target.querySelector('.boton'), async () => {
        const {web, ...casa} = c;
        let r;
        try { r = await pedir({a: previa ? 'casa' : 'alta', tipo: plan, casa, web, ...(previa ? {} : {tarifa, precio: precio(elegida()), codigos: elegida().codigo ? suyos() : []})}); } catch (x) {
          if (previa && x.viejo) { recibir(await pedir({a: 'datos'})); asistente(S.d.casa); scrollTo(0, 0); }
          if (!previa && x.viejo) { try { const r = await (await fetch(API)).json(); if (r.ok) ponerConfig(r); } catch { /* se queda como está */ } await probar(suyos()).catch(() => cod = null); dibujar(); apunta(); }
          throw x;
        }
        if (previa) { if (c.personas.length !== previa.personas.length || c.personas.some((p, i) => p.n !== previa.personas[i].n)) { S.persona = '1'; S.borr = {}; if (S.ses) { S.ses = null; guardarBorrador(); } } recibir(r); pintar(); miCasa(); const quitados = S.d.semanas.some(x => x.dias.flat().some(m => m.revision || m.revisar)); toast(quitados ? `Guardado. Hay comidas que ya no encajan con ${sois('lo que comes', 'lo que coméis')}: elige otras en tu menú.` : 'Guardado y aplicado a tus menús.', true); } else { const t = elegida(); altaGuardada.poner(null); gracias(`${PLANES[plan][1]}, ${tarifa.toLowerCase()}: ${euros(precio(t))}`); }
      });
    };
    $$('.alergia').forEach(b => b.onclick = () => { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); vetosAlta(); });
    const este = $('#asis'), sigue = () => este.isConnected; let vT; este.oninput = () => { clearTimeout(vT); vT = setTimeout(() => { if (sigue()) { vetosAlta(); apunta(); } }, 350); };
    este.onclick = () => setTimeout(() => { if (sigue()) apunta(); });
    vetosAlta();
    if (paso === 0) $$('#supers .chip').forEach(b => b.onclick = () => b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'));
    $$('[data-plan]').forEach(b => b.onclick = () => {
      recoger(); plan = b.dataset.plan;
      if (c.personas.every(p => !p.edad && !p.peso)) c.personas = esNutri() ? [{}] : [{}, {}];
      c.personas = c.personas.slice(0, maxP());
      $$('[data-plan]').forEach(x => x.setAttribute('aria-pressed', x === b));
    });
    if (paso === 4) {
      $$('.tarifa').forEach(b => b.onclick = () => {
        if (b.dataset.pl === 'Nutricion' && c.personas.length > 3) return toast('Nutrición es para 3 personas como máximo. Para más, elige Organización o quita a alguien en el paso 2.');
        const v = $('#cod')?.value; plan = b.dataset.pl; tarifa = b.dataset.ca; dibujar(); if ($('#cod')) $('#cod').value = v;
        $(`[data-pl=${plan}][data-ca=${tarifa}]`).focus({preventScroll: true});
      });
      if ($('#aplica')) {
        $('#aplica').onclick = e => conBoton(e.target, comprobar);
        $('#cod').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); $('#aplica').click(); } };
      }
      $$('[data-sin]').forEach(b => b.onclick = () => conBoton(b, async () => { await probar(suyos().filter((_, i) => i !== Number(b.dataset.sin))); dibujar(); apunta(); }));
    }
    if (paso === 1) {
      if ($('#otraP')) $('#otraP').onclick = () => $('#mas').click();
      $('#mas').onclick = () => { recoger(); if (c.personas.length < maxP()) c.personas.push(previa ? {n: ''} : {}); dibujar(); };
      $$('.quita').forEach(b => b.onclick = () => { recoger(); c.personas.splice(Number(b.dataset.q), 1); dibujar(); });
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
const pila = v => { const l = String(v || '').trim().split(/\s+/); return /^m\.?[ªº]\.?$/i.test(l[0]) && l[1] ? l[0] + ' ' + l[1] : l[0]; }; // «Mª Carmen López» es «Mª Carmen»
const trocear = t => String(t || '').split(',').map(x => x.trim()).filter(Boolean);
function gracias(elegido) {
  app.className = 'entrada';
  app.innerHTML = `<p class="fiesta">🎉</p><h1>¡Lo tengo!</h1><p><b>${esc(elegido)}</b></p><p>Reviso tus datos y te mando tu usuario y tu PIN por WhatsApp.</p><button class="boton" id="fin">Volver al inicio</button>`;
  $('#fin').onclick = () => entrada(); scrollTo(0, 0);
}

// ---------- Entradas y tiempo de uso ----------
// Se suma en el móvil y se mandan los totales de cada día, así que repetir un envío no cuenta doble y sin cobertura no se pierde
const USO = {pausa: 18e5, quieto: 18e4, toque: Date.now(), antes: 0, envio: 0, yendo: false};
['pointerdown', 'keydown', 'scroll', 'touchmove'].forEach(t => addEventListener(t, () => USO.toque = Date.now(), {capture: true, passive: true}));
function contarUso(saliendo) {
  const ya = Date.now(), pasado = Math.min(ya - USO.antes, 15000);
  const sigue = USO.antes > 0; USO.antes = ya;
  if (!CONFIG.medir || !S.t || !S.d || document.hidden && !saliendo || ya - USO.toque > USO.quieto) { USO.antes = 0; return; }
  const q = S.t.split('|')[0], dia = hoyISO();
  let u = guardado.leer('uso');
  if (!u || u.q !== q) u = {q, m: Array.from(crypto.getRandomValues(new Uint8Array(8)), x => (x % 36).toString(36)).join(''), u: 0, d: {}};
  const hoy = u.d[dia] = u.d[dia] || {e: 0, s: 0, h: ''}, entra = ya - u.u > USO.pausa || ya < u.u;
  if (entra) { hoy.e++; setTimeout(mandarUso, 12000, true); }
  if (sigue) hoy.s += Math.max(0, pasado) / 1000;
  hoy.h = new Intl.DateTimeFormat('es-ES', {timeZone: 'Europe/Madrid', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'}).format(ahora());
  u.u = ya; u.sin = true;
  Object.keys(u.d).sort().slice(0, -31).forEach(k => delete u.d[k]);
  guardado.poner('uso', u);
}
async function mandarUso(ahoraMismo) {
  const u = guardado.leer('uso');
  if (!CONFIG.medir || !S.t || !u?.sin || u.q !== S.t.split('|')[0] || USO.yendo || !ahoraMismo && Date.now() - USO.envio < 6e4) return;
  USO.envio = Date.now(); USO.yendo = true;
  try {
    const d = Object.fromEntries(Object.entries(u.d).map(([k, x]) => [k, {e: x.e, s: Math.round(x.s), h: x.h}]));
    const r = await (await fetch(API, {method: 'POST', keepalive: true, body: JSON.stringify({t: S.t, a: 'uso', m: u.m, d})})).json();
    const v = guardado.leer('uso');
    if (r.ok && v?.m === u.m) { Object.keys(d).forEach(k => { if (k < hoyISO()) delete v.d[k]; }); if (v.u === u.u) v.sin = false; guardado.poner('uso', v); }
  } catch { /* se manda la próxima vez */ } finally { USO.yendo = false; }
}
setInterval(contarUso, 10000);
document.addEventListener('visibilitychange', () => { if (document.hidden) { contarUso(true); USO.antes = 0; mandarUso(); } else { USO.toque = Date.now(); contarUso(); } });

// ---------- Arranque ----------
let refrescando = false;
async function refrescar() {
  if (refrescando || !S.t || !S.d) return;
  refrescando = true;
  try {
    const antes = S.d.semanas.map(s => s.lunes).join();
    recibir(await pedir({a: 'datos'})); S.sinRed = false;
    if (antes !== S.d.semanas.map(s => s.lunes).join() || S.ultimo) irAHoy(); else cambiaDia();
    S.ultimo = false;
    // No se repinta si la persona está escribiendo, leyendo una receta o en otra pantalla
    if (app.className === 'dentro' && !document.querySelector('dialog[open]') && !S.hist && !$('.lista') && !['diario', 'progreso', 'avisos'].includes(S.vista) && !S.entreno && !(S.vista === 'entrenos' && (S.ses || S.ejer || S.cross || S.marcaF || S.marcaV || $('#cierraS'))) && $('nav [aria-current]') && !$('details[open]') && !$('#vista form :focus') && ![...$$('#nuevo input,#nuevo textarea,#prefe input,#gusto input')].some(x => x.value)) { pintar(); alEntrar(); }
  } catch { if (!navigator.onLine && !S.sinRed) { S.sinRed = true; toast('Sin conexión: ves lo último guardado.'); } } finally { setTimeout(() => refrescando = false, 15000); }
}
document.addEventListener('visibilitychange', () => { if (document.hidden) return; diaNuevo(true); if (Date.now() - S.cargado > 6e4) refrescar(); });

(function empezar() {
  if (API && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {}); // para abrir sin cobertura
  if (S.ir) history.replaceState(null, '', location.pathname);
  document.title = CONFIG.nombre;
  if (Q.has('demo')) return location.replace('info.html'); // los enlaces antiguos al ejemplo llevan a la página de venta
  if (!API) { app.innerHTML = '<p class="cargando">Falta poner tu URL en config.js</p>'; return; }
  if (Q.has('alta')) return asistente(null);
  S.d = S.t && guardado.leer('datos');
  if (S.d && S.d.tipo) { irAHoy(); S.vista = destino(); pintar(); alEntrar(); contarUso(); refrescar(); mandarTicks(0); repasarMovil(); return; }
  S.d = null;
  if (S.t) {
    app.innerHTML = '<p class="cargando">Cargando tu menú…</p>';
    pedir({a: 'datos'}).then(r => { recibir(r); irAHoy(); S.vista = destino(); pintar(); alEntrar(); }).catch(e => { if (S.t) app.innerHTML = `<p class="cargando">${esc(e.message)}</p>`; });
    return;
  }
  entrada();
  fetch(API).then(r => r.json()).then(r => { if (r.ok) { const antes = CONFIG.nombre + CONFIG.whatsapp; ponerConfig(r); if (antes !== r.nombre + r.whatsapp && app.className === 'entrada' && $('#entrar') && !$('#entrar input').value) entrada(); } }).catch(() => {});
})();
