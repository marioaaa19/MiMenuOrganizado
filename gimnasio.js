// GIMNASIO: rutina de la semana, ejercicios con dibujo y registro de series. Usa las utilidades de script.js.

// ---------- Dibujos ----------
// Cada movimiento son dos posturas. Se dan hombro, cadera, manos y pies; codos y rodillas se calculan.
// s hombro, c cadera, m manos, p pies, cod/rod hacia dónde doblan, peso: disco o mancuerna en la mano, el hombro o la cadera
const FIGURAS = {
  'Sentadilla': {a: {s: [60, 26], c: [58, 54], m: [[67, 34]], p: [[60, 92]]}, b: {s: [62, 52], c: [45, 74], m: [[70, 60]], p: [[60, 92]]}, peso: 'disco', en: 's'},
  'Zancada': {a: {s: [54, 28], c: [54, 56], m: [[55, 57]], p: [[73, 92], [35, 90]]}, b: {s: [54, 45], c: [54, 73], m: [[55, 74]], p: [[73, 92], [31, 90]]}, peso: 'pesa'},
  'Subida al cajón': {a: {s: [57, 31], c: [53, 58], m: [[58, 60]], p: [[70, 74], [48, 92]]}, b: {s: [70, 8], c: [68, 36], m: [[70, 37]], p: [[70, 74], [64, 74]]}, peso: 'pesa', caja: [58, 78, 40, 18]},
  'Prensa': {a: {s: [24, 50], c: [40, 73], m: [[42, 70]], p: [[58, 52]]}, b: {s: [24, 50], c: [40, 73], m: [[42, 70]], p: [[69, 46]]}, linea: [[16, 46, 40, 80], [40, 80, 54, 80]], placa: 1, te: [3, -7]},
  'Extensión de rodilla': {a: {s: [36, 32], c: [40, 60], m: [[46, 60]], p: [[59, 80]]}, b: {s: [36, 32], c: [40, 60], m: [[46, 60]], p: [[80, 58]]}, linea: [[30, 28, 34, 66], [34, 66, 56, 66]], te: [3, -7]},
  'Curl femoral': {a: {s: [28, 60], c: [56, 60], m: [[30, 84]], p: [[95, 62]]}, b: {s: [28, 60], c: [56, 60], m: [[30, 84]], p: [[78, 40]]}, linea: [[18, 66, 76, 66], [30, 66, 30, 92], [64, 66, 64, 92]], rod: 1, te: [2, 7], cod: -1},
  'Bisagra': {a: {s: [60, 26], c: [58, 54], m: [[62, 56]], p: [[60, 92]]}, b: {s: [67, 46], c: [45, 63], m: [[65, 76]], p: [[60, 92]]}, peso: 'disco'},
  'Gemelos': {a: {s: [60, 26], c: [60, 54], m: [[61, 56]], p: [[60, 92]]}, b: {s: [60, 17], c: [60, 45], m: [[61, 47]], p: [[61, 84]]}, peso: 'pesa', punta: [69, 93]},
  'Puente de glúteo': {a: {s: [27, 60], c: [48, 79], m: [[52, 74]], p: [[76, 92]]}, b: {s: [27, 60], c: [55, 59], m: [[56, 54]], p: [[76, 92]]}, peso: 'disco', en: 'c', caja: [10, 65, 22, 27], cabeza: [-9, -4]},
  'Abducción': {frente: 1, a: {s: [60, 28], c: [60, 56], m: [[50, 55], [70, 55]], p: [[56, 92], [65, 92]]}, b: {s: [60, 28], c: [60, 56], m: [[50, 55], [70, 55]], p: [[56, 92], [91, 78]]}},
  'Press tumbado': {a: {s: [74, 64], c: [46, 64], m: [[74, 54]], p: [[30, 92]]}, b: {s: [74, 64], c: [46, 64], m: [[74, 35]], p: [[30, 92]]}, peso: 'disco', linea: [[38, 70, 90, 70], [46, 70, 46, 92], [82, 70, 82, 92]], rod: 1, te: [-8, 0], cod: -1},
  'Press inclinado': {a: {s: [64, 48], c: [46, 70], m: [[70, 38]], p: [[24, 92]]}, b: {s: [64, 48], c: [46, 70], m: [[66, 19]], p: [[24, 92]]}, peso: 'pesa', linea: [[42, 77, 76, 40], [58, 62, 58, 92]], rod: 1, te: [-8, 0], cod: -1},
  'Empuje de pie': {a: {s: [50, 28], c: [50, 56], m: [[62, 36]], p: [[50, 92]]}, b: {s: [50, 28], c: [50, 56], m: [[79, 33]], p: [[50, 92]]}, peso: 'pesa', cod: 1},
  'Aperturas': {frente: 1, a: {s: [60, 28], c: [60, 56], m: [[32, 27], [88, 27]], p: [[50, 92], [70, 92]]}, b: {s: [60, 28], c: [60, 56], m: [[55, 47], [65, 47]], p: [[50, 92], [70, 92]]}, cable: [[4, 0], [116, 0]], peso: 'pesa'},
  'Flexiones': {a: {s: [80, 63], c: [54, 73], m: [[82, 92]], p: [[17, 86]]}, b: {s: [80, 80], c: [53, 82], m: [[82, 92]], p: [[17, 86]]}, te: [2, 6]},
  'Fondos': {a: {s: [60, 24], c: [56, 52], m: [[63, 53]], p: [[44, 84]]}, b: {s: [66, 38], c: [54, 63], m: [[63, 53]], p: [[42, 85]]}, linea: [[40, 56, 86, 56], [82, 56, 82, 92]], te: [-5, 5]},
  'Dominada': {a: {s: [60, 28], c: [60, 56], m: [[64, -1]], p: [[50, 90]]}, b: {s: [60, 10], c: [57, 38], m: [[64, -1]], p: [[46, 72]]}, linea: [[30, -3, 90, -3]], te: [-5, 6]},
  'Jalón': {a: {s: [50, 38], c: [50, 66], m: [[62, 11]], p: [[74, 92]]}, b: {s: [48, 38], c: [50, 66], m: [[62, 36]], p: [[74, 92]]}, cable: [[62, -10]], linea: [[38, 72, 60, 72], [48, 72, 48, 92]], barra: 1},
  'Remo inclinado': {a: {s: [66, 42], c: [46, 61], m: [[68, 71]], p: [[58, 92]]}, b: {s: [66, 42], c: [46, 61], m: [[60, 58]], p: [[58, 92]]}, peso: 'disco'},
  'Remo sentado': {a: {s: [44, 42], c: [38, 70], m: [[73, 52]], p: [[76, 76]]}, b: {s: [36, 42], c: [38, 70], m: [[50, 57]], p: [[76, 76]]}, cable: [[114, 56]], linea: [[26, 76, 62, 76], [32, 76, 32, 92]], te: [3, -7], barra: 1},
  'Remo invertido': {a: {s: [76, 68], c: [50, 78], m: [[80, 39]], p: [[12, 90]]}, b: {s: [76, 48], c: [50, 62], m: [[80, 39]], p: [[12, 90]]}, linea: [[80, 37, 80, 37], [66, 37, 94, 37], [92, 37, 92, 92]], te: [0, -7]},
  'Face pull': {a: {s: [46, 28], c: [46, 56], m: [[75, 22]], p: [[46, 92]]}, b: {s: [45, 28], c: [46, 56], m: [[60, 19]], p: [[46, 92]]}, cable: [[116, 18]], barra: 1},
  'Press de hombro': {a: {s: [60, 28], c: [60, 56], m: [[68, 21]], p: [[60, 92]]}, b: {s: [60, 28], c: [60, 56], m: [[62, 0]], p: [[60, 92]]}, peso: 'disco', cod: 1},
  'Elevación lateral': {frente: 1, a: {s: [60, 28], c: [60, 56], m: [[48, 55], [72, 55]], p: [[50, 92], [70, 92]]}, b: {s: [60, 28], c: [60, 56], m: [[31, 27], [89, 27]], p: [[50, 92], [70, 92]]}, peso: 'pesa'},
  'Pájaros': {frente: 1, a: {s: [60, 44], c: [60, 58], m: [[54, 72], [66, 72]], p: [[50, 92], [70, 92]]}, b: {s: [60, 44], c: [60, 58], m: [[31, 38], [89, 38]], p: [[50, 92], [70, 92]]}, peso: 'pesa'},
  'Curl de bíceps': {a: {s: [58, 28], c: [58, 56], m: [[61, 57]], p: [[58, 92]]}, b: {s: [58, 28], c: [58, 56], m: [[69, 34]], p: [[58, 92]]}, peso: 'pesa'},
  'Extensión de tríceps': {a: {s: [54, 28], c: [52, 56], m: [[68, 38]], p: [[52, 92]]}, b: {s: [54, 28], c: [52, 56], m: [[62, 56]], p: [[52, 92]]}, cable: [[74, -10]], barra: 1},
  'Press francés': {a: {s: [66, 64], c: [38, 64], m: [[68, 35]], p: [[22, 92]]}, b: {s: [66, 64], c: [38, 64], m: [[83, 50]], p: [[22, 92]]}, peso: 'pesa', linea: [[30, 70, 86, 70], [38, 70, 38, 92], [78, 70, 78, 92]], rod: 1, te: [-8, 0], cod: -1},
  'Plancha': {a: {s: [80, 68], c: [53, 73], m: [[92, 90]], p: [[15, 87]]}, b: {s: [80, 66], c: [53, 71], m: [[92, 90]], p: [[15, 87]]}, te: [2, 5]},
  'Encogimientos': {a: {s: [32, 86], c: [60, 88], m: [[24, 78]], p: [[86, 92]]}, b: {s: [36, 72], c: [60, 88], m: [[29, 63]], p: [[86, 92]]}, cod: -1},
  'Elevación de piernas': {a: {s: [56, 27], c: [56, 55], m: [[58, -2]], p: [[56, 94]]}, b: {s: [56, 27], c: [54, 55], m: [[58, -2]], p: [[93, 47]]}, linea: [[30, -3, 90, -3]], te: [4, -5]},
  'Bird dog': {a: {s: [76, 62], c: [48, 62], m: [[77, 91], [77, 91]], p: [[30, 90], [30, 90]]}, b: {s: [76, 62], c: [48, 62], m: [[77, 91], [105, 56]], p: [[30, 90], [9, 58]]}, te: [-7, 1]},
  'Paseo': {a: {s: [60, 27], c: [60, 55], m: [[55, 56], [65, 56]], p: [[76, 90], [44, 88]]}, b: {s: [60, 25], c: [60, 53], m: [[62, 54], [58, 54]], p: [[59, 92], [54, 82]]}, peso: 'pesa'},
  'Escaladores': {a: {s: [80, 63], c: [54, 70], m: [[82, 92]], p: [[17, 86], [66, 84]]}, b: {s: [80, 63], c: [54, 70], m: [[82, 92]], p: [[60, 84], [17, 86]]}, te: [2, 6]},
  // CrossFit e Hyrox
  'Arrancada': {a: {s: [68, 48], c: [46, 66], m: [[68, 77]], p: [[60, 92]]}, b: {s: [60, 30], c: [58, 58], m: [[62, 1]], p: [[60, 92]]}, peso: 'disco'},
  'Cargada': {a: {s: [68, 48], c: [46, 66], m: [[68, 77]], p: [[60, 92]]}, b: {s: [60, 28], c: [58, 56], m: [[69, 32]], p: [[60, 92]]}, peso: 'disco'},
  'Dos tiempos': {a: {s: [60, 28], c: [58, 56], m: [[69, 32]], p: [[60, 92]]}, b: {s: [60, 28], c: [60, 56], m: [[62, 0]], p: [[78, 92], [38, 90]]}, peso: 'disco', cod: 1},
  'Sentadilla frontal': {a: {s: [60, 26], c: [58, 54], m: [[69, 31]], p: [[60, 92]]}, b: {s: [60, 50], c: [47, 75], m: [[69, 54]], p: [[60, 92]]}, peso: 'disco'},
  'Sentadilla overhead': {a: {s: [60, 27], c: [59, 55], m: [[62, -1]], p: [[60, 92]]}, b: {s: [62, 49], c: [47, 73], m: [[62, 20]], p: [[60, 92]]}, peso: 'disco', cod: 1},
  'Thruster': {a: {s: [60, 50], c: [47, 75], m: [[69, 54]], p: [[60, 92]]}, b: {s: [60, 28], c: [60, 56], m: [[62, 0]], p: [[60, 92]]}, peso: 'disco'},
  'Balón a la pared': {a: {s: [50, 50], c: [37, 75], m: [[61, 54]], p: [[50, 92]]}, b: {s: [50, 28], c: [50, 56], m: [[60, 1]], p: [[50, 92]]}, peso: 'disco', linea: [[88, -10, 88, 92]]},
  'Salto al cajón': {a: {s: [42, 48], c: [24, 68], m: [[26, 66]], p: [[36, 92]]}, b: {s: [82, 10], c: [80, 37], m: [[84, 38]], p: [[80, 74]]}, caja: [62, 78, 44, 16]},
  'Burpee': {a: {s: [82, 80], c: [55, 82], m: [[84, 92]], p: [[19, 86]]}, b: {s: [60, 20], c: [58, 48], m: [[64, -9]], p: [[58, 85]]}, te: [6, 4]},
  'Pino': {a: {s: [58, 62], c: [60, 34], m: [[58, 92]], p: [[64, -4]]}, b: {s: [58, 73], c: [60, 45], m: [[66, 92]], p: [[64, 7]]}, linea: [[72, -12, 72, 93]], te: [2, -7], cod: -1},
  'Pies a la barra': {a: {s: [54, 27], c: [54, 55], m: [[58, -2]], p: [[52, 93]]}, b: {s: [46, 28], c: [54, 54], m: [[58, -2]], p: [[64, 17]]}, linea: [[30, -3, 90, -3]], te: [4, -6]},
  'Muscle-up': {a: {s: [58, 60], c: [56, 86], m: [[62, 33]], p: [[26, 90]]}, b: {s: [64, 7], c: [57, 34], m: [[62, 34]], p: [[50, 70]]}, linea: [[34, 32, 92, 32]], te: [-5, 5]},
  'Cuerda': {a: {s: [54, 44], c: [50, 71], m: [[66, 18], [66, 30]], p: [[66, 88]]}, b: {s: [54, 22], c: [48, 47], m: [[66, -4], [66, 8]], p: [[66, 62]]}, linea: [[66, -14, 66, 93]], te: [4, 4]},
  'Pistol': {a: {s: [56, 27], c: [54, 55], m: [[80, 34]], p: [[56, 92], [66, 90]]}, b: {s: [58, 52], c: [42, 74], m: [[86, 50]], p: [[56, 92], [80, 78]]}},
  'Comba': {frente: 1, a: {s: [60, 28], c: [60, 56], m: [[42, 52], [78, 52]], p: [[55, 92], [65, 92]]}, b: {s: [60, 20], c: [60, 48], m: [[42, 44], [78, 44]], p: [[55, 85], [65, 85]]}, cable: [[52, 94], [68, 94]]},
  'Carrera': {a: {s: [63, 26], c: [58, 53], m: [[76, 42], [46, 44]], p: [[78, 84], [34, 74]]}, b: {s: [63, 24], c: [58, 51], m: [[48, 44], [76, 40]], p: [[36, 76], [76, 86]]}},
  'Remo en máquina': {a: {s: [54, 44], c: [52, 72], m: [[82, 52]], p: [[84, 76]]}, b: {s: [28, 48], c: [38, 73], m: [[46, 58]], p: [[76, 76]]}, cable: [[114, 54]], linea: [[22, 80, 112, 80], [26, 80, 26, 92], [108, 80, 108, 92]], te: [3, -7], barra: 1},
  'Esquí en máquina': {a: {s: [54, 27], c: [50, 55], m: [[72, 6]], p: [[50, 92]]}, b: {s: [62, 48], c: [42, 63], m: [[50, 72]], p: [[50, 92]]}, cable: [[92, -8]], linea: [[94, -10, 94, 92]], barra: 1},
  'Bici': {a: {s: [54, 26], c: [40, 51], m: [[80, 36]], p: [[60, 84], [54, 70]]}, b: {s: [54, 26], c: [40, 51], m: [[78, 40]], p: [[54, 70], [60, 84]]}, linea: [[40, 57, 48, 88], [30, 90, 96, 90], [84, 34, 90, 88], [32, 56, 48, 56]]},
  'Trineo': {a: {s: [62, 48], c: [38, 62], m: [[88, 50]], p: [[14, 90], [44, 92]]}, b: {s: [62, 48], c: [38, 62], m: [[88, 50]], p: [[42, 92], [16, 89]]}, caja: [84, 74, 32, 18], linea: [[90, 40, 90, 76]]},
  'Arrastre': {a: {s: [44, 38], c: [32, 63], m: [[72, 46]], p: [[46, 92], [30, 92]]}, b: {s: [34, 36], c: [30, 64], m: [[50, 54]], p: [[46, 92], [30, 92]]}, cable: [[96, 72]], caja: [92, 72, 24, 20], barra: 1}
};
// Codo o rodilla a partir de los dos extremos. lado: hacia dónde dobla
function doblar(a, b, l, lado) {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.max(0.1, Math.hypot(dx, dy)), h = Math.sqrt(Math.max(0, l * l - d * d / 4));
  return [(a[0] + b[0]) / 2 + lado * h * dy / d, (a[1] + b[1]) / 2 - lado * h * dx / d];
}
function figura(mov, mover) {
  const F = FIGURAS[mov];
  if (!F) return '<svg class="fig" viewBox="0 -14 120 110" aria-hidden="true"><text x="60" y="58" text-anchor="middle" font-size="44">💪</text></svg>';
  const mz = (a, b, t) => a.map((v, i) => Array.isArray(v) ? mz(v, b[i], t) : v + (b[i] - v) * t), pt = l => l.map(p => p.map(v => Math.round(v * 10) / 10).join(',')).join(' ');
  const pose = t => {
    const s = mz(F.a.s, F.b.s, t), c = mz(F.a.c, F.b.c, t), m = mz(F.a.m, F.b.m, t), p = mz(F.a.p, F.b.p, t), dx = s[0] - c[0], dy = s[1] - c[1], d = Math.hypot(dx, dy);
    const cab = F.cabeza ? [s[0] + F.cabeza[0], s[1] + F.cabeza[1]] : [s[0] + 12 * dx / d, s[1] + 12 * dy / d];
    return {cab, tronco: pt([s, c]),
      brazos: m.map((x, i) => pt([s, doblar(s, x, 15, F.frente ? (i ? 1 : -1) * -1 : -(F.cod || 1)), x])),
      piernas: p.map((x, i) => pt([c, doblar(c, x, 19.5, F.frente ? (i ? 1 : -1) * 0.2 : F.rod ? -F.rod : 1), x, F.punta || (F.frente ? [x[0] + (i ? 5 : -5), x[1] + 1] : [x[0] + (F.te || [8, 0])[0], x[1] + (F.te || [8, 0])[1]])])),
      peso: F.en === 's' ? [s] : F.en === 'c' ? [[c[0], c[1] - 7]] : m, pies: p, manos: m};
  };
  const N = 6, pasos = [...Array(N + 1).keys()].map(i => { const t = i / N; return pose(t * t * (3 - 2 * t)); }), ida = pasos.concat(pasos.slice(0, -1).reverse()), fin = mover ? pasos[0] : pasos[N];
  const anim = (at, f) => mover ? `<animate attributeName="${at}" values="${ida.map(f).join(';')}" dur="2.6s" repeatCount="indefinite"/>` : '';
  const linea = (f, clase) => `<polyline class="${clase}" points="${f(fin)}">${anim('points', f)}</polyline>`;
  const punto = (f, r, clase) => `<circle class="${clase}" cx="${f(fin)[0]}" cy="${f(fin)[1]}" r="${r}">${anim('cx', p => f(p)[0].toFixed(1))}${anim('cy', p => f(p)[1].toFixed(1))}</circle>`;
  const fantasma = mover ? '' : `<g class="sombra"><polyline points="${pasos[0].tronco}"/>${pasos[0].brazos.concat(pasos[0].piernas).map(x => `<polyline points="${x}"/>`).join('')}<circle cx="${pasos[0].cab[0]}" cy="${pasos[0].cab[1]}" r="7"/></g>`;
  const uno = F.a, n = uno.m.length, k = uno.p.length;
  return `<svg class="fig" viewBox="0 -14 120 110" aria-hidden="true"><line class="suelo" x1="4" x2="116" y1="94" y2="94"/>
  ${F.caja ? `<rect class="cosa" x="${F.caja[0]}" y="${F.caja[1]}" width="${F.caja[2]}" height="${F.caja[3]}" rx="3"/>` : ''}${(F.linea || []).map(l => `<line class="cosal" x1="${l[0]}" y1="${l[1]}" x2="${l[2]}" y2="${l[3]}"/>`).join('')}
  ${fantasma}${(F.cable || []).map((o, i) => linea(p => pt([o, p.manos[i]]), 'cable')).join('')}
  ${F.placa ? linea(p => pt([[p.pies[0][0] - 4, p.pies[0][1] - 14], [p.pies[0][0] + 12, p.pies[0][1] + 8]]), 'cosal') : ''}
  ${k > 1 ? linea(p => p.piernas[1], F.frente ? 'cuerpo' : 'cuerpo lejos') : ''}${n > 1 ? linea(p => p.brazos[1], F.frente ? 'cuerpo' : 'cuerpo lejos') : ''}
  ${linea(p => p.piernas[0], 'cuerpo')}${linea(p => p.tronco, 'cuerpo tronco')}${punto(p => p.cab, 7, 'cab')}
  ${F.peso === 'disco' ? punto(p => p.peso[0], 9, 'disco') + punto(p => p.peso[0], 2.5, 'eje') : ''}${linea(p => p.brazos[0], 'cuerpo brazo')}
  ${F.peso === 'pesa' ? fin.peso.map((_, i) => punto(p => p.peso[i], 5, 'disco')).join('') : ''}${F.barra ? punto(p => p.manos[0], 3.5, 'disco') : ''}</svg>`;
}
const quieto = () => matchMedia('(prefers-reduced-motion:reduce)').matches;

