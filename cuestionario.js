// Cuestionario de salud: sale al abrir la app y hay que acabarlo para seguir. Las preguntas están en la pestaña Preguntas de la hoja.
// La cuenta de qué pregunta toca es la misma que hace Code.gs (tocaPregunta y sumarSalud): si cambias una, cambia la otra.
const COMUNES = ['Hipertensión', 'Colesterol o triglicéridos altos', 'Diabetes tipo 2 o prediabetes', 'Hipotiroidismo', 'Colon irritable', 'Reflujo', 'Gastritis o úlcera', 'Celiaquía', 'Anemia por falta de hierro', 'Ovario poliquístico', 'Embarazo', 'Lactancia'];
const SOLO_MUJER = ['Embarazo', 'Lactancia', 'Ovario poliquístico', 'Diabetes gestacional'];
const sola = t => /^(no\b|nada|ninguna|bien$)/i.test(t), escribe = t => /…$/.test(t);
const hayCuest = () => !!(S.d && S.d.cuestionario && CONFIG.preguntas?.length);
const faltaCuest = () => hayCuest() && S.d.cuestionario.pendiente && navigator.onLine && !S.saltado;

function cuentaDe(p, sel, r) { // qué preguntas le tocan, con las enfermedades elegidas y las que se deducen
  const primera = S.d.cuestionario.personas[0].n === p.n, base = CONFIG.enfermedades || [], l = [...sel];
  const toca = q => (q.plan === 'Todos' || q.plan === S.d.tipo) && Number(p.edad) >= q.edad && (!q.casa || primera) && (!q.para.length || q.para.some(x => l.some(n => plano(n) === plano(x))));
  for (let otra = true; otra;) {
    otra = false;
    CONFIG.preguntas.filter(q => r[q.id] && toca(q)).forEach(q => q.op.filter(o => o[1] && r[q.id][0].includes(o[0])).forEach(o => {
      if (l.includes(o[1]) || /^diabetes/.test(plano(o[1])) && l.some(x => /^diabetes/.test(plano(x))) || l.some(x => base.find(y => y.n === x)?.quita.includes(plano(o[1])))) return;
      l.push(o[1]); otra = true;
    }));
  }
  return CONFIG.preguntas.filter(toca);
}
const lista = C => cuentaDe(C.p, C.sel, C.r);
const contestada = (C, q) => C.r[q.id]?.[0].length > 0 && (q.tipo === 'Enfermedades' || C.r[q.id][0].every(v => q.op.some(o => o[0] === v)));
const nuevaCuenta = p => ({p, sel: [...p.sel], otra: p.otra || '', r: structuredClone(p.r || {}), ruta: []});

