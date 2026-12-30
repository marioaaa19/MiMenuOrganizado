// CROSSFIT, HYROX Y MARCAS PERSONALES. Usa las utilidades de script.js y de gimnasio.js.
// Las modalidades se cambian en la pestaña Crossfit de la hoja, y las marcas, en Marcas_lista.
const hayCross = () => !!(CONFIG.crossfit || []).length && !!S.d.bloques;
const hayMarcas = () => !!(CONFIG.marcas || []).length && !!S.d.records;
const EMOJI_DISC = {CrossFit: '🔥', Hyrox: '🛷'};
const INTENS = [['Suave', '🙂', 'Puedo hablar'], ['Media', '😤', 'Frases cortas'], ['Alta', '🥵', 'Sin aliento']];

// ---------- Apuntar un entreno de CrossFit o Hyrox, por partes ----------
const parteNueva = () => ({m: '', i: '', min: '', r: '', ej: []});
const tipoDe = p => (CONFIG.crossfit || []).find(t => t.d === S.cross.d && t.m === p.m);
const kcalParte = p => { const t = tipoDe(p), k = INTENS.findIndex(x => x[0] === p.i); return t && k >= 0 && p.min > 0 ? t.met[k] * pesoMio() * p.min / 60 : 0; };
function opcionesEjercicio(elegido, fuera = []) { // todos los ejercicios de la hoja, por grupos
  const l = (CONFIG.nombres || []).filter(x => !fuera.includes(plano(x[0]))), pri = ['Halterofilia', 'Gimnásticos', 'WOD', 'Hyrox', 'Cardio'];
  const grupos = [...new Set(l.map(x => x[1]))].sort((a, b) => (pri.indexOf(a) + 1 || 99) - (pri.indexOf(b) + 1 || 99));
  return grupos.map(g => `<optgroup label="${esc(g)}">${l.filter(x => x[1] === g).map(x => `<option ${x[0] === elegido ? 'selected' : ''}>${esc(x[0])}</option>`).join('')}</optgroup>`).join('');
}
function abrirCross() { S.cross = S.cross || {d: S.crossD || 'CrossFit', partes: [parteNueva()], fecha: S.entreno || hoyISO()}; S.entreno = null; S.subE = 'registro'; verEntrenos(); $('#cross')?.scrollIntoView({block: 'start'}); }
function pintarCross() {
  const caja = $('#cross'), C = S.cross;
  if (!caja || !C) return;
  const tipos = CONFIG.crossfit.filter(t => t.d === C.d), discs = [...new Set(CONFIG.crossfit.map(t => t.d))], hoy = hoyISO();
  caja.innerHTML = `<h2>¿Qué has entrenado?</h2>${discs.length > 1 ? `<div class="semanas">${discs.map(d => `<button type="button" data-disc="${esc(d)}" aria-pressed="${d === C.d}">${EMOJI_DISC[d] || '🔥'} ${esc(d)}</button>`).join('')}</div>` : ''}
  ${C.partes.map((p, n) => {
    const t = tipoDe(p);
    return `<section class="parte" data-n="${n}"><div class="pcab"><b>${C.partes.length > 1 ? `Parte ${n + 1}` : 'Tipo de entreno'}</b>${C.partes.length > 1 ? '<button type="button" class="fuera" aria-label="Quitar esta parte">✕</button>' : ''}</div>
    ${t ? `<button type="button" class="elegida"><i>${esc(t.e)}</i><span><b>${esc(t.m)}</b><small>${esc(t.q)}</small></span><em>Cambiar</em></button>
    <p class="rotulo">Intensidad</p><div class="intens">${INTENS.map(([k, e, q]) => `<button type="button" data-i="${k}" aria-pressed="${p.i === k}"><i>${e}</i><b>${k}</b><small>${q}</small></button>`).join('')}</div>
    <div class="dos"><label>Minutos<input data-c="min" inputmode="numeric" maxlength="3" value="${esc(p.min)}"></label><label>Resultado<input data-c="r" maxlength="60" value="${esc(p.r)}" placeholder="${esc(t.r)}"></label></div>
    ${p.ej.length ? `<p class="rotulo">Ejercicios</p><div class="ejs"><span>Ejercicio</span><span>Reps</span><span>Kilos</span><span></span>${p.ej.map((x, k) => `<select data-k="${k}" data-x="e" aria-label="Ejercicio ${k + 1}"><option value="">Elige</option>${opcionesEjercicio(x.e)}</select><input data-k="${k}" data-x="r" maxlength="20" aria-label="Repeticiones" value="${esc(x.r)}" placeholder="21-15-9"><input data-k="${k}" data-x="k" inputmode="decimal" maxlength="5" aria-label="Kilos" value="${esc(x.k)}"><button type="button" data-qe="${k}" aria-label="Quitar ejercicio">✕</button>`).join('')}</div>` : ''}
    <button type="button" class="masej">＋ Añadir ejercicio</button>` : `<div class="tipos">${tipos.map(x => `<button type="button" data-m="${esc(x.m)}"><i>${esc(x.e)}</i>${esc(x.m)}</button>`).join('')}</div>`}</section>`;
  }).join('')}
  ${C.partes.every(tipoDe) ? '<button type="button" class="boton claro" id="otraParte">＋ Añadir otra parte de la clase</button>' : ''}
  <label>Día<select id="crossF">${[0, 1, 2, 3, 4, 5, 6, 7].map(k => sumaDias(hoy, -k)).map(f => `<option value="${f}" ${f === C.fecha ? 'selected' : ''}>${cabecDia(f)}</option>`).join('')}</select></label>
  <p class="calc" id="crossK" aria-live="polite"></p><button type="button" class="boton" id="guardaCross">Guardar entreno</button><button type="button" class="boton claro" id="cierraCross">Cancelar</button>`;
  const total = () => {
    const kcal = C.partes.reduce((a, p) => a + kcalParte(p), 0), min = C.partes.reduce((a, p) => a + (Number(p.min) || 0), 0);
    $('#crossK').textContent = kcal ? `🔥 ${num(min, 0)} min · unas ${num(kcal, 0)} kcal` : C.partes.every(p => tipoDe(p) && p.i && p.min > 0) && !pesoMio() ? `${num(min, 0)} min. Pon tu peso en ⚙️ y te calculo las kcal.` : '';
  };
  const repinta = () => { const y = scrollY; pintarCross(); scrollTo(0, y); };
  caja.querySelectorAll('[data-disc]').forEach(b => b.onclick = () => { if (C.d === b.dataset.disc) return; C.d = S.crossD = b.dataset.disc; C.partes = C.partes.map(p => tipoDe(p) ? p : {...p, m: ''}); repinta(); });
  caja.querySelectorAll('.parte').forEach(s => {
    const n = Number(s.dataset.n), p = C.partes[n], en = (q, fn) => s.querySelectorAll(q).forEach(b => b.onclick = () => fn(b));
    en('[data-m]', b => { p.m = b.dataset.m; repinta(); $(`.parte[data-n="${n}"]`)?.scrollIntoView({block: 'nearest'}); });
    en('.elegida', () => { p.m = ''; repinta(); });
    en('.fuera', () => { C.partes.splice(n, 1); repinta(); });
    en('[data-i]', b => { p.i = b.dataset.i; s.querySelectorAll('[data-i]').forEach(x => x.setAttribute('aria-pressed', x === b)); total(); });
    en('.masej', () => { if (p.ej.length >= 15) return toast('Son 15 ejercicios como máximo.'); p.ej.push({e: '', r: '', k: ''}); repinta(); });
    en('[data-qe]', b => { p.ej.splice(Number(b.dataset.qe), 1); repinta(); });
    s.querySelectorAll('[data-c]').forEach(i => i.oninput = () => { if (i.dataset.c === 'min') i.value = i.value.replace(/\D/g, ''); p[i.dataset.c] = i.value; total(); });
    s.querySelectorAll('[data-x]').forEach(i => i.oninput = () => { if (i.dataset.x === 'k') i.value = i.value.replace(/[^\d.,]/g, ''); p.ej[i.dataset.k][i.dataset.x] = i.value; });
  });
  const otra = $('#otraParte'); if (otra) otra.onclick = () => { if (C.partes.length >= 8) return toast('Son 8 partes como máximo.'); C.partes.push(parteNueva()); repinta(); $(`.parte[data-n="${C.partes.length - 1}"]`).scrollIntoView({block: 'start'}); };
  $('#crossF').onchange = e => C.fecha = e.target.value;
  $('#cierraCross').onclick = () => { S.cross = null; verEntrenos(); scrollTo(0, 0); };
  $('#guardaCross').onclick = e => {
    const mal = C.partes.findIndex(p => !tipoDe(p) || !p.i || !(p.min > 0));
    if (mal >= 0) { const p = C.partes[mal]; toast(!tipoDe(p) ? 'Elige el tipo de entreno.' : !p.i ? 'Elige la intensidad.' : 'Pon los minutos.'); $(`.parte[data-n="${mal}"]`).scrollIntoView({block: 'nearest'}); return; }
    conBoton(e.target, async () => {
      recibir(await pedir({a: 'crossfit', persona: S.persona, fecha: C.fecha, d: {disciplina: C.d, partes: C.partes.map(p => ({m: p.m, i: p.i, min: p.min, r: p.r.trim(), ej: p.ej.filter(x => x.e).map(x => ({...x, k: x.k.replace(',', '.')}))}))}}));
      S.cross = null; toast('Entreno guardado. ¡Bien hecho!', true);
      if (S.vista === 'entrenos' && $('#cross')) { verEntrenos(); scrollTo(0, 0); }
    });
  };
  total();
}
// Lo que se hizo en cada parte, dentro de la lista de entrenos
function detalleCross(x) {
  const l = (S.d.bloques || []).filter(b => b.id === x.id);
  return l.length ? `<details class="wod"><summary>Ver el entreno</summary>${l.map(b => `<div><b>${esc(b.m)}</b> <small>${esc(b.i.toLowerCase())}, ${esc(b.min)} min${b.kcal ? `, ${num(b.kcal, 0)} kcal` : ''}</small>${b.ej ? `<ul>${b.ej.split('; ').map(e => `<li>${esc(e)}</li>`).join('')}</ul>` : ''}${b.r ? `<p>🏁 ${esc(b.r)}</p>` : ''}</div>`).join('')}</details>` : '';
}