// ---------- Pantallas ----------
const SUBS = [['registro', 'Registro'], ['marcas', 'Marcas'], ['rutina', 'Rutina'], ['ejercicios', 'Ejercicios']];
const rutinaMia = () => (S.d.rutinas || []).find(r => r.n === S.persona);
const ejercicio = n => (S.d.ejercicios || []).find(e => e.nombre === n) || {nombre: n, como: '', evita: '', material: '', mov: ''};
const diaSemana = iso => (fechaDe(iso, 0).getUTCDay() + 6) % 7 + 1;
const duracion = s => { s = Number(s); return s >= 60 ? `${Math.floor(s / 60)}${s % 60 ? ':' + String(s % 60).padStart(2, '0') : ''} min` : `${s} s`; };
const porTiempo = r => /\d\s*(s|seg|min)\b/i.test(r || '');
const serieTxt = (t, tiempo) => { const l = t.split(', '); return l.length > 1 && new Set(l).size === 1 ? `${l.length} series de ${unaSerie(l[0], tiempo)}` : l.map(x => unaSerie(x, tiempo)).join(' · '); };
const unaSerie = (x, tiempo) => { const [k, r] = x.split('x'); return `${k ? num(k, 2) + ' kg × ' : ''}${r}${k ? '' : tiempo ? ' s' : ' reps'}`; };
const historialDe = n => (S.d.marcas || []).filter(m => m.n === S.persona && m.e === n).sort((a, b) => a.fecha < b.fecha ? -1 : 1);
const imagen = (e, mover) => e.foto ? `<img class="fig" src="${esc(e.foto)}" alt="" loading="lazy">` : figura(e.mov, mover && !quieto());

