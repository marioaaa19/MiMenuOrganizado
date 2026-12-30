// SUPLEMENTOS: lo que toma cada persona, su guía de buen uso y su sitio en el menú de cada día.
// La guía se cambia en la pestaña Suplementos de la hoja, no aquí.
const guiaSup = () => CONFIG.suplementos || [];
const haySup = () => !!S.d.suplementos && guiaSup().length > 0;
const fichaDe = n => SUST.buscarSup(guiaSup(), n);
const comidasPlan = () => { const l = nutri() ? S.d.seguimiento?.comidas : CONFIG.comidas; return l && l.length ? l : ['Desayuno', 'Almuerzo', 'Cena']; };
const momentosSup = () => { const m = CONFIG.momentos || []; return [...m.slice(0, 1), ...comidasPlan(), ...m.slice(1)]; };
const personaSup = n => S.d.casa.personas.find(p => p.n === n) || S.d.casa.personas[Number(n) - 1] || {};
const nombreSup = n => personaSup(n).nombre || 'Persona ' + n;
const diasSup = d => d.length === 7 ? 'Todos los días' : [...d].map(x => ['L', 'M', 'X', 'J', 'V', 'S', 'D'][x - 1]).join(' · ');
const MOM_EMOJI = m => /levant/i.test(m) ? '🌅' : /entren/i.test(m) ? '🏋️' : /dormir/i.test(m) ? '🌙' : '🍽️';

// ---- Avisos de uso: máximo al día, lo que conviene separar y cuándo consultar ----
const UNI = {g: 1e6, gr: 1e6, mg: 1e3, mcg: 1, 'µg': 1, ug: 1};
function medidaSup(t) { // «2.000 UI» → {v: 2000, u: 'ui'}; los pesos, en µg
  const m = /(\d{1,3}(?:\.\d{3})+|\d+(?:[.,]\d+)?)\s*(mg|mcg|µg|μg|ug|gr|g|ui|iu)\b/i.exec(String(t || '').replace(/\u03bc/g, 'µ').replace(/µg/gi, 'ug'));
  if (!m) return null;
  const v = Number(/^\d{1,3}(\.\d{3})+$/.test(m[1]) && !/^0/.test(m[1]) ? m[1].replace(/\./g, '') : m[1].replace(',', '.')), u = m[2].toLowerCase();
  return /ui|iu/.test(u) ? {v, u: 'ui'} : {v: v * UNI[u], u: 'peso'};
}
function pasaMaximo(l, g) { // l: las tomas de un mismo suplemento. Cuenta la media al día: una de 25.000 UI a la semana son 3.571 al día
  for (const t of String(g?.max || '').split(',')) {
    const tope = medidaSup(t), estricto = /</.test(t);
    if (!tope) continue;
    let total = 0, hay = false;
    l.forEach(x => { const q = medidaSup(x.c); if (q && q.u === tope.u) { hay = true; total += q.v * x.d.length / 7; } });
    if (hay && (estricto ? total >= tope.v : total > tope.v * 1.0001)) return t.replace('<', 'menos de ').trim();
  }
  return '';
}
function avisosSup(x) { // x: {id, n, s, c, m, d}
  const g = fichaDe(x.s), p = personaSup(x.n), out = [], mias = S.d.suplementos.filter(y => y.n === x.n && y.id !== x.id && !y.malo.length);
  if (!g) out.push('No tengo su guía. Sigue la etiqueta y pregúntame si tienes dudas.');
  const tope = pasaMaximo([x, ...mias.filter(y => fichaDe(y.s) === g)], g);
  if (g && tope) out.push(`Pasa del máximo orientativo al día (${tope}). Consúltalo antes de seguir.`);
  if (g) mias.filter(y => y.m === x.m && [...y.d].some(k => x.d.includes(k))).forEach(y => {
    const h = fichaDe(y.s), choca = (a, b) => a && b && String(a.sep || '').split(',').some(t => t.trim() && plano(b.n).includes(plano(t)));
    if (choca(g, h) || choca(h, g)) out.push(`Mejor en otro momento que ${y.s}: juntos se aprovechan peor.`);
  });
  const edad = String(p.edad ?? '') === '' ? null : Number(p.edad);
  if (edad !== null && edad < 18) out.push('En menores de 18 años, solo si lo ha indicado un profesional.');
  if (edad > 70 && /70/.test(g?.antes || '')) out.push('Con más de 70 años no se debe tomar.');
  if (/embaraz|lactan/.test(plano(p.salud || '')) && (!g || /embarazo/i.test(g.antes))) out.push('En el embarazo o la lactancia, consulta antes a tu médico o matrona.');
  else if (p.salud && g?.antes) out.push('Me contaste algo de salud: consulta antes a tu médico o en la farmacia.');
  return [...new Set(out)];
}
const FRASE = {Menores: 'tienes menos de 18 años', Embarazo: 'estás embarazada o das el pecho', 'Medicación': 'tomas medicinas', 'Riñón': 'tienes un problema de riñón', 'Corazón': 'tienes un problema de corazón o tensión alta', 'Hígado': 'tienes un problema de hígado', Tiroides: 'tienes un problema de tiroides', Diabetes: 'tienes diabetes', Anticoagulantes: 'tomas anticoagulantes', Hemocromatosis: 'tienes hemocromatosis', 'Defensas bajas': 'tienes las defensas bajas', 'Más de 70 años': 'tienes más de 70 años'};
const consultaSup = g => { const l = String(g.antes || '').split(',').map(x => x.trim()).filter(Boolean).map(x => FRASE[x] || x.toLowerCase()); return l.length ? SUST.enLista(l).replace(/ y ([^y]*)$/, ' o $1') : ''; };