// ---------- Marcas personales ----------
const UNIDADES = {reps: 'reps', rondas: 'rondas'};
const tiempoTxt = v => { v = Math.round(v); const h = Math.floor(v / 3600), m = Math.floor(v % 3600 / 60), s = String(v % 60).padStart(2, '0'); return h ? `${h}:${String(m).padStart(2, '0')}:${s}` : `${m}:${s}`; };
const valorTxt = r => r.u === 'tiempo' ? (r.v < 60 ? num(r.v) + ' s' : tiempoTxt(r.v)) : `${num(r.v, 2)} ${UNIDADES[r.u] || r.u}${r.u === 'kg' && r.r > 1 ? ` × ${r.r}` : ''}`;
const maximo = r => r.u === 'kg' && r.r > 1 ? r.v * (1 + Math.min(r.r, 12) / 30) : r.v; // máximo a una repetición, con la fórmula de Epley
const claveMarca = r => plano(r.m) + '|' + r.u;
const suyasMarcas = () => (S.d.records || []).filter(r => r.n === S.persona);
const gana = (a, b) => a.b === 'Menos' ? a.v < b.v : maximo(a) > maximo(b);
const mejorDe = l => l.reduce((a, r) => !a || gana(r, a) ? r : a, null);
const conAnio = f => fechaTxt(f) + (f.slice(0, 4) === hoyISO().slice(0, 4) ? '' : ' ' + f.slice(0, 4));

