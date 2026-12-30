// ---------- Quién come: cantidades de cada comida según los datos de cada persona (plan de Organización) ----------
// El menú trae cantidades para toda la casa. Cada alimento se reparte así:
//   parte de una persona = proteína del alimento × lo que necesita ella de proteína + el resto × lo que necesita de energía
//   (fruta y verdura: por los gramos al día recomendados para su edad)
// Cantidad nueva = cantidad de la casa × lo que suman los que comen / lo que suma la casa. Por eso cada alimento cambia en distinta medida.
const RAC = (() => {
  const n = v => Number(String(v ?? '').replace(',', '.')) || 0;
  const PESO = [9, 10, 12, 14, 16, 18, 20.5, 23, 25.5, 28.5, 32, 36, 41, 46, 51, 56, 60, 62]; // peso medio aproximado por edad, solo si falta el suyo
  function necesita(p) {
    const vacia = String(p.edad ?? '').trim() === '', edad = vacia ? 35 : n(p.edad), h = p.genero === 'Hombre', m = p.genero === 'Mujer';
    if (edad < 1) return {e: 0, p: 0, v: 0, bebe: true};
    const falta = !n(p.peso);
    if (edad < 18) {
      const peso = n(p.peso) || PESO[Math.floor(edad)];
      // Schofield (FAO/OMS): gasto en reposo por edad y peso. Sin género, la media de los dos
      const chico = edad < 3 ? 60.9 * peso - 54 : edad < 10 ? 22.7 * peso + 495 : 17.5 * peso + 651, chica = edad < 3 ? 61 * peso - 51 : edad < 10 ? 22.5 * peso + 499 : 12.2 * peso + 746;
      return {e: (h ? chico : m ? chica : (chico + chica) / 2) * (edad < 4 ? 1.4 : edad < 10 ? 1.6 : 1.7), p: peso * (edad < 4 ? 1 : 0.9), v: edad < 2 ? 200 : edad < 6 ? 250 : edad < 10 ? 350 : 400, falta};
    }
    const peso = n(p.peso) || (h ? 74 : m ? 62 : 68), altura = n(p.altura) || (h ? 175 : m ? 162 : 168);
    // La misma cuenta que en Nutrición: Mifflin × actividad + 10 % de la digestión. Sin actividad apuntada, ligera
    const f = {'Sedentario': 1.2, 'Actividad ligera': 1.375, 'Actividad moderada': 1.55, 'Actividad intensa': 1.725, 'Actividad muy intensa': 1.9}[p.actividad] || 1.375;
    return {e: Math.max(900, 10 * peso + 6.25 * altura - 5 * edad + (h ? 5 : m ? -161 : -78)) * f * 1.1, p: peso * (edad >= 65 ? 1 : 0.83), v: 400, falta};
  }
  const verde = al => al.grupos.some(g => /^(verdura|ensalada|fruta)/.test(plano(g)));
  const suma = (l, k) => l.reduce((a, x) => a + x[k], 0);
  // Lo que le toca a cada uno de un alimento, sobre el total de la casa (la casa entera suma 1)
  function partes(al, casa, comen) {
    const de = k => { const t = suma(casa, k); return x => t ? x[k] / t : 1 / casa.length; };
    if (al && verde(al)) return comen.map(de('v'));
    const kcal = al ? 4 * al.p + 4 * al.h + 9 * al.g : 0, fp = kcal ? 4 * al.p / kcal : 0, pe = de('e'), pp = de('p');
    return comen.map(x => fp * pp(x) + (1 - fp) * pe(x));
  }

  // ---- Escribir la cantidad nueva sin cambiar el resto del texto ----
  const PREP = /^((de|del|en|al|a|con|para|sin|y|o)$|\()/i, coma = v => String(v).replace('.', ',');
  const gramos = g => g < 20 ? Math.max(1, Math.round(g)) : g < 1000 ? Math.round(g / 5) * 5 : Math.round(g / 50) * 50;
  const peso = (g, u) => { const x = gramos(g); return x >= 1000 ? coma(x / 1000) + (u === 'g' ? ' kg' : ' l') : x + ' ' + u; };
  const aSing = w => /[^s]iones$|ones$/i.test(w) ? w.replace(/ones$/i, 'ón') : /ines$/i.test(w) ? w.replace(/ines$/i, 'ín') : /ces$/i.test(w) ? w.replace(/ces$/i, 'z') : /[aeiouáéíóú][rldn]es$/i.test(w) ? w.slice(0, -2) : /[aeiouáéíóú]s$/i.test(w) ? w.slice(0, -1) : w;
  const aPlur = w => /[aeiouáéíóú]$/i.test(w) ? w + 's' : /z$/i.test(w) ? w.slice(0, -1) + 'ces' : /[áéíóú]n$/i.test(w) ? w.normalize('NFD').replace(/\u0301/g, '').normalize('NFC') + 'es' : /s$/i.test(w) ? w : w + 'es';
  const nombre = (t, fn) => { const w = t.split(' '); for (let i = 0; i < w.length && !PREP.test(w[i]); i++) w[i] = fn(w[i]); return w.join(' '); }; // «zanahorias grandes de…»: cambia hasta la preposición
  const mujer = t => /(a|as|dad|ción|flor)$/i.test(t.split(' ')[0]);
  function piezas(c, resto, enteros) { // 2,5 y «cebollas» → «2 cebollas y media»
    c = enteros || c >= 3 ? Math.max(1, Math.round(c)) : Math.max(0.5, Math.round(c * 2) / 2);
    const uno = nombre(resto, aSing), media = mujer(uno) ? 'media' : 'medio', e = Math.floor(c);
    if (c < 1) return media + ' ' + uno;
    const w = (e === 1 ? uno : nombre(uno, aPlur)), i = w.split(' ').findIndex(x => PREP.test(x)), l = w.split(' ');
    if (e !== c) l.splice(i < 0 ? l.length : i, 0, 'y ' + media);
    return e + ' ' + l.join(' ');
  }
  const VALE = {un: 1, una: 1, uno: 1, medio: 0.5, media: 0.5, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, '½': 0.5, '1/2': 0.5, '¼': 0.25, '1/4': 0.25};
  function escribir(texto, r, enteros) {
    if (Math.abs(r - 1) < 0.001) return texto;
    // Lo de dentro de los paréntesis: «(70g)», «(3 uds. aprox.)»
    const t = texto.replace(/\(([^)]*)\)/g, (x, d) => '(' + d.replace(/(\d+(?:[.,]\d+)?)\s*(kg|g|gr|ml|l|uds?\.?)(?![a-záéíóúñ])/gi, (y, v, u) => /^ud/i.test(u) ? (k => coma(k) + (k <= 1 ? ' ud.' : ' uds.'))(Math.max(0.5, Math.round(n(v) * r * 2) / 2)) : peso(n(v) * r * (/^(kg|l)$/i.test(u) ? 1000 : 1), /l$/i.test(u) ? 'ml' : 'g')) + ')');
    let m = /^(\d+(?:[.,]\d+)?|medio|media)\s*(kg|kilos?|g|gr|gramos?|ml|l|litros?)\b\.?\s*(.*)$/i.exec(t);
    if (m) return peso((VALE[m[1].toLowerCase()] || n(m[1])) * r * (/^(k|l)/i.test(m[2]) ? 1000 : 1), /^(ml|l)/i.test(m[2]) ? 'ml' : 'g') + (m[3] ? ' ' + m[3] : '');
    if (/^\d+\s*([-–]|a\s)\s*\d/.test(t)) return t.replace(/^(\d+)(\s*(?:[-–]|a)\s*)(\d+)/, (x, a, s, b) => { const i = Math.max(1, Math.round(a * r)), j = Math.max(1, Math.round(b * r)); return i === j ? i : i + s + j; }).replace(/^1 (.+)$/, (x, y) => '1 ' + nombre(y, aSing));
    m = /^(\d+(?:[.,]\d+)?|½|¼|1\/2|1\/4|un|una|uno|medio|media|dos|tres|cuatro|cinco|seis)\s+(.+)$/i.exec(t);
    return m ? piezas((VALE[m[1].toLowerCase()] || n(m[1])) * r, m[2], enteros) : t;
  }
  return {necesita, partes, escribir, gramos};
})();