// ---- En el menú del día ----
const delDia = dia => haySup() && !S.hist ? S.d.suplementos.filter(x => !x.malo.length && x.d.includes(String(dia)) && (!nutri() || x.n === S.persona)) : [];
const pastilla = x => `<button class="supl" data-sup="${esc(x.id)}"><i>${esc(fichaDe(x.s)?.e || '💊')}</i><span><b>${esc(x.s)}</b>${x.c ? ' ' + esc(x.c) : ''}${!nutri() && S.d.casa.personas.length > 1 ? `<small>${esc(nombreSup(x.n))}</small>` : ''}</span></button>`;
const suplesDe = (dia, momento) => { const l = delDia(dia).filter(x => x.m === momento); return l.length ? `<div class="suples">${l.map(pastilla).join('')}</div>` : ''; };
function suplesSueltos(dia, comidas, antes) { // los que no van con una comida: al levantarte, arriba; el resto, debajo
  return [...new Set(delDia(dia).map(x => x.m))].filter(m => !comidas.includes(m) && /levant/i.test(m) === antes).sort((a, b) => momentosSup().indexOf(a) - momentosSup().indexOf(b)).map(m => `<section class="suelto"><h2>${MOM_EMOJI(m)} ${esc(m)}</h2>${suplesDe(dia, m)}</section>`).join('');
}
const accesoSup = () => !haySup() || S.hist ? '' : `<button class="pide" id="supl"><i>💊</i><span><b>${S.d.suplementos.length ? 'Mis suplementos' : '¿Tomas suplementos?'}</b>${S.d.suplementos.length ? 'Guía, cantidades y horarios.' : 'Apúntalos y saldrán en tu menú, con su guía.'}</span><em>›</em></button>`;
function activarSuples() {
  $$('[data-sup]').forEach(b => b.onclick = () => { const x = S.d.suplementos.find(y => y.id === b.dataset.sup); if (x) verGuia(x.s, x); });
  const b = $('#supl'); if (b) b.onclick = () => irA('suplementos');
}