// Lo marcado se guarda en el móvil hasta terminar, aunque se cierre la app. Pasados dos días se descarta
function sesionAbierta() {
  if (S.ses === undefined) S.ses = guardado.leer('sesion');
  if (S.ses && (S.ses.fecha < sumaDias(hoyISO(), -2) || !(S.d.rutinas || []).some(r => r.n === S.ses.n && r.dias.some(d => d.dia === S.ses.dia)))) S.ses = null;
  return S.ses;
}
function guardarBorrador() { guardado.poner('sesion', S.ses); }

function pestanasEntreno() {
  const l = SUBS.filter(([k]) => k === 'registro' || (k === 'marcas' ? hayMarcas() : S.d.gimnasio));
  if (l.length < 2) return '';
  if (!l.some(x => x[0] === S.subE)) S.subE = rutinaMia() ? 'rutina' : 'registro';
  return `<div class="semanas tres">${l.map(([k, t]) => `<button data-se="${k}" aria-pressed="${S.subE === k}">${t}</button>`).join('')}</div>`;
}
function activarPestanasEntreno() { $$('[data-se]').forEach(b => b.onclick = () => { S.subE = b.dataset.se; S.ejer = S.marcaV = null; S.marcaF = false; verEntrenos(); scrollTo(0, 0); }); }