// ---- Quién come en cada comida: se recuerda en este móvil ----
const claveQuien = m => { const s = semanaVista(); return [s.lunes, S.dia, m.comida, S.d.casa.personas.length].join('|'); };
const sePuede = m => !nutri() && !S.hist && !m.revision && !!m.ingredientes && !/^(libre|fuera de casa)/i.test(m.plato);
function quienDe(m) {
  S.quien = S.quien || guardado.leer('quien') || {};
  return S.quien[claveQuien(m)] || {fuera: [], adultos: 0, ninos: 0};
}
function ponQuien(m, q) {
  const primera = S.d.semanas.map(s => s.lunes).sort()[0];
  Object.keys(S.quien).forEach(k => { if (k.split('|')[0] < primera) delete S.quien[k]; }); // las semanas pasadas se olvidan
  if (q.fuera.length || q.adultos || q.ninos) S.quien[claveQuien(m)] = q; else delete S.quien[claveQuien(m)];
  guardado.poner('quien', S.quien);
}
function mesaDe(m) {
  const q = quienDe(m), casa = S.d.casa.personas.map((p, i) => ({...RAC.necesita(p), id: String(i), nom: p.nombre || (S.d.casa.personas.length > 1 ? 'Persona ' + (i + 1) : S.d.nombre.split(' ')[0]), edad: p.edad}));
  const inv = (k, p, nom) => Array.from({length: k}, (_, i) => ({...RAC.necesita(p), nom: nom + (k > 1 ? ' ' + (i + 1) : ''), falta: false}));
  const comen = casa.filter(x => !q.fuera.includes(x.id)).concat(inv(q.adultos, {edad: 35}, 'Invitado'), inv(q.ninos, {edad: 7}, 'Peque'));
  return {q, casa, comen, cambiada: q.fuera.length + q.adultos + q.ninos > 0};
}
// Reescribe los ingredientes de una comida para los que comen. Sin cambios, el texto se queda como estaba
function paraLaMesa(m, y) {
  if (!sePuede(m)) return y.texto;
  const t = mesaDe(m);
  if (!t.cambiada) return y.texto;
  const r = RAC.partes(y.al, t.casa, t.comen).reduce((a, x) => a + x, 0), nuevo = RAC.escribir(y.texto, r, y.al && y.al.enteros);
  // «1 pimiento» se redondea a medios: los gramos dan la cantidad exacta
  return y.porUd && y.g && !y.al.enteros && nuevo !== y.texto && !/\d\s*g\)/.test(nuevo) ? nuevo + ` (${RAC.gramos(y.g * r)} g)` : nuevo;
}
const textoMesa = (m, texto) => { const c = vetosCasa(); return !c || !sePuede(m) || !mesaDe(m).cambiada ? texto : SUST.partir(c, texto).map(y => paraLaMesa(m, y)).join(', '); };
const marcaMesa = m => { if (!sePuede(m)) return ''; const t = mesaDe(m); return t.cambiada ? ` · 👥 para ${t.comen.length}` : ''; };
function panelMesa(m) {
  if (!vetosCasa() || !sePuede(m)) return '';
  const t = mesaDe(m), {q} = t;
  const mas = (k, txt, uno) => `<span class="invita"><button type="button" data-inv="${k}" data-v="-1" aria-label="Quitar un ${uno}" ${q[k] ? '' : 'disabled'}>−</button><span>${txt}${q[k] ? ` <b>${q[k]}</b>` : ''}</span><button type="button" data-inv="${k}" data-v="1" aria-label="Añadir un ${uno}" ${q[k] < 9 ? '' : 'disabled'}>+</button></span>`;
  return `<section class="mesa"><h3>👥 ¿Quién come?</h3><div class="chips">${t.casa.map(x => `<button type="button" class="chip" data-come="${x.id}" aria-pressed="${!q.fuera.includes(x.id)}">${esc(x.nom)}${/^Persona \d/.test(x.nom) && x.edad ? ` <small>${esc(x.edad)} ${Number(x.edad) === 1 ? 'año' : 'años'}</small>` : ''}</button>`).join('')}</div>
  <p class="rotulo">Invitados</p><div class="invitados">${mas('adultos', '🧑 Adulto', 'invitado adulto')}${mas('ninos', '🧒 Peque', 'invitado pequeño')}</div>
  ${t.cambiada ? `<p class="aviso2">Cantidades para ${t.comen.length === 1 ? '1 persona' : t.comen.length + ' personas'}. La compra no cambia.${q.adultos + q.ninos ? ' Si hay invitados, pregunta por sus alergias.' : ''} <button type="button" data-todos>Volver a ${t.casa.length > 1 ? 'todos' : 'solo yo'}</button></p>` : ''}</section>`;
}
function repartoMesa(m) { // debajo de los ingredientes
  const c = vetosCasa();
  if (!c || !sePuede(m)) return '';
  const t = mesaDe(m), sin = t.comen.filter(x => x.falta && !x.bebe).map(x => x.nom), bebes = t.comen.filter(x => x.bebe).map(x => x.nom);
  const filas = t.comen.length > 1 ? SUST.partir(c, m.ingredientes).filter(y => y.al && !y.al.basico && y.g).map(y => ({n: y.al.n, g: RAC.partes(y.al, t.casa, t.comen).map(p => p * y.g)})) : [];
  return filas.length ? `<details class="reparto"${S.reparto ? ' open' : ''}><summary>Cuánto le toca a cada uno</summary>${t.comen.map((x, i) => x.bebe ? '' : `<p><b>${esc(x.nom)}</b>${filas.map(f => `${esc(f.n)} ${num(RAC.gramos(f.g[i]), 0)} g`).join(' · ')}</p>`).join('')}<small>Sale de la edad, el peso, la altura y el género de cada persona.${sin.length ? ` Falta el peso de ${esc(sin.join(', '))}: uso uno medio.` : ''}${bebes.length ? ` ${esc(bebes.join(', '))}: menos de 1 año, sin ración.` : ''}</small></details>` : '';
}
function activarMesa(dia) {
  $$('#grande .mesa').forEach(caja => {
    const m = dia[caja.closest('[data-m]').dataset.m];
    const cambia = (fn, foco) => {
      const q = structuredClone(quienDe(m)); fn(q);
      const en = S.d.casa.personas.filter((p, i) => !q.fuera.includes(String(i)) && !RAC.necesita(p).bebe).length;
      if (!en && !q.adultos && !q.ninos) return toast('Tiene que comer alguien.');
      ponQuien(m, q); S.abierta = m.comida;
      const y = scrollY; verDia(false); scrollTo(0, y);
      $(`#grande > details[open] ${foco}`)?.focus({preventScroll: true});
    };
    caja.querySelectorAll('[data-come]').forEach(b => b.onclick = () => cambia(q => { const i = b.dataset.come; q.fuera = q.fuera.includes(i) ? q.fuera.filter(x => x !== i) : [...q.fuera, i]; }, `[data-come="${b.dataset.come}"]`));
    caja.querySelectorAll('[data-inv]').forEach(b => b.onclick = () => cambia(q => { q[b.dataset.inv] = Math.max(0, Math.min(9, q[b.dataset.inv] + Number(b.dataset.v))); }, `[data-inv="${b.dataset.inv}"][data-v="${b.dataset.v}"]`));
    const t = caja.querySelector('[data-todos]');
    if (t) t.onclick = () => cambia(q => { q.fuera = []; q.adultos = q.ninos = 0; }, '[data-come]');
  });
  $$('#grande .reparto').forEach(r => r.ontoggle = () => { S.reparto = r.open; });
}