// ---- Guía de uno ----
function verGuia(nombre, mio) {
  const g = fichaDe(nombre), av = mio ? avisosSup(mio) : [], menor = mio && Number(personaSup(mio.n).edad || 99) < 18;
  const fila = (e, t, x) => x ? `<div class="gui"><i>${e}</i><p><b>${t}</b>${esc(x)}</p></div>` : '';
  const v = ventana(`<h2>${esc(g?.e || '💊')} ${esc(nombre)}</h2>
  ${mio ? `<p class="mitoma"><b>${esc(mio.c || 'Sin cantidad')}</b> · ${esc(mio.m)} · ${diasSup(mio.d)}</p>` : ''}
  ${av.map(t => `<p class="veto duda">⚠️ ${esc(t)}</p>`).join('')}${mio?.eti?.length ? notaEtiqueta(['sin ' + mio.eti.map(bonito).join(' ni ')]) : ''}
  ${g ? `${fila('🎯', 'Para qué', g.para)}${menor ? '' : fila('⚖️', 'Cantidad habitual', g.cuanto)}${fila('🥄', 'Cómo tomarlo', g.como)}${fila('🚦', 'Máximo al día', g.max && String(g.max).replace(/</g, 'menos de ').replace(/, /g, ' o '))}${fila('↔️', 'Mejor separado de', g.sep)}${fila('⚠️', 'Ten cuidado', g.ojo)}
  ${consultaSup(g) ? `<p class="consulta">🩺 <b>Consulta antes</b> si ${esc(consultaSup(g))}.</p>` : ''}` : '<p>Sigue siempre las instrucciones de la etiqueta y no pases de la cantidad que indica.</p>'}
  <p class="pie">Información general para adultos sanos. No sustituye a tu médico ni a tu farmacéutico. Los suplementos no sustituyen una dieta variada.${g?.fuente ? ` Fuente: ${esc(g.fuente)}.` : ''}</p>
  ${mio ? '<button class="boton" id="cambiaS">Cambiar</button><button class="boton claro" id="quitaS">Ya no lo tomo</button>' : '<button class="boton" id="tomaS">Lo tomo: añadir a mi menú</button>'}`, 'guia');
  const al = (id, fn) => { const b = v.querySelector(id); if (b) b.onclick = fn; };
  al('#cambiaS', () => formSup({...mio})); al('#tomaS', () => formSup({s: nombre}));
  al('#quitaS', e => conBoton(e.target, async () => { recibir(await pedir({a: 'quitarSuplemento', id: mio.id})); v.close(); repintarSup(); toast('Quitado de tu menú.', true); }));
}
function repintarSup() { const y = scrollY; if (S.vista === 'suplementos') verSuplementos(); else if (S.vista === 'menu' && $('#grande')) verMenu(); scrollTo(0, y); }