function cuestionario(editar) {
  const g = S.d.cuestionario.personas;
  if (editar) return g.length > 1 ? elegirQuien(g) : resumenCuest(nuevaCuenta(g[0]));
  const C = g.map(nuevaCuenta).find(x => lista(x).some(q => !contestada(x, q)));
  if (!C) { S.saltado = true; return pintar(); } // no le falta nada: no se queda atascado aquí
  C.antes = Object.keys(C.r).length > 0;
  const b = guardado.leer('cuest');
  if (b && b.n === C.p.n && b.de === yoUsuario()) { C.sel = b.sel; C.otra = b.otra; C.r = b.r; C.sigue = true; }
  portada(C, g);
}
function marcoCuest(C, dentro, atras, avance) {
  const g = S.d.cuestionario.personas, quien = g.length > 1 ? C?.p.nombre || (C ? 'Persona ' + C.p.n : '') : '';
  app.className = 'alta cuest';
  app.innerHTML = `<header>${atras ? '<button type="button" id="atras">← Atrás</button>' : '<span></span>'}${quien ? `<p class="quien">👤 ${esc(quien)}</p>` : ''}</header>${avance == null ? '' : `<div class="progreso"><span style="width:${avance}%"></span></div>`}<form id="cuest" novalidate>${dentro}</form>
  ${CONFIG.whatsapp ? `<p class="duda"><a href="https://wa.me/${esc(CONFIG.whatsapp)}" target="_blank" rel="noopener">¿Dudas? Escríbeme</a></p>` : ''}`;
  if (atras) $('#atras').onclick = atras;
  scrollTo(0, 0);
  const h = $('h1'); h.tabIndex = -1; h.focus({preventScroll: true});
}
function portada(C, g) {
  const n = lista(C).filter(q => !contestada(C, q)).length, nom = pila(C.p.nombre) || 'Persona ' + C.p.n;
  marcoCuest(C, `<p class="granE">${C.antes ? '✏️' : '📝'}</p><h1>${C.antes || C.sigue ? 'Me falta saber algo más' : g.length > 1 ? `Cuéntame de ${esc(nom)}` : 'Cuéntame de ti'}</h1>
  <p>Con las respuestas elijo el tipo de dieta y preparo ${sois('tu menú', 'vuestro menú')}.</p>${g.length > 1 ? `<p>Responde por <b>${esc(nom)}</b>. Te lo pregunto de cada persona.</p>` : ''}
  <button class="boton">${n === 1 ? 'Responder 1 pregunta' : `Empezar: ${n} preguntas`}</button>`);
  $('#cuest').onsubmit = e => { e.preventDefault(); siguiente(C); };
}
function siguiente(C, q) {
  const l = lista(C), faltan = l.filter(x => !contestada(C, x));
  if (q) C.ruta.push(q.id);
  if (!C.editar) guardado.poner('cuest', {n: C.p.n, de: yoUsuario(), sel: C.sel, otra: C.otra, r: C.r});
  if (faltan.length) return pregunta(C, (q && faltan.find(x => l.indexOf(x) > l.indexOf(q))) || faltan[0]);
  C.editar ? resumenCuest(C) : enviarCuest(C);
}
function pregunta(C, q) {
  const l = lista(C), hechas = l.filter(x => contestada(C, x)).length, era = C.r[q.id] || [[], ''];
  let v = era[0].slice(), sel = [...C.sel], todas = false;
  const atras = () => { const id = C.ruta.pop(), x = id && lista(C).find(y => y.id === id); x ? pregunta(C, x) : C.editar ? resumenCuest(C) : portada(C, S.d.cuestionario.personas); };
  const varias = q.tipo !== 'Una';
  if (q.tipo === 'Enfermedades') {
    marcoCuest(C, `<h1>${esc(q.q)}</h1><label>Busca la tuya<input id="busca" autocomplete="off" placeholder="Tiroides, colon, embarazo…"></label><div class="ops" id="ops"></div><label>¿No está? Escríbela<input id="otra" maxlength="200" value="${esc(C.otra)}"></label><div class="fijo"><button class="boton">Siguiente</button></div>`, atras, 100 * hechas / l.length);
    const base = (CONFIG.enfermedades || []).filter(e => !(C.p.genero === 'Hombre' && SOLO_MUJER.includes(e.n)) || sel.includes(e.n));
    let nada = !sel.length && !C.otra && v.length > 0;
    const pinta = () => {
      const w = plano($('#busca').value), orden = [...base].sort((a, b) => (COMUNES.indexOf(a.n) + 1 || 99) - (COMUNES.indexOf(b.n) + 1 || 99));
      const ver = w ? base.filter(e => plano(e.n + ' | ' + e.busca).includes(w)) : orden.filter(e => todas || sel.includes(e.n) || COMUNES.includes(e.n));
      $('#ops').innerHTML = `${w ? '' : `<button type="button" data-nada aria-pressed="${nada}">${esc(q.op[0]?.[0] || 'Ninguna')}</button>`}${ver.map(e => `<button type="button" data-e="${esc(e.n)}" aria-pressed="${sel.includes(e.n)}">${esc(e.n)}</button>`).join('')}${w && !ver.length ? '<p>No la encuentro. Escríbela abajo.</p>' : ''}${w || todas || ver.length === base.length ? '' : '<button type="button" class="mas" id="todas">Ver todas</button>'}`;
      $$('[data-e]').forEach(b => b.onclick = () => { const n = b.dataset.e; sel = sel.includes(n) ? sel.filter(x => x !== n) : [...sel, n]; nada = false; if (w) $('#busca').value = ''; pinta(); });
      if ($('[data-nada]')) $('[data-nada]').onclick = () => { nada = !nada; if (nada) { sel = []; $('#otra').value = ''; } pinta(); };
      if ($('#todas')) $('#todas').onclick = () => { todas = true; pinta(); };
    };
    $('#busca').oninput = pinta; $('#busca').onkeydown = e => { if (e.key === 'Enter') e.preventDefault(); };
    $('#otra').oninput = () => { if ($('#otra').value.trim() && nada) { nada = false; pinta(); } };
    $('#cuest').onsubmit = e => {
      e.preventDefault();
      const otra = $('#otra').value.trim();
      if (!sel.length && !otra && !nada) return toast('Toca las tuyas o «Ninguna».');
      C.sel = sel; C.otra = otra; C.r[q.id] = [sel.length ? sel : [otra ? 'Otra' : 'Ninguna'], otra];
      siguiente(C, q);
    };
    return pinta();
  }
  marcoCuest(C, `<h1>${esc(q.q)}</h1>${q.para.length ? `<p class="por">Por: ${esc(q.para.filter(x => nombresDe(C).some(n => plano(n) === plano(x))).join(', ') || q.para[0])}</p>` : ''}${varias ? '<p>Puedes marcar varias.</p>' : ''}<div class="ops">${q.op.map(o => `<button type="button" data-o="${esc(o[0])}" aria-pressed="${v.includes(o[0])}">${esc(o[0].replace(/…$/, ''))}</button>`).join('')}</div><label id="cual" hidden>¿Cuál? Escríbelo<input id="detalle" maxlength="200" autocomplete="off" value="${esc(era[1])}"></label><div class="fijo"${varias || v.length ? '' : ' hidden'}><button class="boton">Siguiente</button></div>`, atras, 100 * hechas / l.length);
  const estado = () => { $$('[data-o]').forEach(b => b.setAttribute('aria-pressed', v.includes(b.dataset.o))); $('#cual').hidden = !v.some(escribe); };
  const sigue = () => {
    if (!v.length) return toast('Toca una respuesta.');
    const d = v.some(escribe) ? $('#detalle').value.trim() : '';
    if (v.some(escribe) && !d) { $('#detalle').focus(); return toast('Escríbelo en una línea.'); }
    C.r[q.id] = [v, d]; siguiente(C, q);
  };
  $$('[data-o]').forEach(b => b.onclick = () => {
    const o = b.dataset.o;
    if (!varias) v = [o]; else if (v.includes(o)) v = v.filter(x => x !== o); else v = sola(o) ? [o] : [...v.filter(x => !sola(x)), o];
    estado();
    if (escribe(o) && v.includes(o)) { $('.fijo').hidden = false; $('#detalle').focus(); } else if (!varias) { const f = $('#cuest'); $$('[data-o]').forEach(x => x.disabled = true); setTimeout(() => { if (f.isConnected) sigue(); }, 180); }
  });
  $('#cuest').onsubmit = e => { e.preventDefault(); sigue(); };
  estado();
}
const nombresDe = C => { const l = [...C.sel]; CONFIG.preguntas.forEach(q => q.op.forEach(o => { if (o[1] && C.r[q.id]?.[0].includes(o[0])) l.push(o[1]); })); return l; };
async function enviarCuest(C) {
  marcoCuest(C, '<p class="granE">⏳</p><h1>Guardando…</h1>');
  const suyas = lista(C).filter(q => q.tipo !== 'Enfermedades').reduce((o, q) => ({...o, [q.id]: C.r[q.id]}), {});
  try {
    const r = await pedir({a: 'cuestionario', persona: C.p.n, sel: C.sel, otra: C.otra, r: suyas});
    guardado.poner('cuest', null); recibir(r);
  } catch (e) {
    if (!S.d) return; // la sesión ha caducado: ya está en la entrada
    marcoCuest(C, `<p class="granE">📶</p><h1>No se ha guardado</h1><p>${esc(e.message)}</p><button class="boton">Probar otra vez</button><button type="button" class="boton claro" id="luego">${C.editar ? 'Salir sin guardar' : 'Seguir y guardarlo luego'}</button>`);
    $('#cuest').onsubmit = x => { x.preventDefault(); enviarCuest(C); };
    $('#luego').onclick = () => { if (!C.editar) S.saltado = true; pintar(); };
    return;
  }
  if (S.d.cuestionario?.pendiente) return cuestionario();
  pintar(); scrollTo(0, 0); toast(C.editar ? 'Guardado. Lo tendré en cuenta en tu próximo menú.' : '¡Gracias! Ya puedo preparar tu menú a medida.', true);
  alEntrar();
}
// ---------- Cambiar las respuestas, desde ⚙️ ----------
function elegirQuien(g) {
  marcoCuest(null, `<h1>¿De quién?</h1><div class="ops">${g.map((p, i) => `<button type="button" data-i="${i}">${esc(p.nombre || 'Persona ' + p.n)}</button>`).join('')}</div>`, pintar);
  $$('[data-i]').forEach(b => b.onclick = () => resumenCuest(nuevaCuenta(g[b.dataset.i])));
}
function resumenCuest(C) {
  C.editar = true; C.ruta = [];
  const l = lista(C);
  marcoCuest(C, `<h1>Mi cuestionario</h1><p>Toca lo que haya cambiado.</p><div class="ops resp">${l.map(q => { const r = C.r[q.id], t = q.tipo === 'Enfermedades' ? [...C.sel, C.otra].filter(Boolean).join(', ') || 'Ninguna' : r ? r[0].map(x => x.replace(/…$/, '')).join(', ') + (r[1] ? ': ' + r[1] : '') : 'Sin contestar'; return `<button type="button" data-q="${esc(q.id)}"><small>${esc(q.q)}</small>${esc(t)}</button>`; }).join('')}</div><div class="fijo"><button class="boton">Guardar</button></div>`, pintar);
  $$('[data-q]').forEach(b => b.onclick = () => pregunta(C, l.find(q => q.id === b.dataset.q)));
  $('#cuest').onsubmit = e => { e.preventDefault(); const f = lista(C).find(q => !contestada(C, q)); f ? pregunta(C, f) : enviarCuest(C); };
}