function verRutina() {
  const cab = pestanasEntreno() + selectorPersona(), g = S.d.gimnasio, fin = () => { activarPestanasEntreno(); activarPersonas(verEntrenos); };
  if (!g.activo) { $('#vista').innerHTML = cab + verOferta(); fin(); activarOferta(); return; }
  const r = rutinaMia();
  if (!r) { $('#vista').innerHTML = `${cab}<div class="vacio"><i>🏋️</i><h2>Tu rutina está en camino</h2><p>En cuanto la prepare, la verás aquí.</p></div>`; fin(); return; }
  const hoy = hoyISO(), ses = sesionAbierta(), hoyN = diaSemana(hoy), lunes = lunesDe(hoy);
  if (!S.diaE) S.diaE = ses && ses.n === S.persona ? ses.dia : hoyN;
  const hechas = S.d.seguimiento.entrenos.filter(x => x.n === S.persona && x.sesion && x.fecha >= lunes).map(x => x.sesion), dia = r.dias.find(d => d.dia === S.diaE);
  const contadas = {}, hecho = d => { const antes = contadas[d.sesion] = (contadas[d.sesion] || 0) + 1; return hechas.filter(x => x === d.sesion).length >= antes; };
  const listos = new Set(r.dias.filter(hecho).map(d => d.dia));
  $('#vista').innerHTML = `${cab}<h1 class="tit">${esc(r.nombre || 'Mi rutina')}</h1>
  <div class="plan">${DIAS.map((n, i) => { const d = r.dias.find(x => x.dia === i + 1); return `<button data-di="${i + 1}" class="${d ? 'toca' : ''}" aria-pressed="${S.diaE === i + 1}" aria-label="${n}: ${esc(d ? d.sesion : 'descanso')}${listos.has(i + 1) ? ', hecho' : ''}${i + 1 === hoyN ? ', hoy' : ''}"><b>${i + 1 === hoyN ? 'Hoy' : n.slice(0, 3)}</b><i>${listos.has(i + 1) ? '✅' : d ? '🏋️' : '😴'}</i></button>`; }).join('')}</div>
  <p class="cuenta">Esta semana: ${listos.size} de ${r.dias.length} entrenos</p>
  ${dia ? sesionHTML(dia, ses) : `<section class="semana descanso"><i>😴</i><h2>${S.diaE === hoyN ? 'Hoy descansas' : DIAS[S.diaE - 1] + ', descanso'}</h2><p>El músculo también se construye descansando.</p></section>`}
  ${desplegableMarca()}
  ${r.nota ? `<p class="nota"><b>Nota para ti</b>${esc(r.nota)}</p>` : ''}`;
  fin(); activarDesplegable('Gimnasio');
  $$('[data-di]').forEach(b => b.onclick = () => { S.diaE = Number(b.dataset.di); verEntrenos(); });
  if (dia) activarSesion(dia);
}
function sesionHTML(dia, ses) {
  const mia = ses && ses.n === S.persona && ses.dia === dia.dia, total = dia.ejercicios.reduce((a, x) => a + Number(x.s || 0), 0);
  return `<section class="sesion"><h2>${esc(dia.sesion)}</h2><p>${dia.ejercicios.length} ejercicios, ${total} series</p><div class="barra"><span id="avanceS"></span></div>
  ${dia.ejercicios.map((x, i) => {
    const e = ejercicio(x.e), h = historialDe(x.e), ult = h[h.length - 1], previas = ult ? ult.series.split(', ').map(y => y.split('x')) : [], tiempo = porTiempo(x.r), sug = (String(x.r).match(/\d+/) || [''])[0];
    const series = mia && ses.e[x.e] || [];
    return `<details class="ejer" data-e="${esc(x.e)}"><summary><b class="orden">${i + 1}</b>${imagen(e, false)}<span class="que"><strong>${esc(x.e)}</strong><small>${esc(x.s)} × ${esc(x.r)}</small></span><span class="listo" aria-hidden="true"></span></summary>
    <div class="receta"><div class="mueve" data-mov="${esc(e.mov)}"></div>${x.n ? `<p class="consejo">📌 ${esc(x.n)}</p>` : ''}${e.como ? `<p>${esc(e.como)}</p>` : ''}${e.evita ? `<p><b>Evita:</b> ${esc(e.evita)}</p>` : ''}
    <p class="ult">${ult ? `La última vez: ${serieTxt(ult.series, tiempo)}` : 'Primera vez: empieza con poco peso y apunta lo que hagas.'}</p>
    <div class="tabla"><span></span><span>Kilos</span><span>${tiempo ? 'Segundos' : 'Reps'}</span><span></span>${[...Array(Math.max(Number(x.s) || 1, series.length)).keys()].map(k => {
      const s = series[k] || {}, p = previas[k] || previas[previas.length - 1] || ['', ''];
      return `<b>${k + 1}</b><input data-s="${k}" data-c="k" inputmode="decimal" maxlength="6" aria-label="Serie ${k + 1}, kilos" value="${esc(s.k || '')}" placeholder="${esc(p[0] ? num(p[0], 2) : '–')}"><input data-s="${k}" data-c="r" inputmode="numeric" maxlength="4" aria-label="Serie ${k + 1}, ${tiempo ? 'segundos' : 'repeticiones'}" value="${esc(s.r || '')}" placeholder="${esc(p[1] || sug)}"><button data-ok="${k}" aria-pressed="${!!s.ok}" aria-label="Serie ${k + 1} hecha">✓</button>`;
    }).join('')}</div>${x.d ? `<button class="descansa" data-seg="${esc(x.d)}">⏱️ Descansar ${duracion(x.d)}</button>` : ''}
    <a href="${esc(e.video || 'https://www.youtube.com/results?search_query=' + encodeURIComponent('técnica ' + x.e))}" target="_blank" rel="noopener">▶️ ${e.video ? 'Ver el vídeo' : 'Buscar un vídeo'}</a></div></details>`;
  }).join('')}<button class="boton limon" id="termina">Terminar entreno</button></section><div id="finSesion"></div>`;
}
function activarSesion(dia) {
  const mia = () => { // crea la sesión con el primer dato
    if (!S.ses || S.ses.n !== S.persona || S.ses.dia !== dia.dia) S.ses = {n: S.persona, dia: dia.dia, fecha: hoyISO(), desde: ahora(), e: {}};
    return S.ses;
  };
  const datosDe = () => S.ses && S.ses.n === S.persona && S.ses.dia === dia.dia ? S.ses.e : {};
  const pinta = () => {
    const d = datosDe(); let ok = 0, total = 0;
    $$('.ejer').forEach((x, i) => { const s = Number(dia.ejercicios[i].s) || 1, h = (d[x.dataset.e] || []).filter(y => y && y.ok).length; ok += Math.min(h, s); total += s; x.querySelector('.listo').textContent = h >= s ? '✅' : h ? `${h}/${s}` : ''; });
    $('#avanceS').style.width = 100 * ok / total + '%';
  };
  $$('.ejer').forEach(x => {
    const n = x.dataset.e;
    x.ontoggle = () => { const m = x.querySelector('.mueve'); if (x.open && !m.innerHTML) m.innerHTML = imagen(ejercicio(n), true); if (!x.open) m.innerHTML = ''; };
    const celda = (k, c) => x.querySelector(`input[data-s="${k}"][data-c="${c}"]`), serie = k => { const e = mia().e, l = e[n] = e[n] || []; return l[k] = l[k] || {}; };
    x.querySelectorAll('.tabla input').forEach(i => i.oninput = () => { serie(i.dataset.s)[i.dataset.c] = i.value.replace(i.dataset.c === 'k' ? /[^\d.,]/g : /\D/g, ''); guardarBorrador(); });
    x.querySelectorAll('[data-ok]').forEach(b => b.onclick = () => {
      const k = Number(b.dataset.ok), s = serie(k);
      if (!s.ok) { // sin escribir nada, vale lo de la última vez
        const ck = celda(k, 'k'), cr = celda(k, 'r'), ante = k ? serie(k - 1) : {};
        if (!ck.value) ck.value = ante.k || (/\d/.test(ck.placeholder) ? ck.placeholder : '');
        if (!cr.value) cr.value = cr.placeholder;
        if (!Number(cr.value)) { cr.focus(); return toast('Escribe cuántas has hecho.'); }
        s.k = ck.value; s.r = cr.value;
      }
      s.ok = !s.ok; b.setAttribute('aria-pressed', s.ok); guardarBorrador(); pinta();
      const seg = x.querySelector('.descansa');
      if (s.ok && seg && k < Number(dia.ejercicios.find(y => y.e === n).s) - 1) descansar(Number(seg.dataset.seg));
    });
    const seg = x.querySelector('.descansa');
    if (seg) seg.onclick = () => descansar(Number(seg.dataset.seg));
  });
  $('#termina').onclick = () => terminarSesion(dia, datosDe());
  pinta();
}
function terminarSesion(dia, d) {
  const lista = dia.ejercicios.map(x => ({e: x.e, series: (d[x.e] || []).filter(s => s && s.ok).map(s => ({k: String(s.k || '').replace(',', '.'), r: s.r}))})).filter(x => x.series.length);
  if (!lista.length) return toast('Marca con ✓ las series que hayas hecho.');
  const act = (CONFIG.actividades || []).find(a => a.nombre === 'Fuerza') || {nombre: 'Fuerza', emoji: '🏋️', esp: []}, esp = act.esp || [], con = esp.filter(x => x.nombre), usa = con.length ? con : esp;
  const pasado = Math.round((ahora() - S.ses.desde) / 6e4), min = pasado >= 15 && pasado <= 180 ? pasado : '', hoy = hoyISO();
  $('#finSesion').innerHTML = `<form class="grupo" id="cierraS"><h2>¡Buen trabajo!</h2>
  <label>Día<select name="fecha">${[0, 1, 2].map(k => sumaDias(hoy, -k)).map(f => `<option value="${f}" ${f === S.ses.fecha ? 'selected' : ''}>${cabecDia(f)}</option>`).join('')}</select></label>
  ${usa.length > 1 ? `<p class="rotulo">¿Cómo ha sido?</p><div class="esps">${usa.map((x, i) => botonEsp(x, !i)).join('')}</div>` : ''}
  <div class="dos"><label>Minutos<input name="minutos" inputmode="numeric" maxlength="3" required value="${min}"></label><label>Esfuerzo (1 a 10)<input name="intensidad" inputmode="numeric" maxlength="2"></label></div><p class="calc" id="calcS"></p><button class="boton">Guardar entreno</button></form>`;
  const f = $('#cierraS'), cual = () => usa.find(x => x.nombre === $('#cierraS .esps [aria-pressed=true]')?.dataset.esp) || usa[0], calcula = () => $('#calcS').textContent = kcalTxt(cual()?.met, f.minutos.value);
  $$('#cierraS .esps button').forEach(b => b.onclick = () => { $$('#cierraS .esps button').forEach(y => y.setAttribute('aria-pressed', y === b)); calcula(); });
  f.minutos.oninput = calcula; calcula();
  f.scrollIntoView({block: 'start'});
  f.onsubmit = e => {
    e.preventDefault();
    const persona = S.persona;
    conBoton(f.querySelector('.boton'), async () => {
      recibir(await pedir({a: 'sesion', persona, fecha: f.fecha.value, d: {dia: dia.dia, sesion: dia.sesion, tipo: act.nombre, esp: cual()?.nombre || '', minutos: f.minutos.value, intensidad: f.intensidad.value, ejercicios: lista}}));
      S.ses = null; guardarBorrador(); pararDescanso(); toast('Entreno guardado. ¡Bien hecho!');
      if (S.vista === 'entrenos' && $('#cierraS')) { verEntrenos(); scrollTo(0, 0); }
    });
  };
}