// ---- Añadir o cambiar ----
function elegirSup() {
  const v = ventana(`<h2>¿Qué tomas?</h2><div class="opciones">${guiaSup().map((g, i) => `<button data-i="${i}"><i>${esc(g.e)}</i><span><b>${esc(g.n)}</b><small>${esc(g.para)}</small></span></button>`).join('')}<button data-otro><i>✏️</i><span><b>Otro</b><small>Escríbelo tú</small></span></button></div>`, 'guia');
  v.querySelectorAll('[data-i]').forEach(b => b.onclick = () => formSup({s: guiaSup()[b.dataset.i].n}));
  v.querySelector('[data-otro]').onclick = () => formSup({s: '', otro: true});
}
function formSup(x) {
  const g = x.s ? fichaDe(x.s) : null, ms = momentosSup(), P = S.d.casa.personas;
  x.n = x.n || (nutri() || P.length < 2 ? S.persona : ''); x.d = x.d || '1234567';
  if (!P[Number(x.n) - 1] && x.n) x.n = '1';
  x.m = x.m || (g && ms.includes(g.m) ? g.m : comidasPlan()[0]);
  const varias = P.length > 1, menor = () => Number(personaSup(x.n).edad || 99) < 18;
  const v = ventana(`<h2>${esc(g?.e || '💊')} ${x.s ? esc(x.s) : 'Otro suplemento'}</h2><form id="fsup">
  ${x.otro ? '<label>Nombre<input name="s" maxlength="60" required placeholder="Espirulina"></label>' : ''}
  ${varias && !x.id ? `<p class="rotulo">¿Quién lo toma?</p><div class="chips" id="quienS">${P.map((p, i) => `<button type="button" class="chip" data-n="${i + 1}" aria-pressed="${x.n === String(i + 1)}">${esc(p.nombre || 'Persona ' + (i + 1))}</button>`).join('')}</div>` : ''}
  <label>Cantidad que tomas<input name="c" maxlength="40" value="${esc(x.c || '')}" placeholder="${esc(g && medidaSup(g.cuanto) ? 'Por ejemplo: ' + /[\d.,]+\s*\S+/.exec(g.cuanto)[0] : 'Por ejemplo: 1 cápsula')}"></label>${g?.cuanto ? `<p class="aviso2" id="cuantoS">Lo habitual en adultos: ${esc(g.cuanto)}</p>` : ''}
  <p class="rotulo">¿Cuándo?</p><div class="chips" id="cuandoS">${ms.map(m => `<button type="button" class="chip" data-m="${esc(m)}" aria-pressed="${m === x.m}">${esc(m)}</button>`).join('')}</div>
  <p class="rotulo">¿Qué días?</p><div class="diasS">${['L', 'M', 'X', 'J', 'V', 'S', 'D'].map((d, i) => `<button type="button" data-d="${i + 1}" aria-label="${DIAS[i]}" aria-pressed="${x.d.includes(String(i + 1))}">${d}</button>`).join('')}</div>
  <div id="avisoS" aria-live="polite"></div><button class="boton">${x.id ? 'Guardar' : 'Añadir a mi menú'}</button></form>`, 'guia');
  const f = v.querySelector('#fsup'), mira = () => {
    x.c = f.c.value.trim(); if (x.otro) x.s = f.s.value.trim();
    const cu = v.querySelector('#cuantoS'); if (cu) cu.hidden = !!x.n && menor();
    v.querySelector('#avisoS').innerHTML = x.s && x.n && x.d ? avisosSup({...x, id: x.id || ''}).map(t => `<p class="veto duda">⚠️ ${esc(t)}</p>`).join('') : '';
  };
  const uno = (s, fn) => v.querySelectorAll(s + ' button').forEach(b => b.onclick = () => { v.querySelectorAll(s + ' button').forEach(y => y.setAttribute('aria-pressed', y === b)); fn(b.dataset); mira(); });
  uno('#quienS', d => { x.n = d.n; }); uno('#cuandoS', d => { x.m = d.m; });
  v.querySelectorAll('.diasS button').forEach(b => b.onclick = () => { const d = b.dataset.d; x.d = x.d.includes(d) ? x.d.replace(d, '') : [...x.d, d].sort().join(''); b.setAttribute('aria-pressed', x.d.includes(d)); mira(); });
  f.oninput = mira; mira();
  f.onsubmit = e => {
    e.preventDefault(); mira();
    if (!x.n) return toast('Elige quién lo toma.');
    if (!x.d) return toast('Elige al menos un día.');
    conBoton(f.querySelector('.boton'), async () => {
      recibir(await pedir({a: 'suplemento', persona: x.n, d: {id: x.id, s: x.s, c: x.c, m: x.m, d: x.d}}));
      v.close(); repintarSup(); toast(x.id ? 'Guardado.' : 'Añadido: ya sale en tu menú.', true);
    });
  };
}

