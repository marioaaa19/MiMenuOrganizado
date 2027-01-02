// BOT DE AYUDA. Las preguntas y respuestas se editan en la pestaña Ayuda de la hoja, no aquí.
// El cliente solo pulsa. Si no encuentra su problema, la hoja manda un correo.
(() => {
  const b = document.createElement('button');
  b.id = 'bot'; b.setAttribute('aria-label', 'Ayuda'); b.innerHTML = '<i>💬</i><span>Ayuda</span>';
  b.onclick = () => abrirAyuda();
  document.body.append(b);
  addEventListener('scroll', () => b.classList.toggle('mini', scrollY > 40), {passive: true}); // al bajar se encoge para no tapar
})();
// IDEAS Y ERRORES DE LA APP. Se guarda en la pestaña Sugerencias. Su estado y tu respuesta se cambian allí
const TIPOS_IDEA = [['Idea', '💡', 'Una idea', 'Me gustaría poder…'], ['Error', '🐞', 'Algo falla', 'He tocado… y ha pasado…'], ['Me gusta', '💚', 'Algo que me gusta', 'Lo que más uso es…']];
const ESTADO_IDEA = {'Nueva': '📬 Recibida', 'En marcha': '🛠️ En marcha', 'Hecha': '✅ Hecha', 'No por ahora': '⏸️ No por ahora'};
function verIdeas(hecho) {
  const b = S.idea = S.idea || {tipo: 'Idea', donde: '', texto: ''}, sitios = [...pestanas().map(p => p[2]), 'Otra cosa'], mias = S.d.ideas || [];
  const v = ventana(`<h2>Ideas y errores</h2>${hecho ? '<p class="hecho" role="status">✅ ¡Gracias! Ya lo tengo.</p>' : '<p>Ayúdame a mejorar la app.</p>'}
  <form id="idea"><div class="chips" role="group" aria-label="Qué es">${TIPOS_IDEA.map(([k, e, t]) => `<button type="button" class="chip" data-tipo="${k}" aria-pressed="${b.tipo === k}">${e} ${t}</button>`).join('')}</div>
  <p class="rotulo" id="rdonde">¿En qué parte?</p><div class="chips" role="group" aria-labelledby="rdonde">${sitios.map(x => `<button type="button" class="chip" data-donde="${esc(x)}" aria-pressed="${b.donde === x}">${esc(x)}</button>`).join('')}</div>
  <label>Cuéntamelo<textarea name="texto" rows="4" maxlength="600">${esc(b.texto)}</textarea></label><p class="peq" id="conMovil">Va también el modelo de tu móvil, para encontrar el fallo.</p><p class="veto" id="malIdea" role="alert" hidden></p><button class="boton">Enviar</button></form>
  <p class="peq">Aquí va lo de la app. Para tu menú, usa Observaciones, y las alergias ponlas en ${miSitio()}.</p>
  ${mias.length ? `<h3>Lo que me has contado</h3><ul class="ideas">${mias.map(x => `<li><b>${esc(ESTADO_IDEA[x.estado] || x.estado)}</b><span>${esc(x.texto)}</span>${x.respuesta ? `<p>💬 ${esc(x.respuesta)}</p>` : ''}</li>`).join('')}</ul>` : ''}`, 'ideasV');
  const f = v.querySelector('#idea'), pinta = () => {
    f.querySelectorAll('[data-tipo]').forEach(x => x.setAttribute('aria-pressed', x.dataset.tipo === b.tipo)); f.querySelectorAll('[data-donde]').forEach(x => x.setAttribute('aria-pressed', x.dataset.donde === b.donde));
    f.texto.placeholder = TIPOS_IDEA.find(x => x[0] === b.tipo)[3]; f.querySelector('#conMovil').hidden = b.tipo !== 'Error';
  }, mal = t => { const m = f.querySelector('#malIdea'); m.textContent = t; m.hidden = !t; };
  f.querySelectorAll('[data-tipo]').forEach(x => x.onclick = () => { b.tipo = x.dataset.tipo; pinta(); });
  f.querySelectorAll('[data-donde]').forEach(x => x.onclick = () => { b.donde = b.donde === x.dataset.donde ? '' : x.dataset.donde; pinta(); });
  f.texto.oninput = () => { b.texto = f.texto.value; mal(''); }; // si cierra sin enviar, lo escrito se conserva
  f.onsubmit = e => {
    e.preventDefault();
    if (!b.texto.trim()) { mal('Escribe algo primero.'); return f.texto.focus(); }
    conBoton(f.querySelector('.boton'), async () => {
      let r;
      try { r = await pedir({a: 'idea', tipo: b.tipo, donde: b.donde, texto: b.texto, version: window.NOVEDADES?.[0]?.v || '', ...(b.tipo === 'Error' ? {movil: navigator.userAgent} : {})}); } catch (x) { if (!S.d || !f.isConnected) throw x; return mal(x.message); }
      if (!S.d) return;
      recibir(r); S.idea = null;
      if (f.isConnected) verIdeas(true); else toast('¡Gracias! Ya lo tengo.', true);
    });
  };
  pinta();
}
// TUTORIAL. Sale solo la primera vez que entra cada cliente en su móvil. Después está en 💬 y en ⚙️.
// Para cambiar un texto, edítalo aquí. Cada paso: título, pestaña que se señala y lista de [emoji, título, explicación]
function pasosTutorial() {
  const n = nutri(), c = S.d.cierre || {}, varios = S.d.casa.personas.length > 1, plazo = c.abierto && c.limite > ahora() && c.texto;
  return [
    {e: '👋', t: 'Así funciona tu app', l: [['☀️', 'Cada día', 'Mira qué toca comer'], n ? ['🌙', 'Cada noche', 'Apunta cómo ha ido'] : ['🛒', 'En el súper', 'Marca lo que compras'], ['🥕', 'Cada semana', 'Pide tu próximo menú']], p: 'Te lo enseño en un minuto.'},
    {e: '☀️', t: 'Cada día: tu menú', v: 'menu', l: [['👆', 'Toca una comida', n ? 'Ves la receta y tus cantidades' : 'Ves los ingredientes y la receta'], ['🔄', '¿No te encaja?', 'Toca «Sustituir» y elige otra opción'], ['👍', '¿Te ha gustado?', 'Dímelo con 👍 o 👎'], ...(n ? [['🛒', 'En el súper', 'Marca en «Compra» lo que ya tienes']] : [])]},
    n ? {e: '🌙', t: 'Cada noche: tu diario', v: 'diario', l: [['✓', 'Tus comidas', 'Cuáles has hecho y cuáles no'], ['💧', 'Agua, sueño y energía', 'Y si algo te ha sentado mal'], ['💪', 'Entreno y peso', 'Cuando toque, con los botones de abajo'], ['💾', 'Toca «Guardar el día»', 'Si no, no se guarda']], p: varios ? 'Son 2 minutos. Arriba, elige de quién es el diario.' : 'Son 2 minutos.'}
      : {e: '🛒', t: 'En el súper: tu lista', v: 'compra', l: [['✅', 'Marca lo que compras', 'Funciona también sin cobertura'], ['🔄', '¿Has cambiado un plato?', 'La lista se ajusta sola'], ['⚖️', 'Peso y entrenos', 'Si quieres, apúntalos en su pestaña']]},
    {e: '🥕', t: 'Cada semana: pide tu menú', v: n ? 'despensa' : 'despensa observaciones', num: true, l: [['1', 'Despensa', 'Apunta lo que tienes por gastar'], ['2', 'Observaciones', n ? 'Dentro de Despensa: cenas fuera, invitados…' : 'Cenas fuera, invitados, antojos…'], ['3', '«Ya está todo: pedir mi menú»', 'Es el botón verde de abajo'], ['4', 'Repasa y confirma', '¡Y ya me llega!']], p: plazo ? `Esta vez tienes hasta ${esc(c.texto)}.` : 'Hazlo antes de que acabe la cuenta atrás.'},
    {e: '🎉', t: '¡Ya lo tienes!', l: [['🎓', 'El tutorial se queda guardado', 'Arriba, en 💬 y en ⚙️'], ['💬', '¿Alguna duda?', 'Toca 💬 y busca tu pregunta'], ['🔔', '¿Se te olvida?', 'Pon recordatorios en ⚙️']], fin: true}
  ];
}
function verTutorial(i = 0) {
  const pasos = pasosTutorial(), x = pasos[i], pide = x.fin && S.d.cierre?.abierto && !S.d.pedido;
  const v = ventana(`<div class="tcab"><i aria-hidden="true">${x.e}</i><p class="tpun" role="img" aria-label="Paso ${i + 1} de ${pasos.length}">${pasos.map((_, k) => `<span${k === i ? ' class="ya"' : ''}></span>`).join('')}</p></div><h2 tabindex="-1">${x.t}</h2>
  ${x.v ? `<div class="tnav" aria-hidden="true">${pestanas().map(p => `<span${x.v.split(' ').includes(p[0]) ? ' class="ya"' : ''}><i>${p[1]}</i>${p[2]}</span>`).join('')}</div>` : ''}
  <ul class="${x.num ? 'tnum' : ''}">${x.l.map(([e, t, d]) => `<li><i aria-hidden="true">${e}</i><span><b>${t}</b>${d}</span></li>`).join('')}</ul>${x.p ? `<p>${x.p}</p>` : ''}
  <div class="tfijo"><div class="tpie">${i ? '<button class="boton claro" id="tatras">Atrás</button>' : '<button class="boton claro" id="tfin">Saltar</button>'}${x.fin ? `<button class="boton" id="tfin">${S.d.semanas.length ? 'Ver mi menú' : 'Empezar'}</button>` : '<button class="boton" id="tsigue">Siguiente</button>'}</div>${pide ? '<button class="boton verde" id="tpedir">🥕 Pedir mi menú ahora</button>' : ''}</div>`, 'tuto');
  const al = (id, fn) => { const b = v.querySelector(id); if (b) b.onclick = fn; };
  al('#tsigue', () => verTutorial(i + 1)); al('#tatras', () => verTutorial(i - 1));
  al('#tfin', () => { v.close(); if (x.fin) irA('menu'); });
  al('#tpedir', () => { S.aPedir = true; v.close(); irA('despensa', 'despensa'); });
  v.querySelector('h2').focus({preventScroll: true});
  return v;
}
// Se recuerda por usuario y plan: si otra persona entra en este móvil, o cambia de plan, también le sale
const claveTutorial = () => plano(guardado.leer('usuario') || '') + '|' + S.d.tipo;
const tutorialVisto = () => (guardado.leer('tutorial') || []).includes(claveTutorial());
function apuntarTutorial() { if (S.d && !tutorialVisto()) guardado.poner('tutorial', [...(guardado.leer('tutorial') || []), claveTutorial()]); }
function abrirAyuda(tema, pregunta) {
  const fuera = !S.d, todo = (CONFIG.ayuda || []).filter(x => fuera ? /acceso|instal/i.test(x.tema) : !x.plan || x.plan === 'Todos' || x.plan === S.d.tipo).map(x => fuera ? x : {...x, r: x.r.replace(/Mi casa/g, miSitio())});
  const temas = [...new Map(todo.map(x => [x.tema, x.emoji])).entries()];
  const v = ventana('<h2>Ayuda</h2><div class="chat" aria-live="polite"></div>', 'bot'), chat = v.querySelector('.chat');
  const decir = (t, mio) => { const p = document.createElement('p'); p.className = mio ? 'mio' : 'suyo'; p.textContent = t; chat.append(p); };
  const opciones = l => {
    chat.querySelectorAll('.opc').forEach(x => x.remove());
    const d = document.createElement('div'); d.className = 'opc';
    l.forEach(([texto, fn, clase]) => { const x = document.createElement('button'); x.textContent = texto; if (clase) x.className = clase; x.onclick = () => fn(x); d.append(x); });
    chat.append(d);
    const caja = v.querySelector('.dentroV'); caja.scrollTo({top: caja.scrollHeight});
  };
  const inicio = () => {
    opciones([...(fuera ? [] : [['🎓 Ver el tutorial', () => verTutorial(), 'final']]), ...temas.map(([t, e]) => [`${e} ${t}`, () => { decir(t, true); preguntas(t); }]), ['✉️ No encuentro mi problema', () => { decir('No encuentro mi problema', true); avisar(); }, 'final']]);
  };
  const preguntas = t => {
    decir('¿Qué te pasa?');
    opciones([...todo.filter(x => x.tema === t).map(x => [x.p, () => responder(x)]), ['← Otros temas', () => { decir('¿Con qué te ayudo?'); inicio(); }, 'suave'], ['✉️ No encuentro mi problema', () => { decir('No encuentro mi problema', true); avisar(t); }, 'final']]);
  };
  const responder = x => {
    decir(x.p, true); decir(x.r);
    const l = [];
    if (!fuera && x.ir) l.push(['Llévame ahí →', () => { if (x.ir === 'ideas' && S.d.ideas) return verIdeas(); v.close(); if (x.ir === 'casa') return miCasa(); if (x.ir === 'cuestionario') return hayCuest() ? cuestionario(true) : irA('menu'); if (x.ir === 'suplementos') return haySup() ? irA('suplementos') : irA('menu'); const obs = x.ir === 'observaciones' && nutri(); if (obs || x.ir === 'avisos' || pestanas().some(p => p[0] === x.ir)) irA(obs ? 'despensa' : x.ir, obs ? 'observaciones' : x.ir === 'despensa' ? 'despensa' : undefined); }]);
    l.push(['✅ Resuelto, gracias', () => { v.close(); toast('¡Genial!', true); }], ['← Otra pregunta', () => { decir('¿Con qué te ayudo?'); inicio(); }, 'suave'], ['✉️ No me sirve', () => { decir('No me sirve', true); avisar(x.tema, x.p); }, 'final']);
    opciones(l);
  };
  const avisar = (t, p) => {
    if (!t && !fuera) {
      decir('¿Con qué tiene que ver?');
      return opciones([...temas.map(([n, e]) => [`${e} ${n}`, () => { decir(n, true); avisar(n); }]), ['Otra cosa', () => { decir('Otra cosa', true); avisar('Otra cosa'); }]]);
    }
    const u = fuera ? (document.querySelector('#entrar [name=usuario]') || {}).value || '' : '';
    if (fuera && !u.trim()) { decir('Para saber quién eres, cierra esta ventana, escribe tu usuario y vuelve a abrir la ayuda. El PIN no hace falta.'); return opciones([['Cerrar', () => v.close()]]); }
    t = t || 'Mi acceso';
    decir(`Recibiré un correo con tu ${fuera ? 'usuario' : 'nombre'} y el tema «${t}»${p ? `, y sabré que has mirado «${p}»` : ''}. Te contesto en cuanto pueda.`);
    opciones([['✉️ Enviar aviso', x => conBoton(x, async () => {
      await pedir(fuera ? {a: 'ayudaEntrada', usuario: u, tema: t, pregunta: p || ''} : {a: 'ayuda', tema: t, pregunta: p || ''});
      if (!v.open || !x.isConnected) return;
      decir(fuera ? 'Enviado. Si tu usuario es correcto, ya tengo tu aviso.' : 'Enviado. Ya tengo tu aviso.');
      opciones([['Cerrar', () => v.close()]]);
    }), 'final'], ['← Mejor no', () => { decir('¿Con qué te ayudo?'); inicio(); }, 'suave']]);
  };
  const directa = tema && todo.find(x => x.tema === tema && x.p === pregunta);
  if (tema) { decir('Dime qué necesitas cambiar y lo miro yo.'); return directa ? avisar(tema, pregunta) : avisar(tema); }
  decir(fuera ? 'Hola. ¿Qué te pasa al entrar?' : `Hola, ${pila(S.d.nombre)}. ¿Con qué te ayudo?`);
  inicio(); v.querySelector('.dentroV').scrollTop = 0; // al abrir, desde arriba: lo primero es el tutorial
}