// Descanso entre series, con aviso al acabar
let descT, descFin = 0;
function pararDescanso() { clearInterval(descT); document.querySelector('#descanso')?.remove(); }
function descansar(seg) {
  pararDescanso(); descFin = Date.now() + seg * 1000;
  const c = document.createElement('div'); c.id = 'descanso'; c.setAttribute('role', 'timer');
  c.innerHTML = '<span>Descanso</span><b></b><button aria-label="15 segundos más">+15</button><button>Saltar</button>';
  document.body.append(c);
  const [mas, salta] = c.querySelectorAll('button'), tic = () => {
    const q = Math.ceil((descFin - Date.now()) / 1000);
    if (q <= 0 || S.vista !== 'entrenos' || !S.d) { pararDescanso(); if (q <= 0) { try { navigator.vibrate?.([200, 100, 200]); } catch { /* sin vibración */ } toast('¡A por la siguiente serie!'); } return; }
    c.querySelector('b').textContent = `${Math.floor(q / 60)}:${String(q % 60).padStart(2, '0')}`;
  };
  mas.onclick = () => { descFin += 15000; tic(); }; salta.onclick = pararDescanso;
  tic(); descT = setInterval(tic, 250);
}

// ---------- Catálogo de ejercicios ----------
function verEjercicios() {
  const cab = pestanasEntreno(), g = S.d.gimnasio;
  if (!g.activo) { $('#vista').innerHTML = cab + verOferta(); activarPestanasEntreno(); activarOferta(); return; }
  if (S.ejer) return verEjercicio(S.ejer);
  const l = S.d.ejercicios || [], grupos = [...new Set(l.map(e => e.grupo))];
  if (!grupos.includes(S.grupoE)) S.grupoE = grupos[0];
  $('#vista').innerHTML = `${cab}<h1 class="tit">Ejercicios</h1><div class="chips">${grupos.map(x => `<button class="chip alergia" data-g="${esc(x)}" aria-pressed="${x === S.grupoE}">${esc(x)}</button>`).join('')}</div>
  <div class="cata">${l.filter(e => e.grupo === S.grupoE).map(e => `<button data-ej="${esc(e.nombre)}">${imagen(e, false)}<b>${esc(e.nombre)}</b><small>${esc(e.material)}</small></button>`).join('')}</div>`;
  activarPestanasEntreno();
  $$('[data-g]').forEach(b => b.onclick = () => { S.grupoE = b.dataset.g; verEjercicios(); });
  $$('[data-ej]').forEach(b => b.onclick = () => { S.ejer = b.dataset.ej; verEjercicios(); scrollTo(0, 0); });
}
function verEjercicio(n) {
  const e = ejercicio(n), h = historialDe(n), mejor = h.map(m => ({f: m.fecha, v: Math.max(...m.series.split(', ').map(x => Number(x.split('x')[0]) || 0))})).filter(x => x.v);
  const puntos = [...new Map(mejor.map(x => [x.f, x])).values()], tiempo = (rutinaMia()?.dias || []).some(d => d.ejercicios.some(x => x.e === n && porTiempo(x.r)));
  $('#vista').innerHTML = `<button class="volver">← Ejercicios</button><h1 class="tit">${esc(n)}</h1><div class="grande">${imagen(e, true)}</div>
  <section class="grupo"><p><b>${esc([e.grupo, e.material].filter(Boolean).join(' · '))}</b></p><p>${esc(e.como)}</p>${e.evita ? `<p><b>Evita:</b> ${esc(e.evita)}</p>` : ''}<p><a href="${esc(e.video || 'https://www.youtube.com/results?search_query=' + encodeURIComponent('técnica ' + n))}" target="_blank" rel="noopener">▶️ ${e.video ? 'Ver el vídeo' : 'Buscar un vídeo'}</a></p></section>
  ${puntos.length > 1 ? '<section class="grupo"><h2>Tu mejor peso</h2><div class="graf"></div></section>' : ''}
  ${h.length ? `<section class="grupo"><h2>Lo que has hecho</h2>${h.slice(-8).reverse().map(m => `<p><b>${fechaTxt(m.fecha)}</b> ${serieTxt(m.series, tiempo)}</p>`).join('')}</section>` : ''}`;
  $('.volver').onclick = () => { S.ejer = null; verEjercicios(); };
  if (puntos.length > 1) dibujarLinea($('.graf'), puntos, 'kg');
}

