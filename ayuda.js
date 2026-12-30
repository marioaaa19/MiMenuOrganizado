// BOT DE AYUDA. Las preguntas y respuestas se editan en la pestaña Ayuda de la hoja, no aquí.
// El cliente solo pulsa. Si no encuentra su problema, la hoja manda un correo.
(() => {
  const b = document.createElement('button');
  b.id = 'bot'; b.setAttribute('aria-label', 'Ayuda'); b.innerHTML = '<i>💬</i><span>Ayuda</span>';
  b.onclick = () => abrirAyuda();
  document.body.append(b);
  addEventListener('scroll', () => b.classList.toggle('mini', scrollY > 40), {passive: true}); // al bajar se encoge para no tapar
})();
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
    opciones([...temas.map(([t, e]) => [`${e} ${t}`, () => { decir(t, true); preguntas(t); }]), ['✉️ No encuentro mi problema', () => { decir('No encuentro mi problema', true); avisar(); }, 'final']]);
  };
  const preguntas = t => {
    decir('¿Qué te pasa?');
    opciones([...todo.filter(x => x.tema === t).map(x => [x.p, () => responder(x)]), ['← Otros temas', () => { decir('¿Con qué te ayudo?'); inicio(); }, 'suave'], ['✉️ No encuentro mi problema', () => { decir('No encuentro mi problema', true); avisar(t); }, 'final']]);
  };
  const responder = x => {
    decir(x.p, true); decir(x.r);
    const l = [];
    if (!fuera && x.ir) l.push(['Llévame ahí →', () => { v.close(); if (x.ir === 'casa') return miCasa(); if (x.ir === 'suplementos') return haySup() ? irA('suplementos') : irA('menu'); const obs = x.ir === 'observaciones' && nutri(); if (obs || x.ir === 'avisos' || pestanas().some(p => p[0] === x.ir)) irA(obs ? 'despensa' : x.ir, obs ? 'observaciones' : x.ir === 'despensa' ? 'despensa' : undefined); }]);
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
  decir(fuera ? 'Hola. ¿Qué te pasa al entrar?' : `Hola, ${S.d.nombre.split(' ')[0]}. ¿Con qué te ayudo?`);
  inicio();
}