// ---------- Aviso para activar las notificaciones ----------
function alEntrar() { // primero el tutorial, si no lo ha visto, o las novedades. Al cerrar, el aviso
  if (!S.d || app.className !== 'dentro') return;
  const tuto = !tutorialVisto();
  if (tuto) { // las novedades esperan a la próxima vez. A un cliente nuevo no le salen: para él todo es nuevo
    if (guardado.leer('novedades') === null && window.NOVEDADES?.length) guardado.poner('novedades', window.NOVEDADES[0].v);
    S.novedades = true; S.aPedir = false; verTutorial();
  } else avisarNovedades();
  const v = document.querySelector('#ventana');
  const sigue = () => { if (!S.d) return; if (tuto) apuntarTutorial(); if (tuto && S.aPedir) return; faltaCuest() ? pintar() : avisarNotis(); }; // puede haber llegado una pregunta nueva mientras leía
  if (v?.open) v.alCerrar = sigue; else avisarNotis();
}
async function avisarNotis() {
  const cada = CONFIG.avisos?.cada, r = S.d?.recordatorios;
  if (!cada || !r || !CONFIG.clavePush || ahora() - (guardado.leer('notis') || 0) < cada * 864e5) return;
  const sinInstalar = esIphone && !instalada();
  if (!sinInstalar && !puedeAvisar()) return; // este navegador no puede: no se insiste
  let sub = null;
  try { sub = await suscripcion(); } catch { /* sin avisos */ }
  if (!S.d || app.className !== 'dentro' || S.vista === 'avisos' || document.querySelector('dialog[open]')) return;
  if (sub && r.moviles > 0 && Notification.permission === 'granted') return;
  guardado.poner('notis', ahora());
  const pinta = () => {
    const cerrado = !sinInstalar && Notification.permission === 'denied';
    const l = nutri() ? [['📒', 'Tu diario, cada noche'], ['⚖️', 'Tu peso, cuando toque'], ['🥕', 'Pedir tu menú a tiempo'], ['🍽️', 'Tu menú nuevo, en cuanto esté']] : [['🥕', 'Pedir tu menú a tiempo'], ['🍽️', 'Tu menú nuevo, en cuanto esté']];
    const v = ventana(`<p class="granE">🔔</p><h2>Activa los avisos</h2><p>${nutri() ? '<b>Lo que apuntas cada día es lo que me deja ajustar tu plan.</b> Si se te olvida, tu próximo menú sale a ciegas.' : '<b>Lo que me cuentas cada semana es lo que hace que el menú sea tuyo.</b> Si se te pasa el plazo, sale sin tu despensa ni tus cambios.'}</p><ul>${l.map(([e, t]) => `<li><i>${e}</i>${t}</li>`).join('')}</ul>
    ${sinInstalar ? '<p class="nota"><b>En iPhone, primero instala la app</b>En Safari, toca Compartir y «Añadir a pantalla de inicio». Ábrela desde ahí y te ayudo a activarlos.</p><button class="boton" id="luego">Entendido</button>'
      : cerrado ? '<p class="nota"><b>Están bloqueados en este móvil</b>Ve a los ajustes del móvil, busca las notificaciones de esta app o de tu navegador y permítelas.</p><button class="boton" id="luego">Entendido</button>'
      : '<button class="boton verde" id="activa">Activar avisos</button><button class="boton claro" id="luego">Ahora no</button>'}`, 'notis');
    v.alCerrar = () => { if (faltaCuest() && app.className === 'dentro') pintar(); };
    v.querySelector('#luego').onclick = () => v.close();
    const a = v.querySelector('#activa');
    if (a) a.onclick = () => conBoton(a, async () => { try { await activarMovil(); } catch (e) { if (Notification.permission === 'denied') return pinta(); throw e; } v.close(); toast('Avisos activados. Cámbialos cuando quieras en ⚙️.', true); });
  };
  pinta();
}