// ---------- Aviso de servicio extra ----------
function verOferta() {
  const g = S.d.gimnasio;
  return `<section class="semana oferta"><p>Servicio extra</p><h2>Tu rutina de gimnasio, hecha para ti</h2><div class="muestra">${['Sentadilla', 'Press tumbado', 'Jalón'].map(m => figura(m, !quieto())).join('')}</div>
  <ul><li>Tu semana organizada, con ejercicios, series y descansos</li><li>Dibujo y técnica de cada ejercicio</li><li>Tus kilos apuntados y tu progreso</li></ul>
  <p class="coste">💶 ${g.precio ? `Cuesta ${esc(g.precio)}, aparte de tu plan.` : 'Tiene un coste adicional, aparte de tu plan.'}</p>
  ${g.pedido ? '<p class="hecho">✅ Ya me ha llegado. Te escribiré para activarlo.</p>' : `<button class="boton limon" id="quiero">Me interesa</button><p class="peq">No se activa ni se cobra nada ahora. ${g.precio ? 'Te escribiré para confirmarlo.' : 'Te escribiré con el precio.'}</p>`}</section>`;
}
function activarOferta() { const b = $('#quiero'); if (b) b.onclick = () => conBoton(b, async () => { recibir(await pedir({a: 'gimnasio'})); if ($('.oferta')) verEntrenos(); }); }

