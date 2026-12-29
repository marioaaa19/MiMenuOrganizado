// CASA DE EJEMPLO para grabar vídeos y probar (abre la web con ?demo). Aquí no hay datos de nadie.
window.responderDemo = (() => {
  const M = (plato, emoji, minutos, ingredientes, receta) => ({plato, emoji, minutos: String(minutos), ingredientes, receta});
  const semana = [
    [M('Tostada con tomate y aceite', '🍅', 5, '3 rebanadas de pan, 1 tomate, aceite de oliva', 'Tuesta el pan. Ralla el tomate por encima y termina con aceite y sal.'),
     M('Lentejas con verduras', '🍲', 40, '250 g de lentejas, 2 zanahorias, 1 cebolla, 1 patata', 'Sofríe la cebolla y la zanahoria. Añade las lentejas y la patata, cubre de agua y cuece 35 minutos. Guarda una ración para el miércoles.'),
     M('Tortilla de patatas', '🥔', 30, '5 huevos, 3 patatas, media cebolla', 'Fríe la patata y la cebolla a fuego suave. Mezcla con el huevo y cuaja 3 minutos por cada lado.')],
    [M('Yogur con fruta', '🍓', 5, '3 yogures, 200 g de fresas', 'Trocea la fruta y mézclala con el yogur.'),
     M('Pollo al horno con patatas', '🍗', 60, '6 contramuslos, 4 patatas, 1 limón', 'Coloca todo en la bandeja con sal, limón y aceite. Hornea 50 minutos a 190 grados.'),
     M('Crema de calabacín', '🥣', 25, '3 calabacines, 1 patata, 2 quesitos', 'Cuece la verdura 18 minutos y tritura con los quesitos.')],
    [M('Avena con plátano', '🍌', 8, '120 g de avena, 500 ml de leche, 2 plátanos', 'Calienta la avena con la leche 5 minutos y añade el plátano.'),
     M('Ensalada de lentejas', '🥗', 10, 'lentejas del lunes, 1 tomate, 1 pimiento', 'Escurre las lentejas, pica la verdura y aliña con aceite y vinagre.'),
     M('Salmón a la plancha', '🐟', 15, '3 lomos de salmón, 1 brócoli', 'Haz el salmón 4 minutos por lado. Acompaña con el brócoli cocido.')],
    [M('Tostada con aguacate', '🥑', 5, '3 rebanadas de pan, 1 aguacate', 'Tuesta el pan y aplasta el aguacate por encima.'),
     M('Macarrones con tomate', '🍝', 20, '300 g de macarrones, 400 g de tomate triturado, queso rallado', 'Cuece la pasta. Calienta el tomate con aceite y orégano, mezcla y añade el queso.'),
     M('Revuelto de champiñones', '🍄', 15, '250 g de champiñones, 5 huevos', 'Saltea los champiñones, añade el huevo y remueve hasta que cuaje.')],
    [M('Yogur con fruta', '🫐', 5, '3 yogures, 1 puñado de arándanos', 'Mezcla la fruta con el yogur.'),
     M('Arroz con verduras', '🍚', 35, '300 g de arroz, 1 pimiento, 1 calabacín', 'Sofríe la verdura, añade el arroz y el doble de agua. Cuece 18 minutos.'),
     M('Fuera de casa', '🍽️', '', '', '')],
    [M('Tortitas de avena', '🥞', 15, '2 huevos, 1 plátano, 80 g de avena', 'Tritura todo y haz las tortitas en la sartén, 2 minutos por lado.'),
     M('Paella de pollo', '🥘', 50, '350 g de arroz, 400 g de pollo, 100 g de judías verdes', 'Dora el pollo, sofríe la verdura, añade el arroz y el caldo. Cuece 18 minutos y deja reposar.'),
     M('Pizza casera', '🍕', 25, '1 base de pizza, tomate, mozzarella', 'Cubre la base con tomate y queso. Hornea 12 minutos a 220 grados.')],
    [M('Huevos revueltos', '🍳', 8, '5 huevos, 3 rebanadas de pan', 'Bate los huevos y cuájalos a fuego suave. Sirve con pan.'),
     M('Merluza en salsa verde', '🐟', 25, '4 lomos de merluza, 2 ajos, perejil', 'Dora el ajo, añade la merluza y un poco de caldo. Cuece 8 minutos y espolvorea perejil.'),
     M('Sopa de fideos', '🍜', 15, '1 l de caldo, 100 g de fideos', 'Hierve el caldo, añade los fideos y cuece 5 minutos.')]
  ];
  const lista = {
    'Fruta y verdura': [['Tomates', '4', '🍅'], ['Zanahorias', '2', '🥕'], ['Patatas', '2 kg', '🥔'], ['Calabacines', '4', '🥒'], ['Plátanos', '3', '🍌'], ['Fresas', '200 g', '🍓'], ['Champiñones', '250 g', '🍄'], ['Brócoli', '1', '🥦'], ['Aguacate', '1', '🥑']],
    Carne: [['Contramuslos de pollo', '6', '🍗'], ['Pollo troceado', '400 g', '🍖']],
    Pescado: [['Lomos de salmón', '3', '🐟'], ['Lomos de merluza', '4', '🐟']],
    'Huevos y lácteos': [['Huevos', '18', '🥚'], ['Yogures', '6', '🥛'], ['Leche', '1 l', '🥛'], ['Mozzarella', '1', '🧀']],
    Panadería: [['Pan de barra', '2', '🥖'], ['Base de pizza', '1', '🍕']],
    Despensa: [['Lentejas', '250 g', '🫘'], ['Arroz', '1 kg', '🍚'], ['Macarrones', '300 g', '🍝'], ['Avena', '200 g', '🥣']]
  };
  const comidas = ['Desayuno', 'Almuerzo', 'Cena'];
  const hoy = new Date(new Intl.DateTimeFormat('en-CA', {timeZone: 'Europe/Madrid'}).format(new Date()) + 'T12:00:00Z');
  const dia = n => { const d = new Date(hoy); d.setUTCDate(d.getUTCDate() - (d.getUTCDay() + 6) % 7 + n); return d; };
  const iso = d => d.toISOString().slice(0, 10);
  // La cuenta atrás siempre sale abierta, para poder grabarla cualquier día
  let limite = dia(3).setUTCHours(19, 0, 0, 0);
  if (limite < Date.now() + 36e5) limite = Date.now() + 1.7 * 864e5;
  const platos = [...new Map(semana.flatMap(d => d.map((m, i) => [m.plato, {plato: m.plato, emoji: m.emoji, comida: comidas[i]}]))).values()].filter(p => p.plato !== 'Fuera de casa');
  const D = {
    nombre: 'Laura', cierre: {semana: iso(dia(7)), limite, abierto: true, reabre: dia(7).getTime()},
    config: {version: 'demo', nombre: 'Mi Menú Organizado', whatsapp: '', comidas, cierreTexto: 'el jueves a las 20:00', platos},
    semanas: [{
      lunes: iso(dia(0)), dias: semana.map(d => d.map((m, i) => ({comida: comidas[i], ...m}))),
      compra: Object.entries(lista).flatMap(([seccion, xs]) => xs.map(([producto, cantidad, emoji]) => ({id: producto, seccion, producto, cantidad, emoji, ok: ['Tomates', 'Zanahorias', 'Huevos'].includes(producto)})))
    }],
    despensa: [{id: '1', texto: 'Medio calabacín', cantidad: ''}, {id: '2', texto: 'Pechugas de pollo', cantidad: '2'}],
    observaciones: [{id: '3', texto: 'El viernes ceno fuera'}],
    casa: {nombre: 'Laura', whatsapp: '34600000000', supermercado: 'Mercadona', no_comen: 'Coliflor, hígado',
      personas: [{edad: '38', genero: 'Mujer', peso: '63', alergias: ''}, {edad: '40', genero: 'Hombre', peso: '81', alergias: ''}, {edad: '8', genero: 'Mujer', peso: '27', alergias: 'Frutos secos'}],
      platos: ['Tortilla de patatas', 'Lentejas con verduras', 'Macarrones con tomate', 'Pizza casera']}
  };
  const DO = D;
  let n = 10, actual = D;
  D.tipo = 'Organizacion'; D.historial = []; D.pedido = false; D.recordatorios = {menu: true, diario: false, peso: '', moviles: 0};
  Object.assign(D.config, {objetivos: ['Pérdida de grasa', 'Recomposición corporal', 'Mantenimiento', 'Ganancia muscular'],
    actividades: [['Fuerza', '🏋️'], ['Cardio ligero', '🚶'], ['Cardio moderado', '🏃'], ['Crossfit / funcional', '🔥'], ['Pádel', '🎾'], ['Yoga', '🧘']].map(([nombre, emoji]) => ({nombre, emoji})),
    metaEntreno: 150, avisos: {menu: 24, diario: 21}, curiosidades: [
      {texto: 'La energía que has gastado haría hervir {n} {litro|litros} de agua del grifo', medida: 'kcal', cada: 85},
      {texto: 'Con la energía que has gastado cargarías un móvil {n} {vez|veces}', medida: 'kcal', cada: 13},
      {texto: 'Has entrenado lo que duran {n} {partido|partidos} de fútbol', medida: 'min', cada: 90}]});
  const haceDias = k => { const d = new Date(hoy); d.setUTCDate(d.getUTCDate() - k); return iso(d); };
  // Entrenos inventados: los de esta semana y los de las cuatro anteriores
  const entrenosDe = lista => lista.map(([k, tipo, minutos, kcal], i) => ({id: 'e' + i, n: '1', fecha: haceDias(k), tipo, minutos: String(minutos), intensidad: '6', kcal: String(kcal)}));
  const semanaHoy = (new Date(hoy).getUTCDay() + 6) % 7;
  const pasados = [[3, 'Cardio ligero', 45, 160], [5, 'Fuerza', 50, 210], [9, 'Pádel', 90, 560], [12, 'Yoga', 40, 110], [17, 'Fuerza', 50, 210], [19, 'Cardio ligero', 35, 130], [24, 'Pádel', 90, 560]].map(([k, ...x]) => [k + semanaHoy, ...x]);
  D.seguimiento = {comidas: [], medidas: [], diario: [], personas: D.casa.personas.map((p, i) => ({n: String(i + 1), nombre: p.nombre || '', peso: Number(p.peso) || 65})), entrenos: entrenosDe([[0, 'Cardio moderado', 40, 290], ...(semanaHoy ? [[1, 'Yoga', 45, 120]] : []), ...pasados])};

  // Ejemplo del plan de Nutrición: persona, menús y registros inventados
  const cinco = ['Desayuno', 'Media mañana', 'Almuerzo', 'Merienda', 'Cena'];
  const R = (plato, emoji, minutos, cant, kcal, p, h, g, receta) => ({plato, emoji, minutos: String(minutos), ingredientes: '', receta: receta || '', raciones: [{n: '1', cant, kcal, p, h, g}]});
  const des = [R('Tostada con huevo y tomate', '🍳', 8, '60 g de pan integral, 2 huevos, 80 g de tomate, 5 g de aceite', 370, 21, 30, 18, 'Tuesta el pan y haz los huevos a la plancha con el aceite.'),
    R('Avena con yogur y plátano', '🍌', 5, '45 g de avena, 200 g de yogur natural, 100 g de plátano', 385, 17, 58, 9, 'Mezcla todo y déjalo reposar 5 minutos.')];
  const mm = [R('Kiwi y nueces', '🥝', 1, '150 g de kiwi, 15 g de nueces', 190, 4, 19, 10), R('Yogur griego con fresas', '🍓', 2, '150 g de yogur griego 0 %, 150 g de fresas', 140, 16, 17, 1)];
  const me = [R('Queso batido con manzana', '🍎', 2, '200 g de queso fresco batido, 150 g de manzana', 175, 17, 25, 1), R('Tostada de pavo', '🥪', 4, '40 g de pan integral, 60 g de pavo, 80 g de tomate', 175, 17, 21, 2)];
  const fuerte = [
    [R('Lentejas con verduras', '🍲', 40, '80 g de lentejas, 150 g de verduras, 10 g de aceite, 40 g de pan', 560, 29, 78, 14, 'Sofríe la verdura, añade las lentejas y cuece 35 minutos.'), R('Merluza con patata y judías', '🐟', 25, '220 g de merluza, 200 g de patata, 200 g de judías verdes, 15 g de aceite', 560, 44, 47, 21)],
    [R('Pollo con arroz y pimientos', '🍗', 30, '160 g de pechuga, 80 g de arroz, 150 g de pimiento, 12 g de aceite', 630, 46, 72, 16, 'Dora el pollo, saltea el pimiento y sirve con el arroz cocido.'), R('Tortilla con ensalada', '🥗', 15, '2 huevos, 1 clara, 200 g de ensalada, 60 g de pan, 12 g de aceite', 540, 27, 42, 28)],
    [R('Pasta integral con atún', '🍝', 20, '85 g de pasta, 120 g de atún al natural, 150 g de tomate, 12 g de aceite', 590, 42, 69, 15), R('Pavo a la plancha con calabacín', '🥒', 15, '180 g de pavo, 250 g de calabacín, 50 g de pan, 15 g de aceite', 560, 50, 35, 23)],
    [R('Garbanzos con espinacas', '🥬', 20, '200 g de garbanzos cocidos, 200 g de espinacas, 1 huevo, 12 g de aceite', 570, 30, 55, 24), R('Salmón con brócoli', '🐟', 15, '150 g de salmón, 250 g de brócoli, 150 g de patata', 560, 41, 38, 27)]
  ];
  const dias = [0, 1, 2, 3, 4, 5, 6].map(i => { const [al, ce] = fuerte[i % 4]; const cena = i === 5 ? {plato: 'Libre', emoji: '🎉', minutos: '', ingredientes: '', receta: '', raciones: []} : ce; return [des[i % 2], mm[i % 2], al, me[i % 2], cena].map((m, k) => ({comida: cinco[k], ...structuredClone(m)})); });
  const suma = d => { const t = {n: '1', kcal: 0, p: 0, h: 0, g: 0}; d.forEach(c => c.raciones.forEach(r => ['kcal', 'p', 'h', 'g'].forEach(k => t[k] += r[k]))); return [t]; };
  const hace = k => { const d = new Date(hoy); d.setUTCDate(d.getUTCDate() - k); return iso(d); };
  const N = Object.assign({}, D, {
    nombre: 'Clara', tipo: 'Nutricion', recordatorios: {menu: true, diario: true, peso: 'Semanal', moviles: 0}, historial: [iso(dia(-7)), iso(dia(-14))],
    semanas: [{lunes: iso(dia(0)), nota: 'Vas muy bien con el agua. Esta semana, intenta no saltarte la merienda.', dias, totales: dias.map(suma), compra: D.semanas[0].compra.map(x => ({...x, id: 'n' + x.id}))}],
    despensa: [{id: '4', texto: 'Espinacas', cantidad: '200 g'}], observaciones: [{id: '5', texto: 'El sábado ceno fuera'}],
    casa: {nombre: 'Clara', whatsapp: '34600000001', email: '', supermercado: 'Mercadona', no_comen: 'Hígado', platos: ['Lentejas con verduras'], personas: [{nombre: 'Clara', edad: '34', genero: 'Mujer', peso: '67', altura: '167', actividad: 'Actividad moderada', objetivo: 'Pérdida de grasa', alergias: '', suplementos: '', ciclo: '', salud: ''}]},
    seguimiento: {
      comidas: cinco, personas: [{n: '1', nombre: 'Clara', ciclo: false, objetivo: 'Pérdida de grasa', peso: 64.2, tmb: 1355, geaf: 745, eta: 210, get: 2310, kcal: 1960, p: 128, h: 215, g: 65}],
      medidas: [67, 66.4, 66.5, 65.8, 65.3, 65.4, 64.9, 64.2].map((v, i) => ({n: '1', fecha: hace((7 - i) * 7 + 1), peso: String(v), grasa: String([29, 28.8, 28.7, 28.3, 28, 27.9, 27.6, 27.2][i]), musculo: ''})),
      diario: [1, 2, 3, 4, 5].map(k => ({n: '1', fecha: hace(k), hechas: k === 3 ? cinco.filter(c => c !== 'Merienda') : cinco, saltadas: k === 3 ? ['Merienda'] : [], fuera: '', agua: String([2, 2.25, 1.75, 2, 2.5][k - 1]), sueno: String([7.5, 7, 6.5, 8, 7][k - 1]), calidad: '7', energia: String([8, 7, 6, 8, 7][k - 1]), pasos: '8200', molestias: '', ciclo: ''})),
      entrenos: entrenosDe([[0, 'Fuerza', 50, 214], ...(semanaHoy ? [[1, 'Cardio ligero', 40, 193]] : []), ...pasados])
    }
  });
  if (/nutricion/.test(new URLSearchParams(location.search).get('demo') || '')) actual = N;
  return p => {
    const D = p.a === 'cambiar' ? (actual = actual.tipo === 'Nutricion' ? DO : N) : actual, seg = D.seguimiento, hoyT = p.fecha || iso(hoy), mio = x => x.n === p.persona && x.fecha === hoyT;
    if (p.a === 'pedir') D.pedido = true;
    if (p.a === 'semana') return structuredClone({ok: true, semana: {...D.semanas[0], lunes: p.lunes, nota: ''}});
    if (p.a === 'diario') { seg.diario = seg.diario.filter(x => !mio(x)); seg.diario.push({...p.d, n: p.persona, fecha: hoyT}); }
    if (p.a === 'medida') { seg.medidas = seg.medidas.filter(x => !mio(x)); seg.medidas.push({n: p.persona, fecha: hoyT, peso: p.d.peso.replace(',', '.'), grasa: p.d.grasa.replace(',', '.'), musculo: p.d.musculo.replace(',', '.')}); }
    if (p.a === 'entreno') seg.entrenos.push({id: 'e' + n++, n: p.persona, fecha: hoyT, ...p.d, kcal: String(Math.round(5 * 64 * p.d.minutos / 60))});
    if (p.a === 'quitarEntreno') seg.entrenos = seg.entrenos.filter(x => x.id !== p.id);
    if (p.a === 'gusto') { const l = D.casa.no_comen.split(',').map(x => x.trim()).filter(x => x && x !== p.texto); if (!p.quitar) l.push(p.texto.trim()); D.casa.no_comen = l.join(', '); }
    if (p.a === 'avisos') D.recordatorios = {...D.recordatorios, ...p.d};
    if (p.a === 'anadir') D[p.tipo].push({id: String(n++), texto: p.texto.trim(), cantidad: (p.cantidad || '').trim()});
    if (p.a === 'quitar') D[p.tipo] = D[p.tipo].filter(x => x.id !== p.id);
    if (p.a === 'casa') { D.casa = p.casa; D.nombre = p.casa.nombre; }
    return structuredClone({ok: true, ahora: Date.now(), t: 'demo', ...D});
  };
})();
