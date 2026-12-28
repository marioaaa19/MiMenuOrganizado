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
  let n = 10;
  return p => {
    if (p.a === 'anadir') D[p.tipo].push({id: String(n++), texto: p.texto.trim(), cantidad: (p.cantidad || '').trim()});
    if (p.a === 'quitar') D[p.tipo] = D[p.tipo].filter(x => x.id !== p.id);
    if (p.a === 'casa') { D.casa = p.casa; D.nombre = p.casa.nombre; }
    return structuredClone({ok: true, ahora: Date.now(), t: 'demo', ...D});
  };
})();