// ---------- Elegir actividad, con su multiplicador ----------
const pesoMio = () => Number(yo().peso) || 0;
const kcalTxt = (met, min) => { const m = Number(min); return !met || !(m > 0) ? '' : pesoMio() ? `×${num(met)} · unas ${num(met * pesoMio() * m / 60, 0)} kcal` : `×${num(met)}`; };
const botonEsp = (x, si) => `<button type="button" data-esp="${esc(x.nombre)}" aria-pressed="${!!si}"><span>${esc(x.nombre || 'General')}</span><b>×${num(x.met)}</b></button>`;
function elegirActividad(caja, cambia) { // devuelve cómo leer lo elegido
  const acts = CONFIG.actividades || [], grupos = [...new Set(acts.map(a => a.grupo || 'Otros'))];
  const usadas = [...new Map([...S.d.seguimiento.entrenos].filter(x => x.n === S.persona && !x.sesion).sort((a, b) => a.fecha < b.fecha ? 1 : -1).map(x => [x.tipo + '|' + (x.esp || ''), x])).values()].filter(x => acts.some(a => a.nombre === x.tipo)).slice(0, 4);
  const E = {grupo: null, act: null, esp: null};
  const pon = (a, esp) => { E.act = a; E.grupo = a.grupo || 'Otros'; const l = a.esp || []; E.esp = l.find(x => x.nombre === esp) || (l.length === 1 ? l[0] : null); };
  const pinta = () => {
    caja.innerHTML = `${usadas.length ? `<p class="rotulo">Las tuyas</p><div class="chips">${usadas.map((x, i) => `<button type="button" class="chip alergia" data-u="${i}" aria-pressed="${E.act?.nombre === x.tipo && (E.esp?.nombre || '') === (x.esp || '')}">${esc((acts.find(a => a.nombre === x.tipo).emoji || '') + ' ' + x.tipo + (x.esp ? ', ' + x.esp : ''))}</button>`).join('')}</div>` : ''}
    ${grupos.length > 1 ? `<p class="rotulo">Tipo</p><div class="chips">${grupos.map(g => `<button type="button" class="chip alergia" data-gr="${esc(g)}" aria-pressed="${E.grupo === g}">${esc(g)}</button>`).join('')}</div>` : ''}
    ${E.grupo || grupos.length < 2 ? `<p class="rotulo">Actividad</p><div class="chips">${acts.filter(a => grupos.length < 2 || (a.grupo || 'Otros') === E.grupo).map(a => `<button type="button" class="chip alergia" data-ac="${esc(a.nombre)}" aria-pressed="${E.act === a}">${esc((a.emoji || '') + ' ' + a.nombre)}</button>`).join('')}</div>` : ''}
    ${E.act?.esp?.length ? `<p class="rotulo">¿Cómo ha sido?</p><div class="esps">${E.act.esp.map(x => botonEsp(x, E.esp === x)).join('')}</div>` : ''}`;
    const en = (s, fn) => caja.querySelectorAll(s).forEach(b => b.onclick = () => { fn(b); pinta(); cambia(); });
    en('[data-u]', b => { const x = usadas[b.dataset.u]; pon(acts.find(a => a.nombre === x.tipo), x.esp || ''); });
    en('[data-gr]', b => { E.grupo = b.dataset.gr; E.act = E.esp = null; });
    en('[data-ac]', b => pon(acts.find(a => a.nombre === b.dataset.ac), null));
    en('[data-esp]', b => { E.esp = E.act.esp.find(x => x.nombre === b.dataset.esp); });
  };
  pinta();
  return E;
}