// ---- Pantalla «Mis suplementos» ----
const REGLAS = [['🥗', 'No sustituyen una dieta variada.'], ['🏷️', 'Lee la etiqueta y no pases de la cantidad que indica.'], ['🌿', '«Natural» no quiere decir seguro.'], ['🩺', 'Díselo a tu médico si tomas medicinas, estás embarazada o te van a operar.'], ['🧒', 'En menores, solo si lo indica un profesional.'], ['🛍️', 'Compra en farmacias y tiendas de confianza. Desconfía de los milagros.']];
function verSuplementos() {
  const P = S.d.casa.personas, varias = P.length > 1, l = S.d.suplementos || [];
  const fila = x => `<button class="opcion" data-sup="${esc(x.id)}"><i>${esc(fichaDe(x.s)?.e || '💊')}</i><span><b>${esc(x.s)}</b>${x.malo.length ? `🛑 No sale en tu menú: choca con tus alergias (${esc(x.malo.join(', '))}).` : `${esc([x.c, x.m, diasSup(x.d)].filter(Boolean).join(' · '))}${avisosSup(x).length ? ' <em class="ojoS">⚠️ Míralo</em>' : ''}`}</span><em>›</em></button>`;
  $('#vista').innerHTML = `<button class="volver">← Menú</button><h1 class="tit">Mis suplementos</h1>
  ${l.length ? P.map((p, i) => { const suyos = l.filter(x => x.n === String(i + 1)); return suyos.length ? `${varias ? `<h2 class="titulillo">${esc(p.nombre || 'Persona ' + (i + 1))}</h2>` : ''}<div class="filas">${suyos.map(fila).join('')}</div>` : ''; }).join('') : '<div class="vacio"><i>💊</i><h2>Aún no has apuntado ninguno</h2><p>Los que añadas saldrán en tu menú de cada día.</p></div>'}
  <button class="boton" id="masS">+ Añadir suplemento</button>
  <section class="grupo buenuso"><h2>Guía de buen uso</h2>${REGLAS.map(r => `<p><i>${r[0]}</i>${r[1]}</p>`).join('')}<small>Fuente: decálogo de la AESAN.</small></section>
  <details class="grupo todosS"><summary>Ver la guía de cada suplemento</summary><div class="chips">${guiaSup().map((g, i) => `<button class="chip" data-g="${i}">${esc(g.e)} ${esc(g.n)}</button>`).join('')}</div></details>`;
  $('.volver').onclick = () => irA('menu'); $('#masS').onclick = elegirSup; activarSuples();
  $$('[data-g]').forEach(b => b.onclick = () => verGuia(guiaSup()[b.dataset.g].n));
}

// ---- «Sin problema»: un plato con algo que no le gusta se queda si él quiere. Con una alergia, no ----
const nombraRev = m => SUST.enLista(m.revisar.que.length ? m.revisar.que : m.revisar.duda.map(x => `«${x}»`));
const avisoRevisar = m => !m.revisar ? '' : m.revisar.alergia ? `<span class="mirar grave">🛑 ${m.revisar.que.length ? `Alergia: lleva ${esc(nombraRev(m))}` : `No sé si ${esc(nombraRev(m))} lleva algo de tus alergias`}</span>` : `<span class="mirar">👀 Míralo antes: lleva ${esc(nombraRev(m))}</span>`;
function activarVisto(dia) {
  const manda = (b, no) => { const m = dia[b.dataset.ok || b.dataset.nook]; return conBoton(b, () => aplicarVisto(m, no)); };
  $$('[data-ok]').forEach(b => b.onclick = e => {
    e.preventDefault(); e.stopPropagation(); // va dentro de la tarjeta: no la abre ni la cierra
    const m = dia[b.dataset.ok];
    if (!m.revisar.alergia) return manda(b, false);
    const v = ventana(`<div class="alto"><i>🛑</i><h2>No se puede dejar</h2><p>${m.revisar.que.length ? `Este plato lleva <b>${esc(nombraRev(m))}</b>, y en tus alergias tienes <b>${esc(SUST.enLista(m.revisar.de))}</b>.` : `No sé si <b>${esc(nombraRev(m))}</b> lleva algo de tus alergias.`}</p><p>Tienes que sustituirlo.</p></div>${cambiable(m) ? '<button class="boton" id="cambiaA">🔄 Sustituir</button>' : ''}`);
    const c = v.querySelector('#cambiaA'); if (c) c.onclick = () => abrirOpciones(m);
  });
  $$('[data-nook]').forEach(b => b.onclick = () => manda(b, true));
}
async function aplicarVisto(m, no) {
  const sem = semanaVista(), f = fechaDe(sem.lunes, S.dia), y = scrollY;
  recibir(await pedir({a: 'visto', semana: sem.lunes, dia: (f.getUTCDay() + 6) % 7 + 1, comida: m.comida, plato: m.plato, no}));
  if (S.vista === 'menu' && $('#grande') && !S.hist) { verMenu(); scrollTo(0, y); }
  toast(no ? 'Vale, te lo vuelvo a marcar.' : 'Perfecto, se queda en tu menú.', true);
}