function verMarcas() {
  const cab = pestanasEntreno() + selectorPersona(), mias = suyasMarcas(), fin = () => { activarPestanasEntreno(); activarPersonas(verEntrenos); };
  if (S.marcaV) {
    const l = mias.filter(r => claveMarca(r) === S.marcaV).sort((a, b) => a.f < b.f ? -1 : 1);
    if (l.length) return verMarca(l);
    S.marcaV = null;
  }
  const grupos = new Map();
  mias.forEach(r => { const k = claveMarca(r); grupos.set(k, [...(grupos.get(k) || []), r]); });
  const filas = [...grupos.values()].map(l => ({k: claveMarca(l[0]), mejor: mejorDe(l), n: l.length, d: [...l].sort((a, b) => a.f < b.f ? 1 : -1)[0].d})), orden = [...new Set((CONFIG.marcas || []).map(x => x.d))];
  const deps = [...new Set(filas.map(x => x.d))].sort((a, b) => (orden.indexOf(a) + 1 || 99) - (orden.indexOf(b) + 1 || 99));
  $('#vista').innerHTML = `${cab}<h1 class="tit">Mis marcas</h1><button class="boton" id="abreMarca" ${S.marcaF ? 'hidden' : ''}>🏅 Añadir marca</button><section class="grupo" id="cajaMarca" ${S.marcaF ? '' : 'hidden'}></section>
  ${deps.map(d => `<section class="grupo"><h2>${esc((CONFIG.marcas || []).find(x => x.d === d)?.e || '🏅')} ${esc(d)}</h2>${filas.filter(x => x.d === d).map(x => `<button class="marcaf" data-mk="${esc(x.k)}"><span><b>${esc(x.mejor.m)}</b><small>${conAnio(x.mejor.f)}${x.n > 1 ? `, ${x.n} marcas` : ''}</small></span><strong>${valorTxt(x.mejor)}</strong><em>›</em></button>`).join('')}</section>`).join('') || (S.marcaF ? '' : '<div class="vacio"><i>🏅</i><h2>Tu primera marca</h2><p>Un peso, un tiempo, unas repeticiones… Apúntala y te cuento un dato curioso.</p></div>')}`;
  fin();
  const abrir = si => { S.marcaF = si; $('#abreMarca').hidden = si; $('#cajaMarca').hidden = !si; if (si) formMarca($('#cajaMarca'), {deporte: S.marcaD, cancelar: () => { S.marcaF = false; verEntrenos(); }, listo: () => { S.marcaF = false; verEntrenos(); scrollTo(0, 0); }}); };
  $('#abreMarca').onclick = () => { abrir(true); $('#cajaMarca').scrollIntoView({block: 'nearest'}); };
  if (S.marcaF) abrir(true);
  $$('[data-mk]').forEach(b => b.onclick = () => { S.marcaV = b.dataset.mk; verEntrenos(); scrollTo(0, 0); });
}
function verMarca(l) {
  const mejor = mejorDe(l), min = mejor.u === 'tiempo' && Math.max(...l.map(r => r.v)) >= 120, puntos = [...new Map(l.map(r => [r.f, {f: r.f, v: min ? r.v / 60 : maximo(r)}])).values()];
  $('#vista').innerHTML = `<button class="volver">← Mis marcas</button><h1 class="tit">${esc(mejor.m)}</h1><section class="semana"><p>Tu mejor marca</p><p class="cifra"><b>${valorTxt(mejor)}</b></p><p>${conAnio(mejor.f)}${mejor.u === 'kg' && mejor.r > 1 ? `. Equivale a unos ${num(maximo(mejor), 0)} kg a una repetición` : ''}</p></section>
  <button class="boton claro" id="curioso">💡 Ver el dato curioso</button>
  ${puntos.length > 1 ? '<section class="grupo"><h2>Tu progreso</h2><div class="graf"></div></section>' : ''}
  <section class="grupo"><h2>Todas</h2>${[...l].reverse().map(r => `<div class="comi"><i>${r === mejor ? '🏆' : '🏅'}</i><span><b>${valorTxt(r)}</b><small>${conAnio(r.f)}</small></span><button data-qm="${esc(r.id)}" aria-label="Quitar la marca ${esc(valorTxt(r))}">✕</button></div>`).join('')}</section>`;
  $('.volver').onclick = () => { S.marcaV = null; verEntrenos(); scrollTo(0, 0); };
  $('#curioso').onclick = () => celebrar(mejor, true);
  if (puntos.length > 1) dibujarLinea($('.graf'), puntos, mejor.u === 'tiempo' ? (min ? 'min' : 's') : mejor.u);
  $$('[data-qm]').forEach(b => b.onclick = () => conBoton(b, async () => { recibir(await pedir({a: 'quitarMarca', persona: S.persona, id: b.dataset.qm})); if (S.vista === 'entrenos' && S.subE === 'marcas') verEntrenos(); }));
}
// Desplegable «Añadir ejercicio y marca», dentro del gimnasio y de CrossFit
const desplegableMarca = () => hayMarcas() ? '<details class="grupo plega" id="masMarca"><summary>🏅 Añadir ejercicio y marca</summary><div></div></details>' : '';
function activarDesplegable(deporte) {
  const d = $('#masMarca'); if (!d) return;
  const caja = d.querySelector('div'), pon = () => formMarca(caja, {deporte: typeof deporte === 'function' ? deporte() : deporte, fijo: true, listo: () => { d.open = false; }});
  d.ontoggle = () => { if (d.open) pon(); else caja.innerHTML = ''; };
}
function formMarca(caja, o) {
  const marcas = CONFIG.marcas || [], deps = [...new Set(marcas.map(x => x.d))], F = {d: deps.includes(o.deporte) ? o.deporte : deps[0], m: null, u: '', b: 'Más'}, hoy = hoyISO();
  const entrenables = ['Gimnasio', 'CrossFit', 'Hyrox', 'Calistenia'];
  const numeros = () => F.u === 'tiempo' ? `<p class="rotulo">Tiempo</p><div class="hms">${[['h', 'horas', 2], ['mi', 'min', 3], ['s', 'seg', 4]].map(([k, t, l]) => `<label><input name="${k}" inputmode="${k === 's' ? 'decimal' : 'numeric'}" maxlength="${l}" placeholder="0">${t}</label>`).join('')}</div>`
    : F.u === 'kg' ? '<div class="dos"><label>Kilos<input name="v" inputmode="decimal" maxlength="6" required></label><label>Repeticiones<input name="reps" inputmode="numeric" maxlength="2" value="1"></label></div>'
    : F.u ? `<label>${esc({reps: 'Repeticiones', m: 'Metros', km: 'Kilómetros', cm: 'Centímetros', W: 'Vatios'}[F.u] || F.u.charAt(0).toUpperCase() + F.u.slice(1))}<input name="v" inputmode="decimal" maxlength="8" required></label>` : '';
  const pinta = () => {
    const l = marcas.filter(x => x.d === F.d);
    caja.innerHTML = `<form class="fmarca">${o.fijo ? '' : `<h2>¿Qué has conseguido?</h2><div class="chips">${deps.map(d => `<button type="button" class="chip alergia" data-dep="${esc(d)}" aria-pressed="${d === F.d}">${esc(marcas.find(x => x.d === d).e)} ${esc(d)}</button>`).join('')}</div>`}
    <label>${entrenables.includes(F.d) ? 'Ejercicio' : 'Marca'}<select name="m" required><option value="">Elige</option><optgroup label="Las más usadas">${l.map((x, i) => `<option value="l${i}">${esc(x.m)}</option>`).join('')}</optgroup>${entrenables.includes(F.d) ? opcionesEjercicio('', l.map(x => plano(x.m))) : ''}<option value="otra">✏️ Otra marca</option></select></label><p class="peq" id="notaM"></p>
    <div id="libre"></div><div id="cuanto"></div><label>Día<input type="date" name="f" value="${hoy}" max="${hoy}" min="1950-01-01" required></label><button class="boton limon">Guardar marca</button>${o.cancelar ? '<button type="button" class="boton claro" id="cierraMarca">Cancelar</button>' : ''}</form>`;
    const f = caja.querySelector('form'), cuanto = () => f.querySelector('#cuanto').innerHTML = numeros();
    f.querySelectorAll('[data-dep]').forEach(b => b.onclick = () => { F.d = S.marcaD = b.dataset.dep; F.m = null; F.u = ''; pinta(); });
    f.m.onchange = () => {
      const v = f.m.value, x = /^l\d+$/.test(v) && l[v.slice(1)], libre = f.querySelector('#libre');
      F.m = x ? x.m : v === 'otra' ? null : v; F.u = x ? x.u : v ? 'kg' : ''; F.b = x ? x.b : 'Más';
      f.querySelector('#notaM').textContent = x && x.n || '';
      libre.innerHTML = x || !v ? '' : `${v === 'otra' ? '<label>¿Cuál?<input name="otra" maxlength="60" required placeholder="Travesía de 3 km"></label>' : ''}<p class="rotulo">¿Cómo se mide?</p><div class="chips">${[['kg', 'Kilos'], ['reps', 'Repeticiones'], ['tiempo', 'Tiempo'], ['aguanta', 'Aguantar tiempo'], ['m', 'Metros'], ['km', 'Kilómetros'], ['puntos', 'Puntos']].filter(y => v === 'otra' || !['km', 'puntos'].includes(y[0])).map(([k, t], i) => `<button type="button" class="chip alergia" data-u="${k}" aria-pressed="${!i}">${t}</button>`).join('')}</div>`;
      libre.querySelectorAll('[data-u]').forEach(b => b.onclick = () => { const k = b.dataset.u; F.u = k === 'aguanta' ? 'tiempo' : k; F.b = k === 'tiempo' ? 'Menos' : 'Más'; libre.querySelectorAll('[data-u]').forEach(y => y.setAttribute('aria-pressed', y === b)); cuanto(); });
      cuanto();
    };
    const c = f.querySelector('#cierraMarca'); if (c) c.onclick = o.cancelar;
    f.onsubmit = e => {
      e.preventDefault();
      const n = i => Number(String(i?.value || '0').replace(',', '.')) || 0, valor = F.u === 'tiempo' ? n(f.h) * 3600 + n(f.mi) * 60 + n(f.s) : n(f.v), marca = F.m || f.otra?.value.trim();
      if (!marca) return toast('Elige qué marca es.');
      if (!(valor > 0)) return toast(F.u === 'tiempo' ? 'Pon el tiempo.' : 'Pon el número.');
      const persona = S.persona;
      conBoton(f.querySelector('.boton'), async () => {
        const r = await pedir({a: 'marca', persona, fecha: f.f.value, d: {deporte: F.d, marca, medida: F.u, valor: String(Math.round(valor * 100) / 100), reps: f.reps?.value || '1', mejor: F.b}}), nueva = r.records.find(x => x.id === r.nueva);
        recibir(r); o.listo(); if (nueva && persona === S.persona) celebrar(nueva);
      });
    };
  };
  pinta();
}

// ---------- Dato curioso ----------
// Percentiles: el valor que solo mejora ese tanto por ciento. Los porcentajes salen de resultados reales y el texto dice siempre con quién se compara.
// Powerlifting: OpenPowerlifting (dominio público, enero de 2021; adultos, sin camiseta ni traje). Halterofilia: OpenWeightlifting (dominio público, diciembre de 2026). Kilos levantados entre peso corporal.
// Carrera: RunRepeat, 35 millones de resultados. WOD: Mangine 2018 (PMC6102159). Plancha: Strand 2014 (PMC4096102). Hyrox: categoría Open de Nueva York 2026 (athlete.tools).
const PC = [1, 5, 10, 20, 30, 40, 50, 60, 70, 80, 90, 95, 99], P9 = [10, 20, 30, 40, 50, 60, 70, 80, 90];
const FUERZA = {
  'sentadilla con barra': {q: 'en powerlifting', h: [0.99, 1.37, 1.55, 1.75, 1.89, 2.01, 2.11, 2.22, 2.33, 2.47, 2.66, 2.82, 3.14], m: [0.66, 0.92, 1.06, 1.23, 1.35, 1.45, 1.55, 1.65, 1.76, 1.89, 2.07, 2.22, 2.55], n: 'S'},
  'press de banca': {q: 'en powerlifting', h: [0.7, 0.97, 1.1, 1.24, 1.34, 1.43, 1.51, 1.59, 1.67, 1.78, 1.92, 2.05, 2.33], m: [0.43, 0.54, 0.6, 0.69, 0.76, 0.82, 0.88, 0.94, 1.01, 1.1, 1.23, 1.37, 1.67], n: 'B'},
  'peso muerto': {q: 'en powerlifting', h: [1.26, 1.67, 1.86, 2.07, 2.23, 2.35, 2.47, 2.58, 2.71, 2.86, 3.07, 3.25, 3.6], m: [0.94, 1.21, 1.35, 1.53, 1.67, 1.78, 1.9, 2.01, 2.13, 2.28, 2.5, 2.68, 3.03], n: 'D'},
  'arrancada': {q: 'en halterofilia', h: [0.47, 0.63, 0.72, 0.84, 0.93, 1.02, 1.09, 1.17, 1.25, 1.37, 1.58, 1.78, 2.05], m: [0.33, 0.45, 0.52, 0.61, 0.69, 0.76, 0.83, 0.91, 0.99, 1.1, 1.27, 1.41, 1.65]},
  'dos tiempos': {q: 'en halterofilia', h: [0.61, 0.82, 0.93, 1.09, 1.2, 1.29, 1.38, 1.46, 1.56, 1.7, 1.95, 2.19, 2.51], m: [0.44, 0.59, 0.68, 0.81, 0.9, 0.99, 1.07, 1.15, 1.25, 1.38, 1.58, 1.75, 2.06]}
};
// Personas que constan en OpenPowerlifting con ese peso o más, de 40 en adelante y de 10 en 10 kilos
const CUENTAS = {S: [164583, 164077, 162888, 160237, 155667, 149076, 140714, 131335, 122239, 113657, 105788, 96961, 87955, 78306, 68118, 56641, 46529, 36462, 28265, 21221, 15816, 11415, 7962, 5621, 3814, 2577, 1835, 1157, 800, 499, 326], B: [286386, 271575, 251103, 232007, 217222, 204771, 190467, 171700, 149491, 123948, 99977, 75878, 56165, 40181, 27834, 18413, 11678, 6951, 4135, 2346, 1295, 646, 344, 198, 101, 52, 17, 8, 7, 2, 1], D: [237909, 237764, 237480, 236686, 235149, 232421, 227209, 219121, 208994, 197591, 186499, 175067, 164909, 155295, 145732, 133124, 120772, 104930, 90007, 74013, 59838, 46657, 35506, 26826, 18451, 12568, 8820, 5468, 3653, 2125, 1317]};
const POBLACION = 8.2e9;
const seg = t => t.split(' ').map(x => x.split(':').reduce((a, y) => a * 60 + Number(y), 0));
const PR = [99, 90, 80, 70, 60, 50, 40, 30, 20, 10]; // a cuántos deja atrás cada tiempo de la tabla
const CARRERA = {
  '5 km': {t: seg('18:40 25:20 28:13 30:26 32:29 34:37 36:58 39:48 43:39 50:04'), m: seg('21:39 28:24 31:09 33:19 35:21 37:28 39:47 42:36 46:23 52:24'), h: seg('17:30 23:26 26:04 27:58 29:41 31:28 33:28 35:55 39:21 45:43')},
  '10 km': {t: seg('36:18 48:11 52:47 56:03 59:05 62:08 65:38 70:08 76:45 87:58'), m: seg('41:12 53:35 58:01 61:02 63:50 66:54 70:38 75:36 82:46 93:14'), h: seg('34:24 45:11 49:37 52:28 54:50 57:15 60:02 63:43 69:13 79:21'), mundo: ['1,8 millones', 'un 10 km', '0,02']},
  'media maraton': {t: seg('83:59 107:10 116:12 122:48 128:54 134:59 141:42 149:48 161:05 179:18'), m: seg('95:55 117:01 125:58 132:25 138:10 144:03 150:44 159:05 170:31 188:21'), h: seg('78:37 100:35 109:13 115:03 118:16 119:48 129:58 136:31 145:57 162:48'), mundo: ['2,1 millones', 'una media maratón', '0,03']},
  'maraton': {t: seg('170:48 211:46 229:53 242:56 255:09 266:33 278:30 292:18 311:00 341:45'), m: seg('191:35 229:22 246:58 260:24 271:21 282:09 293:37 307:36 326:40 356:31'), h: seg('164:18 202:40 220:13 233:07 243:47 254:29 265:33 278:26 295:33 325:26'), mundo: ['1,1 millones', 'un maratón', '0,01']}
};
const WOD = {
  'fran': {h: [386, 334, 306, 277, 250, 223, 195, 166, 114], m: [563, 474, 425, 377, 331, 284, 236, 187, 98]},
  'grace': {h: [296, 252, 227, 203, 180, 157, 133, 108, 64], m: [337, 290, 263, 238, 213, 188, 163, 136, 89]},
  'filthy 50': {h: [31.98, 29.08, 27.47, 25.88, 24.37, 22.86, 21.27, 19.66, 16.76].map(x => x * 60), m: [36.17, 32.79, 30.92, 29.08, 27.33, 25.57, 23.73, 21.86, 18.49].map(x => x * 60)},
  'fight gone bad': {h: [252, 284, 301, 319, 335, 352, 369, 387, 418], m: [213, 243, 260, 276, 292, 308, 324, 341, 371]}
};
const PLANCHA = {h: [62, 79, 89, 97, 110, 122, 137, 157, 201], m: [35, 48, 58, 63, 72, 84, 95, 108, 142]};
const HYROX = {v: [3828, 4446, 4896, 5558, 6435], p: [99, 90, 75, 50, 25]};
// Cuántos quedan por detrás. vals y pcts van en el mismo orden; fuera de la tabla no se inventa: sale el extremo
function deja(v, vals, pcts, menos) {
  const l = vals.map((x, i) => ({x: menos ? -x : x, p: pcts[i]})).sort((a, b) => a.x - b.x), y = menos ? -v : v;
  if (y < l[0].x) return {p: 0};
  if (y >= l.at(-1).x) return {p: l.at(-1).p, mas: y > l.at(-1).x};
  const i = l.findIndex(q => q.x > y), a = l[i - 1], b = l[i];
  return {p: a.p + (b.p - a.p) * (y - a.x) / (b.x - a.x)};
}
const pctTxt = d => `${d.mas ? 'más del' : 'el'} ${Math.floor(d.p)} %`;
const plural = (n, uno, varios) => `${num(n, n >= 10 ? 0 : 1)} ${n === 1 ? uno : varios}`;
function datoMarca(r) {
  const p = S.d.casa.personas.find(x => String(x.n) === S.persona) || S.d.casa.personas[Number(S.persona) - 1] || {}, sexo = p.genero === 'Hombre' ? 'h' : p.genero === 'Mujer' ? 'm' : '', adulto = Number(p.edad || 30) >= 18, peso = pesoMio();
  const k = plano(r.m), kg = maximo(r), quien = sexo === 'h' ? 'los hombres' : 'las mujeres', rapido = sexo === 'm' ? 'rápida' : 'rápido';
  if (adulto) {
    const f = r.u === 'kg' && FUERZA[k];
    if (f) {
      const d = sexo && peso ? deja(kg / peso, f[sexo], PC) : {p: 0}, i = Math.min(Math.floor((r.v - 40) / 10), 30), n = f.n && i >= 0 ? CUENTAS[f.n][i] : 0;
      const mundo = n ? `Hasta 2021 consta que han levantado ${num(40 + i * 10, 0)} kg o más en competición unas ${num(Number(n.toPrecision(2)), 0)} personas: el ${num(100 * n / POBLACION, n < 82000 ? 5 : 4)} % de la población mundial. Fuera de competición lo hará más gente.` : '';
      if (d.p >= 10) return {pct: d, t: `${r.r > 1 ? `Con tu máximo estimado, ${num(kg, 0)} kg, y para tu peso,` : 'Para tu peso,'} levantas más que ${pctTxt(d)} de ${quien} que compiten ${f.q}.`, mundo};
      if (mundo || !sexo || !peso) return {t: comparar(r, k, kg, peso), mundo, falta: !sexo || !peso};
    }
    const c = r.u === 'tiempo' && CARRERA[k];
    if (c) {
      const d = deja(r.v, c[sexo || 't'], PR, true), mundo = c.mundo ? `En 2018 terminaron ${c.mundo[1]} unos ${c.mundo[0]} de corredores: cerca del ${c.mundo[2]} % de la población mundial.` : '';
      if (d.p >= 10) return {pct: d, t: `Más ${rapido} que ${pctTxt(d)} de ${sexo ? quien : 'las personas'} que terminan esa carrera.`, mundo};
      if (mundo) return {t: 'Ya eres de quienes la han terminado.', mundo};
    }
    const w = WOD[k];
    if (w && sexo && (r.u === 'tiempo' || r.u === 'reps')) { const d = deja(r.v, w[sexo], P9, r.u === 'tiempo'); if (d.p >= 10) return {pct: d, t: `Mejor que ${pctTxt(d)} de ${quien} que compiten en el Open de CrossFit y han publicado su ${r.m}.`}; }
    if (k === 'plancha' && sexo) { const d = deja(r.v, PLANCHA[sexo], P9); if (d.p >= 10) return {pct: d, t: `Aguantas más que ${pctTxt(d)} de ${sexo === 'h' ? 'los universitarios' : 'las universitarias'} que hicieron esta prueba en un estudio.`}; }
    if (k === 'carrera completa open') {
      if (sexo === 'h') { const d = deja(r.v, HYROX.v, HYROX.p, true); if (d.p >= 25) return {pct: d, t: `Más rápido que ${pctTxt(d)} de los hombres que hicieron el Hyrox Open de Nueva York en 2026.`}; }
      if (sexo === 'm' && r.v <= 6215) return {pct: {p: 50}, t: 'Más rápida que la mitad de las mujeres que hicieron el Hyrox Open de Nueva York en 2026.'};
    }
  }
  const t = comparar(r, k, kg, peso);
  return {t: t || 'Ya tienes un número que batir.', sin: t ? ', así que te la comparo con algo que conoces' : ' '};
}
// Cuando nadie lleva la cuenta de esa marca: una comparación que se puede comprobar
function comparar(r, k, kg, peso) {
  const v = r.v;
  if (r.u === 'kg') { const g = v / 8, x = peso ? ` y ${num(v / peso)} ${v / peso > 1 && v / peso < 1.05 || Math.round(v / peso * 10) === 10 ? 'vez' : 'veces'} tu peso` : ''; return g >= 1 ? `Has movido ${plural(g, 'garrafa', 'garrafas')} de agua de 8 litros a la vez${x}.` : `Has movido lo mismo que ${plural(v / 1.5, 'botella', 'botellas')} de agua de litro y medio.`; }
  if (r.u === 'reps') return peso && /dominad|fondos|muscle|pino|pies a la barra/.test(k) && !/pies/.test(k) ? `Has subido tu cuerpo ${num(v, 0)} ${v === 1 ? 'vez' : 'veces'}: en total, ${num(v * peso, 0)} kg.` : `Si lo repitieras cada día, en un año sumarías ${num(v * 365, 0)} repeticiones.`;
  if (r.u === 'tiempo') {
    const d = /^media maraton/.test(k) ? 21097.5 : /^maraton/.test(k) ? 42195 : /^1 milla/.test(k) ? 1609 : (x => x ? Number(x[1].replace('.', '').replace(',', '.')) * (x[2] === 'km' ? 1000 : 1) : 0)(k.match(/(\d[\d.,]*) ?(km|m)\b/));
    if (r.b === 'Más') return `Es lo que ${v >= 210 ? 'duran ' + plural(v / 210, 'canción', 'canciones') : 'dura el ' + Math.round(v / 2.1) + ' % de una canción'} de tres minutos y medio.`;
    if (d && r.d === 'Natación') return `A ese ritmo cruzarías el estrecho de Gibraltar, unos 14 km, en ${num(14000 / (d / v) / 3600)} horas.`;
    if (d && /remo|skierg/.test(k)) return `Es un ritmo de ${tiempoTxt(v / d * 500)} cada 500 metros.`;
    if (d && !/trineo|burpee|zancada|granjero/.test(k)) { const h = d / v * 3.6; return `Has ido a ${num(h)} km/h de media${h > 6 ? `: ${num(h / 5)} veces más deprisa que andando` : ''}.`; }
    return v >= 210 ? `Has aguantado lo que duran ${plural(v / 210, 'canción', 'canciones')} de tres minutos y medio.` : `Has acabado en menos de lo que dura una canción.`;
  }
  if (/cima/.test(k)) return `Es el ${num(100 * v / 8849, 0)} % de la altura del Everest.`;
  if (/desnivel|escalad/.test(k)) return `Es como subir ${plural(v / 330, 'vez', 'veces')} la torre Eiffel.`;
  if (r.u === 'km') return `Son ${num(v / 0.4, 0)} vueltas a una pista de atletismo.`;
  if (r.u === 'm') return v >= 105 ? `Son ${plural(v / 105, 'campo', 'campos')} de fútbol, de portería a portería.` : `Son ${plural(v / 4.5, 'coche aparcado', 'coches aparcados')} en fila.`;
  if (r.u === 'cm') return `Es la altura de ${plural(v / 11.5, 'lata de refresco', 'latas de refresco apiladas')}.`;
  if (r.u === 'W') return `Podrías encender ${num(v / 10, 0)} bombillas LED de 10 vatios.`;
  if (k === 'cindy') return `Son unas ${num(v * 30, 0)} repeticiones en 20 minutos.`;
  if (r.u === 'km/h') return `Es el ${num(100 * v / 120, 0)} % de la velocidad máxima en autopista.`;
  return '';
}
function celebrar(r, repaso) {
  const antes = suyasMarcas().filter(x => x.id !== r.id && claveMarca(x) === claveMarca(r)), previa = mejorDe(antes), mejor = !previa || gana(r, previa), d = datoMarca(r);
  const dif = previa && (r.u === 'tiempo' ? (Math.abs(r.v - previa.v) < 60 ? num(Math.abs(r.v - previa.v)) + ' s' : tiempoTxt(Math.abs(r.v - previa.v)) + ' min') : num(Math.abs(maximo(r) - maximo(previa)), r.u === 'kg' ? 1 : 2) + ' ' + (UNIDADES[r.u] || r.u));
  const titulo = repaso ? 'Tu mejor marca' : !previa ? '¡Primera marca!' : mejor ? '¡Nueva marca!' : 'Marca apuntada';
  const v = ventana(`<div class="premio"><p class="copa" aria-hidden="true">${mejor || repaso ? '🏆' : '🏅'}</p><h2>${titulo}</h2><p class="cual">${esc(r.m)}</p><p class="cuanto">${valorTxt(r)}</p>${repaso || !previa ? '' : `<p class="mejora">${mejor ? `${r.u === 'tiempo' && r.b === 'Menos' ? '−' : '+'}${dif} sobre tu mejor marca` : `Tu mejor sigue siendo ${valorTxt(previa)}`}</p>`}
  <section class="sabias"><h3>💡 ¿Sabías que…?</h3>${d.pct ? `<div class="gente" role="img" aria-label="${pctTxt(d.pct)}">${[...Array(10).keys()].map(i => `<i class="${i < Math.round(d.pct.p / 10) ? 'si' : ''}">🧍</i>`).join('')}</div>` : ''}<p>${esc(d.t)}</p>${d.mundo ? `<p class="mundo">🌍 ${esc(d.mundo)}</p>` : ''}${d.falta ? `<p class="mundo">Pon tu género y tu peso en ⚙️ y te comparo con quienes compiten.</p>` : ''}${d.sin ? `<p class="mundo">No hay un dato mundial fiable de esta marca${d.sin.trimEnd()}.</p>` : ''}</section><button class="boton" id="vale">${mejor || repaso ? '¡Vamos!' : 'Entendido'}</button></div>`, 'premiov');
  v.querySelector('#vale').onclick = () => v.close();
}
