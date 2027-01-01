// MOTOR DE SUSTITUCIONES. Es el mismo en Code.gs y en sustituir.js: si cambias uno, cambia el otro.
// Lee «80 g de arroz», busca el alimento en la pestaña Alimentos y calcula cuánto hace falta del nuevo para dar las mismas calorías.
const SUST = (function () {
  const pl = v => String(v === null || v === undefined ? '' : v).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim();
  const nu = v => Number(String(v).replace(',', '.')) || 0;
  const raiz = w => w.length > 3 ? w.replace(/s$/, '').replace(/e$/, '') : w; // tomates y tomate, yogures y yogur
  const VACIAS = ['de', 'del', 'la', 'el', 'los', 'las', 'a', 'al', 'en', 'con', 'y', 'o'];
  const palabras = v => pl(v).replace(/%/g, ' ').replace(/[^a-z0-9ñ ]/g, ' ').split(' ').filter(w => w && !VACIAS.includes(w)).map(raiz);
  // Palabras que no cambian el alimento. Con cualquier otra («leche de coco», «caldo de pollo») no se ofrece el cambio
  const INOCUAS = palabras('fresco fresca natural naturales crudo cruda maduro madura grande mediano mediana pequeño pequeña limpio limpia pelado pelada troceado troceada picado picada cortado laminado rallado plancha horno vapor microondas airfryer freidora aire congelado congelada temporada sin sal hueso piel dado tira rodaja asado asada cocido cocida hervido salteado salteada virgen extra oliva magro magra hacendado mercadona lidl carrefour eco casa despensa escurrido escurrida lomo filete básico duro dura poché escalfado revuelto tostado tostada fileteado desmigado hebras gajos bastones juliana rodajas cubos templado caliente frío fría maduros entero entera');
  const MEDIDAS = {cucharada: 10, cucharadita: 5, vaso: 200, taza: 200, rebanada: 30, loncha: 20, lomo: 130, filete: 120, punado: 30, lata: 60, rodaja: 30, racion: 0, diente: 0, trozo: 0, bote: 0, paquete: 0, bolsa: 0, rama: 0, base: 0, manojo: 0, chorrito: 0, chorro: 0, hilo: 0, pizca: 0, gota: 0, hoja: 0, poco: 0, ramita: 0, cucharon: 0};
  const NUM = {un: 1, una: 1, uno: 1, medio: 0.5, media: 0.5, dos: 2, tres: 3, cuatro: 4, '½': 0.5, '1/2': 0.5, '¼': 0.25, '1/4': 0.25};
  // Lo que puede escribir un cliente y qué bloquea
  const SINON = [[/gluten|celiac\w*|celiaq\w*|\btrigo|centeno|cebada|espelta/g, ['Gluten']], [/lactosa/g, ['Lactosa']], [/\blacteos?\b|caseina|aplv|proteinas? de (la )?(leche|vaca)|\bleche( de vaca)?$/g, ['Lactosa', 'Leche']], [/\bhuevos?\b|albumina|ovoalbumina/g, ['Huevo']],
    [/\bfrutos? secos?\b/g, ['Frutos secos']], [/cacahuetes?|\bmani\b/g, ['Cacahuete']], [/\bpescados?\b/g, ['Pescado']], [/anisakis/g, ['Pescado', 'Marisco']], [/mariscos?|crustaceos?|moluscos?/g, ['Marisco']], [/\bsojas?\b/g, ['Soja']],
    [/sesamo|ajonjoli|tahini/g, ['Sésamo']], [/\bmostaza/g, ['Mostaza']], [/\bapio\b/g, ['Apio']], [/sulfitos?|dioxido de azufre/g, ['Sulfitos']], [/altramu\w+/g, ['Altramuces']], [/\balcohol\b/g, ['Alcohol']],
    [/vegetarian\w*/g, ['Carne', 'Cerdo', 'Pescado', 'Marisco']], [/vegan\w*/g, ['Carne', 'Cerdo', 'Pescado', 'Marisco', 'Huevo', 'Lactosa', 'Leche']], [/halal|musulman\w*/g, ['Cerdo', 'Alcohol']], [/\bcerdo\b/g, ['Cerdo']], [/^carnes?$/g, ['Carne']]];
  // Palabras que delatan un alérgeno en el nombre o la receta de un plato, aunque no salga en los ingredientes
  const PISTAS = {gluten: 'pan|panes|panecillo\\w*|pasta|macarron\\w*|espagueti\\w*|tallarin\\w*|fideos?|noodles?|ramen|udon|lasana|canelon\\w*|ravioli\\w*|gnocchi|noquis?|trigo|harina|semola|cuscus|tostad\\w*|bocadillos?|bocatas?|sandwich\\w*|pizzas?|cereales|galletas?|rebozad\\w*|empanad\\w*|cebada|centeno|avena|bulgur|croquetas?|cerveza|fajitas?|burritos?|wraps?|bizcochos?|crepes?|churros?|seitan|hojaldre',
    lactosa: 'leche|quesos?|yogur\\w*|nata|mantequilla|bechamel|mozzarella|parmesano|requeson|kefir|cuajada|ricotta|mascarpone|burrata|feta|natillas|flan|batidos|gratinad\\w*|carbonara',
    huevo: 'huevos?|tortilla|mayonesa|alioli|revuelto|rebozad\\w*|merengue|lasana|flan|natillas|carbonara|bizcochos?', 'frutos secos': 'almendras?|nuez|nueces|avellanas?|anacardos?|pistachos?|pinones|pesto|turron|praline|nocilla|nutella|mazapan|romesco|ajoblanco|pecanas?|macadamia',
    cacahuete: 'cacahuetes?|mani|pad thai|satay', pescado: 'pescad\\w*|merluza|salmon|atun|bacalao|sardinas?|anchoas?|boquerones|dorada|lubina|lenguado|trucha|caballa|bonito|rape|surimi|emperador|pez|panga|fumet|sushi',
    marisco: 'mariscos?|marinera|gambas?|langostinos?|mejillon\\w*|almejas?|calamar\\w*|sepia|pulpo|cangrejo|berberechos?|chipiron\\w*|vieiras?|bogavante|cigalas?|navajas|surimi|fumet', soja: 'soja|tofu|edamame|tempeh|miso|teriyaki|tamari', sesamo: 'sesamo|tahini|tahin|hummus',
    mostaza: 'mostaza|curry', apio: 'apio', sulfitos: 'vino|vinagre|vinagreta|orejones|pasas', altramuces: 'altramu\\w*', alcohol: 'vino|cerveza|brandy|conac|ron|licor',
    carne: 'carne|pollo|pavo|ternera|buey|cerdo|conejo|cordero|jamon|chorizo|bacon|beicon|salchich\\w*|hamburguesas?|albondigas?|bolonesa', cerdo: 'cerdo|jamon|chorizo|bacon|beicon|lomo|panceta|morcilla|salchich\\w*|butifarra|cochinillo|gelatina'};
  PISTAS.leche = PISTAS.lactosa;
  const claveOk = t => pl(t).replace(/\(\s*\d[\d.,]*\s*(g|gr|ml|kg|uds?\.?)?( aprox\.?)?\s*\)/g, '').replace(/^\d[\d.,\/]*\s*(kg|gr?|gramos|ml|l|uds?|unidad(es)?)?\b\.?\s*(de )?/, '').trim(); // «80 g de pan del pueblo» y «60 g de pan del pueblo» comparten el visto bueno
  const FAMILIA = {casqueria: ['riñones', 'mollejas', 'sesos', 'criadillas', 'asadura', 'gallinejas', 'entresijos', 'zarajos', 'manitas', 'lengua', 'oreja', 'corazón de pollo', 'corazón de ternera', 'corazón de cerdo']};
  const NADA = /^(no|ningun\w*|nada|sin alergias?|-|ok|bien|x|no hay|no tengo|n\/a|sin indicar|nada indicado|ninguna? conocidas?)$/;
  const RELLENO = 'alergia alergias alergico alergica intolerancia intolerancias intolerante intolerantes celiaca celiaco no come comemos como comen nada todo toda todos todas tipo tipos producto productos derivado derivados que lleve lleven contenga contengan me nos le gusta gustan ni ningun ninguna muy leve grave severa proteina proteinas alimento alimentos cualquier mucho mucha tambien y a al soy es son por su sus un una'.split(' ');
  const trozos = v => (' ' + String(v || '').replace(/[()]/g, ' , ')).split(/[,;.\n\/+&()]|:| - | y | e | o | ni | u /i).map(x => pl(x).replace(/^((soy|es|tiene|tengo) )?(alergi\w+|intoleran\w+) (a la |al |a los |a las |a )?/, '').trim()).filter(x => x.length > 1 && !NADA.test(x));

  function preparar(d) { // d: {alimentos, platos, personas, no_comen, permiso, nutri, vetos, trazas}
    const al = d.alimentos.map(x => {
      const nombres = [x.n].concat(String(x.otros || '').split(',').map(y => y.trim()).filter(String)), eti = v => String(v || '').split(',').map(y => pl(y)).filter(String);
      const cont = eti(x.cont), basico = pl(x.grupos) === 'basico';
      return Object.assign({}, x, {kcal: nu(x.kcal), p: nu(x.p), h: nu(x.h), g: nu(x.g), ud: nu(x.ud), basico: basico, grupos: String(x.grupos || '').split(',').map(y => y.trim()).filter(String),
        comp: String(x.comp || '').split(',').map(y => y.trim()).filter(String), cont: cont.filter(e => e !== 'nada'), puede: eti(x.puede).filter(e => e !== 'nada'), sinRevisar: !cont.length, claves: nombres.map(palabras).filter(k => k.length), todo: pl(nombres.join(' , '))});
    }).filter(x => x.n && x.grupos.length && (x.basico || x.kcal > 0));
    al.forEach(x => { x.crudo = al.some(y => new RegExp('^' + pl(x.n).replace(/[^a-z0-9 ]/g, '.') + ' cocid').test(pl(y.n))); });
    // Lo que no puede salir: alergias de cualquiera de la casa y lo que no comen. Si algo no se entiende, va a «raro» y se bloquea hasta que lo aclares en la pestaña Vetos
    const etiq = {}, porNombre = [], raros = [], rarosG = [], raro = (v, alergia) => (alergia ? raros : rarosG).push(v), vetos = d.vetos || [], leidos = [];
    const dentro = (r, k) => r.every(w => k.includes(w)); // «Contiene» también puede nombrar alimentos: ketchup lleva tomate
    const porPalabras = r => al.filter(x => x.claves.some(k => dentro(r, k)) || x.cont.some(e => dentro(r, palabras(e))) || (r.length === 1 && x.grupos.some(g => palabras(g).includes(r[0]))));
    const pon = (e, alergia, v) => { const k = pl(e); if (!etiq[k] || (alergia && !etiq[k].alergia)) etiq[k] = {alergia: alergia, de: v}; };
    const mirar = (v, alergia, hondo) => {
      const ficha = vetos.find(y => pl(y.termino) === v);
      if (ficha && !hondo) {
        const l = String(ficha.bloquea || '').split(',').map(pl).filter(String);
        if (!l.length) raro(v, alergia);
        else if (!(l.length === 1 && l[0] === 'nada')) {
          l.forEach(y => mirar(y, alergia, true));
          // La palabra tal cual tampoco puede salir, ni lo que nombra y no está en Alimentos: «casquería» también son riñones o mollejas
          [v].concat(FAMILIA[v] || []).forEach(y => { const r = palabras(y); if (r.length) porNombre.push({r: r, de: v, alergia: alergia, al: [], suelto: true}); });
        }
        return;
      }
      let resto = v, hay = false;
      if (alergia || !/^(leche|huevos?)$/.test(v)) SINON.forEach(x => { const q = resto.replace(x[0], ' '); if (q !== resto) { hay = true; resto = q; x[1].forEach(e => pon(e, alergia, v)); } });
      if (hay && !alergia) resto = resto.replace(/\b(cremas?|mantequillas?)\b/g, ' '); // «crema de cacahuete» no quita el gazpacho ni la crema de verduras
      const r = palabras(resto).filter(w => !RELLENO.includes(w) && !RELLENO.some(y => raiz(y) === w));
      if (!r.length) { if (!hay) raro(v, alergia); return; }
      const suyos = porPalabras(r);
      if (!suyos.length) { raro(v, alergia); porNombre.push({r: r, de: v, alergia: alergia, al: []}); return; }
      if (alergia && suyos.some(x => x.cont.includes('frutos secos') && x.grupos.includes('Frutos secos'))) pon('Frutos secos', true, v);
      porNombre.push({r: r, de: v, alergia: alergia, al: suyos});
    };
    d.personas.forEach(p => trozos(p.alergias).forEach(v => mirar(v, true)));
    // Si en «lo que no come» habla de alergias, todo ese texto se trata como alergia: no se puede dar por bueno con un botón
    const HABLA = /alergi|intoleran|celiac|celiaq|anafila/, limpioG = pl(d.no_comen).replace(/\b(sin|no (tengo|tenemos|hay)|ningun[ao]?s?) (alergi\w*|intoleranci\w*)( (ni|o|y) (alergi\w*|intoleranci\w*))?/g, ' '), conAlergia = HABLA.test(limpioG), dichas = conAlergia ? String(d.no_comen).split(/[,;.\n]/).filter(t => HABLA.test(pl(t))).reduce((l, t) => l.concat(trozos(t)), []) : [];
    trozos(d.no_comen).forEach(v => { const n = raros.length; mirar(v, conAlergia); if (conAlergia && !dichas.includes(v)) rarosG.push.apply(rarosG, raros.splice(n)); });
    d.personas.forEach(p => { const s = /gluten|celia[cq]/.test(pl(p.alergias)) ? pl(p.salud).replace(/(enfermedad )?celia[cq]\w*/g, ' ') : pl(p.salud); if (!/alerg|intoleran|celia[cq]/.test(s)) return; const v = ('salud: ' + pl(p.salud)).slice(0, 60).trim(); if (vetos.some(y => pl(y.termino) === v)) mirar(v, true); else raros.push(v); });
    // Alergias: bloquean todo lo que las lleve, y también lo variado, porque no se sabe qué trae
    const porAlergia = x => {
      const e = x.cont.find(y => etiq[y] && etiq[y].alergia);
      if (e) return etiq[e].de;
      const n = porNombre.find(y => y.alergia && y.al.includes(x)) || (x.cont.includes('variado') && porNombre.find(y => y.alergia && !y.suelto));
      if (n) return n.de;
      const t = x.puede.find(y => etiq[y] && etiq[y].alergia);
      return t && d.trazas ? etiq[t].de + ' (puede llevar)' : '';
    };
    // Gustos: un alimento genérico (con su lista en la columna Ingredientes) solo se quita si lo que no come es él mismo. Si es uno de sus ingredientes, se pone sin ese
    const loNombra = (y, x) => x.claves.some(k => dentro(y.r, k)) || (y.r.length === 1 && x.grupos.some(g => palabras(g).includes(y.r[0])));
    const porGusto = x => {
      const e = x.cont.find(y => etiq[y] && !etiq[y].alergia && !(x.comp.length && y === 'apio'));
      if (e) return etiq[e].de;
      const n = porNombre.find(y => !y.alergia && y.al.includes(x) && (!x.comp.length || loNombra(y, x)));
      return n ? n.de : '';
    };
    al.forEach(x => { const a = porAlergia(x); x.alergia = !!a; x.motivo = a || porGusto(x); x.etiqueta = x.motivo ? [] : x.puede.filter(y => etiq[y] && etiq[y].alergia); });
    const estricto = Object.keys(etiq).length + porNombre.length + raros.length + rarosG.length > 0;
    al.forEach(x => { x.veto = !!x.motivo || (estricto && x.sinRevisar); });
    const indice = {};
    al.forEach(x => x.claves.forEach(k => { (indice[k[0]] = indice[k[0]] || []).push({k: k, x: x}); }));
    Object.keys(indice).forEach(k => indice[k].sort((a, b) => b.k.length - a.k.length));
    const c = {al: al, platos: d.platos, nutri: d.nutri, indice: indice, etiq: etiq, porNombre: porNombre, raros: raros.filter((x, i) => raros.indexOf(x) === i), rarosGusto: rarosG.filter((x, i) => rarosG.indexOf(x) === i), oks: (d.oks || []).map(claveOk), hechos: {}, gusto: {}, estricto: estricto, alergias: conAlergia || d.personas.some(p => trozos(p.alergias).length > 0),
      comensales: d.personas.reduce((t, p) => t + (p.edad !== '' && nu(p.edad) < 4 ? 0.5 : p.edad !== '' && nu(p.edad) < 10 ? 0.7 : 1), 0) || 1};
    // Qué lleva cada genérico en esta casa: su lista, sin lo que no puede ser. Si no queda nada, tampoco vale el genérico
    al.filter(x => x.comp.length).forEach(x => {
      x.lleva = x.comp.filter(n => { const y = buscar(c, n); return y ? !y.motivo && !(estricto && y.sinRevisar) : !vetadoEnTexto(c, n).length && !c.alergias; });
      if (!x.motivo && !x.lleva.length) { x.motivo = 'todo lo que suele llevar'; x.veto = true; }
    });
    c.vistos = (d.vistos || []).map(String);
    c.motivo = pl(d.permiso) === 'no' ? 'no' : raros.length ? 'alergia' : '';
    // Su repertorio: lo que nombran sus platos habituales cuenta doble; lo que ya come en sus menús, una vez
    (d.habituales || []).forEach(t => nombrados(c, t).forEach(n => { c.gusto[n] = 2; }));
    (d.comen || []).forEach(t => partir(c, t).forEach(y => { if (y.al && !c.gusto[y.al.n]) c.gusto[y.al.n] = 1; }));
    return c;
  }

  function nombrados(c, t) { // alimentos que salen en un texto suelto, como «Lentejas con pollo»
    const w = palabras(t), out = [];
    for (let i = 0; i < w.length; i++) {
      const m = (c.indice[w[i]] || []).find(y => y.k.every((k, j) => w[i + j] === k));
      if (m) { out.push(m.x.n); i += m.k.length - 1; }
    }
    return out;
  }
  // ---- Comprobar que no sale nada vetado ----
  // Texto libre (nombre del plato, receta, producto): devuelve qué hay vetado. «pasta sin gluten» gana a «pasta» porque es el nombre más largo
  function vetadoEnTexto(c, t) {
    if (!c.estricto) return [];
    const crudas = pl(t).replace(/[^a-z0-9ñ ]/g, ' ').split(' ').filter(w => w && !VACIAS.includes(w)), w = crudas.map(raiz), malo = [], libres = [];
    for (let i = 0; i < w.length; i++) {
      if (w[i] === 'sin' && !(c.indice.sin || []).length) { i++; continue; } // «sin nueces»
      const m = (c.indice[w[i]] || []).find(y => y.k.every((k, j) => w[i + j] === k));
      if (!m) { libres.push(crudas[i]); continue; }
      if (m.x.motivo) malo.push({que: m.x.n, de: m.x.motivo, alergia: m.x.alergia, k: m.k});
      i += m.k.length - 1;
    }
    const suelto = ' ' + libres.join(' ') + ' ';
    Object.keys(c.etiq).forEach(e => { const q = new RegExp(' (' + (PISTAS[e] ? PISTAS[e] + '|' : '') + e + ') ').exec(suelto); if (q) malo.push({que: q[1], de: c.etiq[e].de, alergia: c.etiq[e].alergia}); });
    c.porNombre.forEach(n => { const l = n.suelto && n.r.length > 1 ? w : libres.map(raiz); if (n.r.every(k => l.includes(k))) malo.push({que: n.de, de: n.de, alergia: !!n.alergia}); });
    return malo;
  }
  const PAREN = palabras('g gr gramos ml kg ud uds unidad unidades aprox aproximadamente unos en crudo cruda peso neto escurrido escurrida cocido cocida seco seca una dos tres medio media pieza piezas persona personas para cada total cucharada cucharadas cucharadita vaso rebanadas lonchas filete filetes grande mediano mediana pequeño pequeña lata latas bote mas opcional');
  function dudaEnTexto(c, y) { // ingrediente que no se reconoce entero, o reconocido pero sin alérgenos rellenados
    const generico = y.al && y.al.comp.length > 0, dentro = (y.texto.match(/\([^)]*\)/g) || []).filter(t => !(generico && t.slice(1, -1).split(/,| y /).every(z => { const x = buscar(c, z); return x && !x.sinRevisar; }))).join(' '); // «ensalada (lechuga, tomate)»
    return !y.al || y.al.sinRevisar || palabras(dentro).some(w => !/^\d+$/.test(w) && !/^\d+(g|ml|gr)$/.test(w) && !PAREN.includes(w) && !y.al.claves.some(k => k.includes(w)));
  }
  const BLANDAS = /^(tostad\w*|pan|bocadillos?|bocatas?|sandwich\w*|pasta|macarron\w*|espagueti\w*|tallarin\w*|pizzas?|fajitas?|wraps?|avena|batidos)$/; // valen en el nombre si el plato lleva su versión sin gluten o sin lactosa
  const AL_GUSTO = /^(al gusto|opcional|c\/s|cs|una pizca|un poco)$/;
  // Visto bueno del cliente a un plato: vale para ese plato y por eso que no le gusta. Nunca para una alergia
  const claveVisto = (plato, malo) => pl(plato) + '|' + malo.map(x => pl(x.de)).filter((x, i, l) => l.indexOf(x) === i).sort().join('+');
  // m: {plato, ingredientes, receta, raciones: [{cant}]}. malo = seguro que lleva algo vetado; duda = no se puede asegurar
  function revisarPlato(c, m) {
    const out = {malo: [], duda: [], etiqueta: []};
    if (!c.estricto) return out;
    const listas = [m.ingredientes].concat((m.raciones || []).map(r => r.cant)).filter(x => String(x || '').trim());
    // En el nombre y la receta, «yogur» a secas vale si el que lleva el plato es de soja, y «verduras» es solo una forma de hablar: lo que manda son los ingredientes
    const buenos = [].concat.apply([], listas.map(t => partir(c, t).filter(y => y.al && !y.al.veto && !y.al.basico).map(y => y.al)));
    const sinEso = buenos.some(y => / sin (gluten|lactosa)$/.test(pl(y.n)));
    [m.plato, m.receta].forEach(t => vetadoEnTexto(c, t).filter(x => !(sinEso && BLANDAS.test(pl(x.que))) && !/^((verduras|ensalada) variada|menestra|parrillada|crema de (cala|verd)|gazpacho|pisto|guacamole)/.test(x.que) && !(x.k && x.k.length === 1 && buenos.some(y => y.claves.some(k => k.includes(x.k[0]))))).forEach(x => out.malo.push(x)));
    listas.forEach(t => vetadoEnTexto(c, t).forEach(x => out.malo.push(x)));
    listas.forEach(t => partir(c, t).forEach(y => {
      if (y.al && y.al.motivo) out.malo.push({que: y.al.n, de: y.al.motivo, alergia: y.al.alergia});
      else if (!AL_GUSTO.test(pl(y.texto)) && dudaEnTexto(c, y)) out.duda.push(y.texto);
      else if (y.al) y.al.etiqueta.forEach(e => out.etiqueta.push(y.al.n + ': ' + e));
      if (y.prefijo && !/^(persona|para|racion|clara|total|adulto|nin|\d)/.test(pl(y.prefijo)) && !buscar(c, y.prefijo)) out.duda.push(y.prefijo);
    }));
    if (!listas.length && !/^(libre|fuera de casa)/.test(pl(m.plato))) out.duda.push('«' + m.plato + '» no trae ingredientes');
    out.malo = out.malo.map(x => ({que: x.que, de: x.de, alergia: !!x.alergia}));
    const unicos = l => l.filter((x, i) => l.findIndex(z => JSON.stringify(z) === JSON.stringify(x)) === i);
    const malo = unicos(out.malo), visto = malo.length > 0 && !malo.some(x => x.alergia) && c.vistos.includes(claveVisto(m.plato, malo));
    return {malo: visto ? [] : malo, duda: unicos(out.duda).filter(x => !c.oks.includes(claveOk(x))), etiqueta: unicos(out.etiqueta), visto: visto};
  }
  function revisarProducto(c, producto) { // una línea de la compra
    if (!c.estricto) return {malo: [], duda: [], etiqueta: []};
    const y = {texto: String(producto || ''), al: buscar(c, String(producto || '')) || leer(c, '1 ' + producto).al}, malo = vetadoEnTexto(c, producto);
    if (y.al && y.al.motivo) malo.push({que: y.al.n, de: y.al.motivo, alergia: y.al.alergia});
    return {malo: malo, duda: malo.length || !dudaEnTexto(c, y) || c.oks.includes(claveOk(y.texto)) ? [] : [y.texto], etiqueta: y.al && !malo.length ? y.al.etiqueta : []};
  }
  // «200 g de verduras variadas» → «200 g de verduras variadas (calabacín, pimiento, berenjena y cebolla)». turno cambia la mezcla cada semana
  function mezcla(x, turno, sin) {
    if (!x || !x.lleva || !x.lleva.length) return [];
    let l = x.lleva;
    if (l.length > 6) { const k = ((turno || 0) * 3) % l.length; l = l.concat(l).slice(k, k + 4); }
    const otros = l.filter(n => !(sin || []).includes(n));
    return otros.length > 1 ? otros : l;
  }
  const enLista = l => l.length > 1 ? l.slice(0, -1).join(', ') + ' y ' + l[l.length - 1] : l.join('');
  function detallar(c, texto, turno) {
    const q = partir(c, texto), hay = q.filter(y => y.al).map(y => y.al.n);
    let t = String(texto || '');
    q.slice().reverse().forEach(y => { if (/\((?![^)]*\d)/.test(y.texto)) return; const l = mezcla(y.al, turno, hay); if (l.length) t = poner(t, y, y.texto + ' (' + enLista(l) + ')'); });
    return t;
  }
  // Lo que ve el cliente en cada comida. Las alergias se marcan y obligan a sustituir. Lo que solo no le gusta lo decide él
  function queLleva(c, l) { // «tortilla, huevo» se queda en «huevo»: el nombre del alimento dice más que la pista
    const es = x => c.al.some(y => y.n === x.que);
    return l.filter(x => es(x) || !l.some(y => es(y) && y.de === x.de)).map(x => x.que).filter((x, i, t) => t.indexOf(x) === i);
  }
  function marcar(c, m, pasada) {
    if (!c.estricto || /^(libre|fuera de casa)$/.test(pl(m.plato))) return m;
    if (!pasada && c.alergias && c.raros.length) return Object.assign(m, {plato: 'En revisión', emoji: '🛡️', minutos: '', ingredientes: '', receta: '', cambio: '', revision: true, raciones: (m.raciones || []).map(r => Object.assign({}, r, {cant: ''}))});
    const r = revisarPlato(c, m), a = r.malo.filter(x => x.alergia), q = l => queLleva(c, l), duda = !pasada && c.alergias ? r.duda : [];
    if (r.visto) return Object.assign(m, {visto: true});
    if (a.length || duda.length) return Object.assign(m, {receta: '', revisar: {alergia: true, que: q(a), de: a.map(x => x.de).filter((x, i, t) => t.indexOf(x) === i), duda: duda}});
    return r.malo.length && !pasada ? Object.assign(m, {revisar: {alergia: false, que: q(r.malo), de: r.malo.map(x => x.de).filter((x, i, t) => t.indexOf(x) === i), duda: []}}) : m;
  }
  // Por qué no se puede dar por bueno un plato, o ''
  function noVale(c, r) {
    const a = queLleva(c, r.malo.filter(x => x.alergia));
    if (c.raros.length) return 'Estoy revisando lo que has escrito en alergias. Hasta entonces no se puede dar por bueno.';
    if (a.length) return 'Este plato lleva ' + enLista(a) + ', y en tus alergias tienes ' + enLista(r.malo.filter(x => x.alergia).map(x => x.de).filter((x, i, l) => l.indexOf(x) === i)) + '. Tienes que sustituirlo.';
    return c.alergias && r.duda.length ? 'No sé si «' + r.duda[0] + '» lleva algo de tus alergias. Por seguridad, sustituye este plato.' : '';
  }
  function buscarSup(guia, nombre) { // por su nombre o por cualquiera de los otros. «Creatina Creapure» también es creatina
    const n = pl(nombre).replace(/[^a-z0-9ñ ]/g, ' ').replace(/\s+/g, ' ').trim(), nombres = g => [g.n].concat(String(g.otros || '').split(',')).map(x => pl(x).replace(/[^a-z0-9ñ ]/g, ' ').replace(/\s+/g, ' ').trim()).filter(String);
    let mejor = guia.find(g => nombres(g).includes(n)) || null, largo = 0;
    if (!mejor) guia.forEach(g => nombres(g).forEach(k => { if (k.length > largo && !/^(proteina|fibra|sales|vitaminas)$/.test(k) && (' ' + n + ' ').indexOf(' ' + k + ' ') >= 0) { mejor = g; largo = k.length; } }));
    return mejor;
  }
  function suplemento(c, guia, nombre) { const g = buscarSup(guia, nombre); return revisarSuplemento(c, {n: nombre, cont: g ? g.cont : '', puede: g ? g.puede : ''}); }
  // Suplementos: lo que choque con una alergia de esa persona no se enseña
  function revisarSuplemento(c, s) { // s: {n, cont, puede}
    const et = v => String(v || '').split(',').map(pl).filter(y => y && y !== 'nada'), sale = {};
    const pon = de => { sale[de] = 1; };
    et(s.cont).forEach(e => { if (c.etiq[e] && c.etiq[e].alergia) pon(c.etiq[e].de); });
    vetadoEnTexto(c, s.n + ', ' + (s.cont || '')).filter(x => x.alergia).forEach(x => pon(x.de));
    c.raros.forEach(pon); // una alergia que no se entiende: hasta aclararla, no sale
    // Sin ficha no se sabe qué lleva: que mire en la etiqueta todas sus alergias
    const suyas = Object.keys(c.etiq).filter(e => c.etiq[e].alergia), otras = c.porNombre.filter(y => y.alergia).map(y => y.de);
    const duda = !s.cont ? suyas.concat(otras) : et(s.puede).filter(e => suyas.includes(e)).concat(otras);
    return {malo: Object.keys(sale), etiqueta: duda.filter((x, i) => duda.indexOf(x) === i)};
  }
  const permitidos = c => c.al.filter(x => !x.veto);

  // ---- Leer textos ----
  function buscar(c, nombre) {
    const w = palabras(nombre.replace(/\([^)]*\)/g, ' '));
    let mejor = null, largo = 0;
    c.al.forEach(x => x.claves.forEach(k => { if (k.length > largo && k.every((y, i) => y === w[i])) { mejor = x; largo = k.length; } }));
    if (!mejor) return null;
    const resto = w.slice(largo);
    if (resto.some(y => !INOCUAS.includes(y) && !/^\d+$/.test(y))) return null;
    return mejor.crudo && resto.some(y => /^(cocid|hervid)/.test(y)) ? null : mejor;
  }
  function leer(c, texto) { // {al, g}: g es null si no lleva cantidad
    const t = pl(texto).replace(/,? ?\b(al gusto|opcional(es)?)\b/g, ''), dentro = /\((?:[^)]*?\s)?(\d+(?:[.,]\d+)?)\s*(g|gr|gramos|ml)\b[^)]*\)/.exec(t);
    let nombre = t.replace(/\([^)]*\)/g, ' ').trim(), g = null, porUd = false;
    const m = /^(\d+(?:[.,]\d+)?)\s*(kg|kilos?|g|gr|gramos?|ml|l|litros?)\b\.?\s*(?:de\s+)?(.*)$/.exec(nombre);
    if (m) { g = nu(m[1]) * (/^(k|l)/.test(m[2]) ? 1000 : 1); nombre = m[3]; }
    else {
      const n = /^(\d+(?:[.,]\d+)?|½|¼|1\/2|1\/4|un|una|uno|medio|media|dos|tres|cuatro)\s+(.+)$/.exec(nombre);
      if (n && !/^(\d+\s*[-–a]\s*\d+)/.test(nombre)) {
        const cuantos = NUM[n[1]] || nu(n[1]), partes = n[2].split(' '), w = partes[0].replace(/s$/, ''), med = MEDIDAS[w === 'racione' ? 'racion' : w];
        nombre = n[2];
        if (/^(unidad|unidade|ud|pieza)\.?$/.test(w)) { nombre = partes.slice(1).join(' '); porUd = true; }
        else if (med !== undefined && partes.length > 1 && !(w === 'base' && buscar(c, n[2]))) { nombre = partes.slice(1).join(' '); if (med) g = cuantos * med; }
        else porUd = true;
        if (porUd) { const x = buscar(c, nombre); if (x && x.ud) g = cuantos * x.ud; else porUd = false; }
      }
    }
    if (dentro) { g = nu(dentro[1]); porUd = false; }
    return {al: buscar(c, nombre), g: g, porUd: porUd};
  }
  function partir(c, texto) { // trozos de un texto con su posición, para poder cambiar solo uno
    const s = String(texto || ''), conPar = /\(\s*(?:[^)]*?\s)?\d+(?:[.,]\d+)?\s*(?:g|ml)\b/i.test(s) && !/^\s*\d+\s*g\b/i.test(s), out = [];
    let nivel = 0, ini = 0;
    const cierra = fin => {
      let a = ini, b = fin;
      const pre = /^\s*[^:(,]{2,30}:\s*/.exec(s.slice(a, b));
      const prefijo = pre ? pre[0].replace(':', '').trim() : '';
      if (pre) a += pre[0].length;
      while (a < b && /[\s.]/.test(s[a])) a++;
      while (b > a && /[\s.]/.test(s[b - 1])) b--;
      if (b > a) out.push(Object.assign({a: a, b: b, texto: s.slice(a, b), prefijo: prefijo}, leer(c, s.slice(a, b))));
    };
    for (let i = 0; i < s.length; i++) {
      if (s[i] === '(') nivel++;
      if (s[i] === ')') nivel = Math.max(0, nivel - 1);
      if (nivel) continue;
      const r = s.slice(i), sep = /^[;+]/.exec(r) || /^,(?!\d)/.exec(r) || /^\.\s+/.exec(r) || /^\s+y\s+(?=\d|medi[oa]\b|una?\b)/i.exec(r) || (conPar && /^\s+(con|y)\s+/i.exec(r));
      if (sep) { cierra(i); ini = i + sep[0].length; i = ini - 1; }
    }
    cierra(s.length);
    return out;
  }
  const poner = (texto, parte, nuevo) => String(texto).slice(0, parte.a) + nuevo + String(texto).slice(parte.b);

  // ---- Cantidades ----
  const redondo = (x, g) => x.enteros ? Math.max(1, Math.round(g / x.ud)) * x.ud : g < 20 ? Math.max(1, Math.round(g)) : Math.round(g / 5) * 5;
  const ligera = x => x.grupos.some(y => /^(verdura|ensalada|salsa)$/.test(pl(y)));
  function escribir(c, x, g, hogar) {
    const n = x.ud ? Math.round(g / x.ud) : 0;
    if (x.enteros) return n + ' ' + plural(x.n, n);
    const kg = hogar && g >= 1000 && g % 50 === 0 ? String(g / 1000).replace('.', ',') + ' kg' : g + ' ' + (/leche|bebida/.test(pl(x.n)) ? 'ml' : 'g');
    return kg + ' de ' + x.n + (x.crudo ? ' (en crudo)' : hogar && x.ud >= 60 && n > 0 ? ' (' + (n === 1 ? '1 ud.' : n + ' uds.') + ' aprox.)' : '');
  }
  function plural(n, k) { if (k === 1) return n; const w = n.split(' '); w[0] += /[aeiouáéíóú]$/.test(w[0]) ? 's' : 'es'; return w.join(' '); }
  const aporta = (x, g) => ({kcal: x.kcal * g / 100, p: x.p * g / 100, h: x.h * g / 100, g: x.g * g / 100});
  const resta = (a, b) => ({kcal: a.kcal - b.kcal, p: a.p - b.p, h: a.h - b.h, g: a.g - b.g});
  const error = d => 4 * Math.abs(d.p) + 4 * Math.abs(d.h) + 9 * Math.abs(d.g);
  const uno = v => Math.max(0, Math.round(v * 10) / 10);
  const mayus = t => t.charAt(0).toUpperCase() + t.slice(1);

  // Partes de una comida que se pueden cambiar, con las cantidades de cada persona
  const ligeraComida = m => /desayuno|manana|merienda/.test(pl(m.comida));
  function partes(c, m) { // «pavo» en una tostada es el de lonchas, no la pechuga
    const lonchas = ligeraComida(m) && c.al.find(y => y.n === 'pavo en lonchas');
    const ver = t => partir(c, t).map(y => lonchas && y.al && y.al.n === 'pechuga de pavo' && !/pechuga|filete|solomillo/.test(pl(y.texto)) ? Object.assign(y, {al: lonchas}) : y);
    const rac = (m.raciones || []).filter(r => r.cant), textos = rac.length ? rac.map(r => ({n: r.n, t: r.cant})) : [{n: '', t: m.ingredientes}];
    return textos.map(x => ({n: x.n, partes: ver(x.t)}));
  }
  // En desayunos y meriendas, lo que va en frío; en almuerzo y cena, lo que se cocina
  const afines = (m, x) => { const l = x.grupos.filter(g => g !== (ligeraComida(m) && x.grupos.includes('Fiambre') ? 'Proteína' : 'Fiambre')); return l.length ? l : x.grupos; };
  const presentes = (c, m) => [].concat.apply([], partes(c, m).map(x => x.partes.filter(y => y.al).map(y => y.al.n)));

  // Cambia un alimento por otro. Devuelve la comida nueva o null si no queda parecida
  function cambiarAlimento(c, m, de, a) {
    const x = c.al.find(y => y.n === de), z = c.al.find(y => y.n === a);
    if (c.motivo || !x || !z || x === z || z.veto || x.basico || z.basico || !afines(m, x).some(g => z.grupos.includes(g)) || presentes(c, m).includes(a)) return null;
    const por = partes(c, m), out = {plato: m.plato, emoji: m.emoji, ingredientes: m.ingredientes, raciones: (m.raciones || []).map(r => Object.assign({}, r)), compra: {}, por: {}, dif: {kcal: 0, p: 0, h: 0, g: 0}, ancho: false};
    let malo = 0, hay = false;
    for (const q of por) {
      const i = q.partes.findIndex(y => y.al === x);
      if (i < 0) continue;
      const parte = q.partes[i];
      let nuevo = z.n, d = null;
      if (parte.g === null) { if (c.nutri) return null; }
      else {
        let k = x.kcal / z.kcal;
        if (ligera(x) && ligera(z)) k = Math.min(1.4, Math.max(0.7, k));
        const max = x.grupos[0] === 'Grasa' ? 9 : 3.2;
        if (k > max || k < 1 / max) return null;
        const g = redondo(z, parte.g * k), viejo = aporta(x, parte.g);
        const bocas = c.nutri ? 1 : c.comensales;
        if ((z.enteros && g / z.ud > 3 * bocas) || (z.grupos[0] === 'Proteína' && g > 350 * bocas)) return null;
        d = resta(aporta(z, g), viejo);
        if (!ligera(x) && Math.abs(d.kcal) > Math.max(z.enteros ? 40 : 12, viejo.kcal * 0.15)) return null;
        const e = error(d);
        if (e > Math.max(80, viejo.kcal * 0.8)) return null;
        if (e > Math.max(60, viejo.kcal * 0.5)) out.ancho = true;
        malo = Math.max(malo, e / Math.max(60, viejo.kcal));
        nuevo = escribir(c, z, g, !c.nutri);
        out.compra[x.n] = (out.compra[x.n] || 0) - parte.g; out.compra[z.n] = (out.compra[z.n] || 0) + g;
      }
      hay = true;
      out.por[q.n] = {texto: nuevo, dif: d};
      if (d) ['kcal', 'p', 'h', 'g'].forEach(j => { out.dif[j] += d[j]; });
      const r = out.raciones.find(y => y.n === q.n && y.cant);
      if (r) {
        r.cant = poner(r.cant, parte, nuevo);
        if (d) ['kcal', 'p', 'h', 'g'].forEach(j => { r[j] = String(uno(nu(r[j]) + d[j])); });
      } else out.ingredientes = poner(out.ingredientes, parte, nuevo);
    }
    if (!hay) return null;
    // El título también cambia si nombra el alimento
    const titulo = m.plato.split(' '), claves = x.claves.concat([palabras(x.n).slice(0, 1)]).sort((u, v) => v.length - u.length), tw = titulo.map(w => palabras(w)[0] || '');
    for (const k of claves) {
      const i = tw.findIndex((_, j) => { let s = j; return tw[j] && k.every(y => { while (s < tw.length && !tw[s]) s++; return tw[s++] === y; }); });
      if (i < 0) continue;
      let fin = i, v = 0;
      while (v < k.length) { if (tw[fin]) v++; fin++; }
      while (fin < tw.length && INOCUAS.includes(tw[fin]) && !/^(planch|horn|vapor|asad)/.test(tw[fin])) fin++;
      out.plato = titulo.slice(0, i).concat(i ? z.n : mayus(z.n), titulo.slice(fin)).join(' ');
      break;
    }
    if (m.emoji === x.e && z.e) out.emoji = z.e;
    out.cambio = mayus(x.n) + ' → ' + z.n; out.nota = malo;
    return out;
  }
  function opcionesAlimento(c, m, de) {
    const x = c.al.find(y => y.n === de);
    if (!x || c.motivo) return [];
    const orden = o => Math.round(o.r.nota * 8) - (o.igual ? 1 : 0); // a igualdad, manda el orden de la pestaña Alimentos
    return c.al.map(z => ({a: z.n, e: z.e, r: cambiarAlimento(c, m, de, z.n), igual: z.grupos[0] === x.grupos[0]})).filter(o => o.r && (!/ sin gluten/.test(o.a) || c.etiq.gluten) && (!/ sin lactosa/.test(o.a) || c.etiq.lactosa)).sort((o, q) => orden(o) - orden(q));
  }
  // Las 3 que ve el cliente: primero lo que ya come, luego lo que mejor cuadra, y sin repetir la misma base. «resto» sale en «Ver otras»
  function elegir(l, puntos, base) {
    const orden = l.map((o, i) => ({o: o, i: i, v: puntos(o) + (o.r.ancho ? 6 : 0)})).sort((a, b) => a.v - b.v || a.i - b.i).map(x => x.o), tres = [], ya = {};
    orden.forEach(o => { const b = base(o); if (tres.length < 3 && !ya[b]) { ya[b] = 1; tres.push(o); } });
    orden.forEach(o => { if (tres.length < 3 && !tres.includes(o)) tres.push(o); });
    return tres.concat(orden.filter(o => !tres.includes(o) && !o.r.ancho).slice(0, 12));
  }
  const familia = n => palabras(n)[0] === 'pechuga' || palabras(n)[0] === 'contramuslo' ? palabras(n).slice(-1)[0] : palabras(n)[0];
  function directasAlimento(c, m, de) {
    return elegir(opcionesAlimento(c, m, de), o => Math.round(o.r.nota * 6) - (o.igual ? 1 : 0) - 2 * (c.gusto[o.a] || 0), o => familia(o.a));
  }
  function directasPlato(c, m, evitar) {
    const antes = presentes(c, m).filter(n => !/^aceite/.test(n)), suyos = o => o.r.lleva.filter(n => !/^aceite/.test(n));
    return elegir(opcionesPlato(c, m, evitar).filter(o => !suyos(o).every(n => antes.includes(n))), o => { // nada que sea el mismo plato con otro nombre
      const l = suyos(o), k = l.length || 1;
      return Math.round(o.r.nota * 12) - 8 * l.reduce((s, n) => s + (c.gusto[n] ? (c.gusto[n] > 1 ? 1 : 0.8) : 0), 0) / k + (antes.includes(o.r.principal) ? 3 : 0) + 3 * l.filter(n => antes.includes(n)).length / k + (l.length < 2 ? 1 : 0);
    }, o => familia(o.r.principal));
  }

  // Cambia el plato entero: ajusta por separado lo que da proteína, hidratos y grasa hasta dar las mismas calorías y macros
  function cambiarPlato(c, m, nombre) {
    const base = c.platos.find(y => y.plato === nombre);
    if (c.motivo || !base || pl(base.plato) === pl(m.plato) || /^(libre|fuera de casa)/.test(pl(m.plato)) ) return null;
    const h = ficha(c, base), ing = h.ing;
    if (!ing) return null;
    const clases = ing.map(y => y.al.grupos.join(' ')), pri = ing[Math.max(0, clases.findIndex(g => /Proteína/.test(g)) >= 0 ? clases.findIndex(g => /Proteína/.test(g)) : clases.findIndex(g => /Fiambre|Lácteo|Fruta/.test(g)))].al.n;
    const rac = (m.raciones || []).filter(r => r.cant || nu(r.kcal) > 0), out = {plato: h.plato, emoji: base.emoji, minutos: base.minutos, receta: base.receta || '', ingredientes: '', raciones: [], compra: {}, por: {}, dif: {kcal: 0, p: 0, h: 0, g: 0}, cambio: 'Plato: ' + m.plato + ' → ' + h.plato, nota: 0, ancho: false, principal: pri, lleva: ing.map(y => y.al.n)};
    const antes = partes(c, m), lleva = g => ing.map((y, i) => escribir(c, y.al, g[i], !c.nutri)).join(', ');
    const sumar = (x, g) => { out.compra[x.n] = (out.compra[x.n] || 0) + g; };
    let metas;
    // Sin calorías apuntadas se suman las de sus alimentos y, si alguno no se entiende, vale la parte del día que toca a esa comida (m.meta)
    const suma = q => !q || !q.length || q.some(y => !y.al || (!y.al.basico && !y.g)) ? null : q.filter(y => y.g).reduce((s, y) => { const v = aporta(y.al, y.g); return {kcal: s.kcal + v.kcal, p: s.p + v.p, h: s.h + v.h, g: s.g + v.g}; }, {kcal: 0, p: 0, h: 0, g: 0});
    if (rac.length) metas = rac.map(r => ({n: r.n, t: nu(r.kcal) > 0 ? {kcal: nu(r.kcal), p: nu(r.p), h: nu(r.h), g: nu(r.g)} : suma((antes.find(q => q.n === r.n) || {}).partes) || (m.meta && m.meta[r.n]) || null}));
    else if (!c.nutri) metas = [{n: '', t: null}];
    else metas = [{n: '', t: suma(antes[0].partes) || (m.meta && m.meta['']) || null}];
    if (c.nutri && metas.some(x => !x.t || !x.t.kcal)) return null;
    for (const meta of metas) {
      const g = meta.t ? cuadrar(ing, meta.t) : ing.map(y => redondo(y.al, y.g * c.comensales));
      const total = ing.reduce((s, y, i) => { const v = aporta(y.al, g[i]); return {kcal: s.kcal + v.kcal, p: s.p + v.p, h: s.h + v.h, g: s.g + v.g}; }, {kcal: 0, p: 0, h: 0, g: 0});
      const t = lleva(g);
      let d = null;
      if (meta.t) {
        d = resta(total, meta.t);
        if (Math.abs(d.kcal) > Math.max(25, meta.t.kcal * 0.08) || error(d) > Math.max(110, meta.t.kcal * 0.45)) return null;
        if (Math.abs(d.kcal) > Math.max(20, meta.t.kcal * 0.05) || error(d) > Math.max(70, meta.t.kcal * 0.25)) out.ancho = true;
        out.nota = Math.max(out.nota, error(d) / Math.max(100, meta.t.kcal));
        ['kcal', 'p', 'h', 'g'].forEach(j => { out.dif[j] += d[j]; });
      }
      if (meta.n) out.raciones.push({n: meta.n, cant: t, kcal: String(Math.round(total.kcal)), p: String(uno(total.p)), h: String(uno(total.h)), g: String(uno(total.g))});
      else out.ingredientes = t;
      out.por[meta.n] = {texto: t, dif: d};
      ing.forEach((y, i) => sumar(y.al, g[i]));
    }
    antes.forEach(q => q.partes.forEach(y => { if (y.al && y.g) sumar(y.al, -y.g); }));
    return out;
  }
  // Un plato de la base, leído una sola vez. En casas sin gluten o sin lactosa se usan las versiones que sí pueden tomar
  const VERSION = {gluten: [[/^pan( |$)|^biscotes/, 'pan sin gluten'], [/^pasta|^fideos/, 'pasta sin gluten'], [/^avena$/, 'avena sin gluten']], lactosa: [[/^leche (semi|desn|entera)/, 'leche sin lactosa'], [/^yogur/, 'yogur sin lactosa'], [/^queso (fresco|tierno|havarti)$/, 'queso sin lactosa']]};
  function ficha(c, base) {
    if (c.hechos[base.plato]) return c.hechos[base.plato];
    let ing = partir(c, base.ingredientes), cambia = [];
    ['gluten', 'lactosa'].forEach(e => { if (c.etiq[e]) ing = ing.map(y => {
      const v = y.al && y.al.motivo && VERSION[e].find(z => z[0].test(pl(y.al.n))), x = v && c.al.find(z => pl(z.n) === v[1] && !z.veto);
      if (x) { if (!cambia.includes('sin ' + e)) cambia.push('sin ' + e); return {al: x, g: y.g, texto: y.g + ' g de ' + x.n}; }
      return y;
    }); });
    const plato = base.plato + (cambia.length ? ' (' + cambia.join(' y ') + ')' : ''), texto = cambia.length ? ing.map(y => y.texto).join(', ') : base.ingredientes;
    let bien = ing.length && ing.every(y => y.al && y.g && !y.al.veto);
    if (bien) { const v = revisarPlato(c, {plato: base.plato, ingredientes: texto, receta: base.receta}); bien = !v.malo.length && !v.duda.length; }
    return (c.hechos[base.plato] = {ing: bien ? ing : null, plato: plato});
  }
  function cuadrar(ing, meta) {
    const clase = y => { if (ligera(y.al)) return ''; const v = [['p', 4 * y.al.p], ['h', 4 * y.al.h], ['g', 9 * y.al.g]].sort((a, b) => b[1] - a[1]); return /proteina|fiambre|lacteo/.test(pl(y.al.grupos.join(' '))) ? 'p' : v[0][0]; };
    const cl = ing.map(clase), W = {p: 4, h: 4, g: 9}, x = {p: 1, h: 1, g: 1}, fijo = ing.map((y, i) => cl[i] ? null : y.g);
    const ajustar = () => {
      let mueve = 1;
      for (let v = 0; v < 80 && mueve > 0.002; v++) { mueve = 0; ['p', 'h', 'g'].forEach(k => {
        if (!ing.some((_, i) => cl[i] === k && fijo[i] === null)) return;
        let ab = 0, aa = 0;
        ['p', 'h', 'g'].forEach(j => {
          let a = 0, resto = meta[j];
          ing.forEach((y, i) => { const u = y.al[j] / 100; if (fijo[i] !== null) resto -= u * fijo[i]; else if (cl[i] === k) a += u * y.g; else resto -= u * y.g * x[cl[i]]; });
          ab += W[j] * W[j] * a * resto; aa += W[j] * W[j] * a * a;
        });
        const antes = x[k];
        x[k] = Math.min(1.9, Math.max(0.4, aa ? ab / aa : 1)); mueve = Math.max(mueve, Math.abs(x[k] - antes));
      }); }
    };
    ajustar();
    ing.forEach((y, i) => { if (y.al.enteros && fijo[i] === null) fijo[i] = redondo(y.al, y.g * x[cl[i]]); });
    ajustar();
    return ing.map((y, i) => fijo[i] !== null ? (y.al.enteros ? fijo[i] : redondo(y.al, fijo[i])) : redondo(y.al, y.g * x[cl[i]]));
  }
  function opcionesPlato(c, m, evitar) {
    const mezcla = t => Array.from(pl(t + m.plato)).reduce((h, l) => (h * 31 + l.charCodeAt(0)) % 9973, 7); // para que no salgan siempre los mismos primero
    const no = (evitar || []).map(pl);
    return c.platos.filter(b => String(b.comidas || '').split(',').some(y => pl(y) === pl(m.comida) || (pl(y) === 'almuerzo' && pl(m.comida) === 'comida')) && !no.includes(pl(b.plato)))
      .map(b => ({a: b.plato, e: b.emoji, r: cambiarPlato(c, m, b.plato)})).filter(o => o.r).sort((o, q) => Math.round(o.r.nota * 12) - Math.round(q.r.nota * 12) || mezcla(o.a) - mezcla(q.a));
  }

  // ---- Lista de la compra: se recalcula al mostrarla, sin tocar las filas originales ----
  function compra(c, filas, ajustes) { // ajustes: {alimento: gramos de más o de menos}
    const usados = {};
    const out = filas.map(f => {
      const x = buscar(c, f.producto), d = x && !usados[x.n] ? ajustes[x.n] : 0;
      if (!x || !(x.n in ajustes) || usados[x.n]) return f.cantidad === '0' ? null : f;
      usados[x.n] = true;
      if (Math.abs(d) < 3) return f.cantidad === '0' ? null : f;
      if (f.cantidad === '0' && /^aceite /.test(pl(x.n)) && d < 100) return null; // unos gramos más de aceite no se compran
      if (f.cantidad === '0') return d > 0 ? Object.assign({}, f, {cantidad: cuanto(x, d, x.ud >= 60 && /^fruta/i.test(f.seccion || ''))}) : null;
      const q = leer(c, f.cantidad + (/\d\s*$/.test(f.cantidad) ? ' ud ' : ' ') + x.n), limpia = f.cantidad.replace(/\([^)]*\)/g, '').trim();
      if (!q.g || q.al !== x || !/^\d+(?:[.,]\d+)?\s*(kg|g|gr|gramos|ml|l|litros?|uds?\.?|unidades|)$/i.test(limpia)) return d > 0 ? Object.assign({}, f, {cantidad: (f.cantidad + ' + ' + cuanto(x, d, false)).trim()}) : f;
      const g = q.g + d;
      if (g <= Math.max(8, q.g * 0.04)) return f.ok ? f : null;
      return Object.assign({}, f, {cantidad: cuanto(x, g, q.porUd)});
    }).filter(Boolean);
    return out;
  }
  function cuanto(x, g, uds) {
    if (uds && x.ud) return String(Math.max(1, Math.ceil(g / x.ud - 0.15)));
    const r = Math.ceil(g / 10) * 10, l = /leche|bebida/.test(pl(x.n));
    return r >= 1000 ? String(Math.ceil(r / 100) / 10).replace('.', ',') + (l ? ' l' : ' kg') : r + (l ? ' ml' : ' g');
  }
  return {marcar: marcar, noVale: noVale, buscarSup: buscarSup, suplemento: suplemento, claveVisto: claveVisto, detallar: detallar, mezcla: mezcla, enLista: enLista, revisarSuplemento: revisarSuplemento, preparar: preparar, claveOk: claveOk, trozos: trozos, revisarPlato: revisarPlato, revisarProducto: revisarProducto, vetadoEnTexto: vetadoEnTexto, permitidos: permitidos, partes: partes, partir: partir, leer: leer, buscar: buscar, cambiarAlimento: cambiarAlimento, opcionesAlimento: opcionesAlimento, directasAlimento: directasAlimento, directasPlato: directasPlato, cambiarPlato: cambiarPlato, opcionesPlato: opcionesPlato, compra: compra};
})();


// ---------- Botones «Sustituir» del menú ----------
let ctxS = null, pidiendo = null;
// Los platos para cambiar llegan aparte, en segundo plano, para que la app abra rápido
function cargarPlatos() {
  if (S.platos) return Promise.resolve();
  return pidiendo = pidiendo || pedir({a: 'platos'}).then(r => { S.platos = r.platos.map(([plato, emoji, comidas, minutos, ingredientes, receta]) => ({plato, emoji, comidas, minutos, ingredientes, receta})); }).finally(() => { pidiendo = null; });
}
const opinados = v => (S.d.opiniones || []).filter(x => x[1] === v).map(x => x[0]);
const vetosCasa = () => S.hist ? null : contextoCasa(); // qué está bloqueado en esta casa y qué hay que mirar en la etiqueta
function contextoCasa() {
  const d = S.d.sustituir;
  if (!d) return null;
  if (!ctxS || ctxS.d !== d || ctxS.casa !== S.d.casa || ctxS.platos !== S.platos || ctxS.op !== S.d.opiniones) ctxS = {d, casa: S.d.casa, platos: S.platos, op: S.d.opiniones, c: SUST.preparar({...d, platos: S.platos || [], habituales: [...(S.d.casa.platos || []), ...trocear(S.d.casa.preferidos), ...opinados('si')], comen: S.d.semanas.flatMap(s => s.dias.flat().flatMap(m => [m.ingredientes, ...(m.raciones || []).map(r => r.cant)])).filter(Boolean), personas: S.d.casa.personas, no_comen: S.d.casa.no_comen, nutri: nutri()})};
  return ctxS.c;
}
function sustContexto() { const c = vetosCasa(); return c && c.motivo !== 'no' ? c : null; }
const sinTilde = t => String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const bonito = e => (ALERGIAS.find(a => sinTilde(a) === e) || e).toLowerCase();
const notaEtiqueta = l => l.length ? `<p class="eti">🏷️ Mira la etiqueta: ${esc(l.join('; '))}</p>` : '';
function etiquetasDe(m) { // «galletas: que no lleven frutos secos, sésamo»
  const c = vetosCasa(), por = {};
  if (c && !m.revision && !(m.revisar && m.revisar.alergia)) SUST.revisarPlato(c, m).etiqueta.forEach(x => { const [n, e] = x.split(': '); (por[n] = por[n] || []).push(bonito(e)); });
  return notaEtiqueta(Object.keys(por).map(n => `${n}, sin ${por[n].join(' ni ')}`));
}
const textoRevision = () => `<p class="veto duda">Esta comida no encaja con ${sois('lo que comes', 'lo que coméis')}. Elige otra y entra en tu menú al momento.</p>`;
// Mientras escribe, ve qué se bloquea y qué no se reconoce
let BASE = [];
function estadoVeto(texto, alergia) {
  const alimentos = S.d?.sustituir?.alimentos || CONFIG.base || BASE;
  if (!alimentos.length || !texto.trim()) return '';
  const c = SUST.preparar({alimentos, platos: [], vetos: S.d?.sustituir?.vetos || [], personas: alergia ? [{alergias: texto}] : [], no_comen: alergia ? '' : texto, permiso: '', nutri: false});
  return resumenVeto(c, alergia);
}
function resumenVeto(c, alergia) {
  const l = c.al.filter(x => x.motivo), v = l.filter(x => !x.basico), n = (v.length ? v : l).slice(0, 3).map(x => x.n);
  return (l.length ? `<p class="veto">🛡️ ${l.length === 1 ? `Bloqueado: ${esc(n[0])}.` : `Bloqueados ${l.length} alimentos, como ${esc(n.length > 1 ? n.slice(0, -1).join(', ') + ' y ' + n[n.length - 1] : n[0])}.`}</p>` : '')
    + (c.raros.length ? `<p class="veto duda">⏳ No reconozco ${esc(c.raros.map(x => x.startsWith('salud: ') ? 'la alergia que cuentas en salud' : `«${x}»`).join(', '))}. Lo reviso yo y, mientras tanto, no verás tus platos.</p>` : '')
    + (!alergia && c.rarosGusto.length ? `<p class="veto duda">No reconozco ${esc(c.rarosGusto.map(x => `«${x}»`).join(', '))}. Prueba con otro nombre, o lo miro yo antes de tu próximo menú.</p>` : '');
}
const esLibre = m => /^(libre|fuera de casa)/i.test(m.plato);
const cambiable = m => { const c = sustContexto(); return !!c && !c.motivo && !esLibre(m) && (!!m.revision || !!m.ingredientes || (m.raciones || []).some(r => r.cant) || !!m.meta); };
// Los genéricos («verduras variadas») dicen qué llevan, sin lo que no le gusta. La mezcla cambia cada semana
const turnoSemana = () => Math.floor(Date.parse(semanaVista()?.lunes || hoyISO()) / 6048e5);
const conLoQueLleva = t => { const c = contextoCasa(); return c ? SUST.detallar(c, t, turnoSemana()) : t; };
const queVerduras = m => { // en la tarjeta, sin abrir la receta: qué lleva la «parrillada de verduras» o la «ensalada»
  const c = contextoCasa(); if (!c || m.revision || esLibre(m) || !(m.ingredientes || (m.raciones || []).some(r => r.cant))) return '';
  const q = SUST.partes(c, m), y = (q.find(x => x.n === S.persona) || q[0])?.partes || [], hay = y.filter(x => x.al).map(x => x.al.n);
  const l = y.filter(x => x.al && !/\((?![^)]*\d)/.test(x.texto)).flatMap(x => SUST.mezcla(x.al, turnoSemana(), hay));
  return l.length ? `<small class="conque">🥬 ${esc(SUST.enLista([...new Set(l)]))}</small>` : '';
};
const llevaGenerico = p => { const c = contextoCasa(), l = c && !/\(/.test(p) ? SUST.mezcla(SUST.buscar(c, p), turnoSemana()) : []; return l.length ? `<em class="lleva">Lleva ${esc(SUST.enLista(l))}</em>` : ''; };
function listaSustituible(m, lista) { // los ingredientes: se toca uno y salen sus opciones
  const c = sustContexto(), limpia = (sePuede(m) && mesaDe(m).cambiada ? textoMesa(m, m.ingredientes).split(/,(?!\d)/) : lista).map(x => x.trim()).filter(Boolean);
  const normal = limpia.length ? `<ul>${limpia.map(x => `<li>${esc(conLoQueLleva(x))}</li>`).join('')}</ul>` : '';
  if (m.revision) return c && c.motivo ? '<p class="veto duda">⏳ Estoy revisando lo que has escrito en alergias. En cuanto lo tenga, verás tu menú.</p>' : textoRevision();
  if (!c || c.motivo || esLibre(m)) return normal + etiquetasDe(m);
  const q = SUST.partes(c, m), mias = (q.find(x => x.n === S.persona) || q[0]).partes, grupos = new Set();
  const puede = y => y.al && (y.g || !nutri()) && c.al.some(z => z !== y.al && !z.veto && z.grupos.some(g => g !== 'Básico' && y.al.grupos.includes(g))) && !grupos.has(y.al.n) && grupos.add(y.al.n);
  const hay = mias.filter(y => y.al).map(y => y.al.n), dentro = y => { const l = !y.al || /\((?![^)]*\d)/.test(y.texto) ? [] : SUST.mezcla(y.al, turnoSemana(), hay); return l.length ? `<small class="lleva">${esc(SUST.enLista(l))}</small>` : ''; }, malo = y => m.revisar && y.al && m.revisar.que.includes(y.al.n) ? ' class="malo"' : '';
  const filas = mias.length ? `<ul class="partes">${mias.map(y => puede(y) ? `<li${malo(y)}><button data-de="${esc(y.al.n)}" aria-label="Sustituir ${esc(paraLaMesa(m, y))}"><span><span>${esc(paraLaMesa(m, y))}</span>${dentro(y)}</span><i>🔄</i></button></li>` : `<li${malo(y)}><span>${esc(paraLaMesa(m, y))}${dentro(y)}</span></li>`).join('')}</ul>` : normal;
  return (grupos.size ? '<p class="toca">Toca un alimento para sustituirlo</p>' : '') + filas + etiquetasDe(m);
}
const avisoCambio = m => !m.cambio ? '' : `<div class="cambiado"><p>🔁 ${esc(m.cambio)}${/^Plato: /.test(m.cambio) || !m.receta ? '' : '<br><small>La receta sigue nombrando el alimento original.</small>'}</p>${S.hist || !S.d.sustituir ? '' : '<button data-volver>↩️ Volver al original</button>'}</div>`;

function activarSustituir(dia) {
  $$('#grande [data-de]').forEach(b => b.onclick = () => abrirOpciones(dia[b.closest('[data-m]').dataset.m], b.dataset.de, b.querySelector('span span').textContent));
  $$('#grande [data-entero]').forEach(b => b.onclick = e => { e.preventDefault(); e.stopPropagation(); abrirOpciones(dia[b.dataset.entero]); }); // va dentro de la tarjeta: no la abre ni la cierra
  $$('#grande [data-volver]').forEach(b => b.onclick = () => conBoton(b, () => aplicarCambio(dia[b.closest('[data-m]').dataset.m], {volver: true}, 'Listo, vuelve a ser el original.')));
}
async function aplicarCambio(m, que, texto) {
  const sem = semanaVista(), f = fechaDe(sem.lunes, S.dia), y = scrollY;
  recibir(await pedir({a: 'sustituir', semana: sem.lunes, dia: (f.getUTCDay() + 6) % 7 + 1, comida: m.comida, plato: m.plato, ...que}));
  cerrarVentana();
  if (S.vista === 'menu' && $('#grande') && !S.hist) { S.abierta = m.comida; verMenu(); scrollTo(0, y); }
  toast(texto, true);
}
function diferencia(d) { // qué cambia en calorías y macros, sin decimales que no aportan
  if (!nutri() || !d) return 'Cantidad equivalente';
  const v = [['kcal', 'kcal', 10], ['p', 'g prot.', 2], ['h', 'g hidr.', 2], ['g', 'g grasa', 2]].map(([k, t, min]) => { const x = Math.round(d[k]); return Math.abs(x) >= min ? `${x > 0 ? '+' : '−'}${Math.abs(x)} ${t}` : ''; }).filter(Boolean);
  return v.length ? (Math.abs(Math.round(d.kcal)) < 10 ? 'Mismas kcal, ' : '') + v.join(', ') : 'Mismas kcal y macros';
}
async function abrirOpciones(m, de, texto) { // 3 opciones a la vista; un toque y queda cambiado
  const titulo = `<h2>${de ? `En lugar de <em>${esc(texto)}</em>` : `Otra opción para <em>${/^(media|merienda|cena|comida)/i.test(m.comida) ? 'la' : 'el'} ${esc(m.comida.toLowerCase())}</em>`}</h2>`;
  if (!de && !S.platos) {
    const v = ventana(titulo + '<p class="buscando">Buscando platos que te cuadren…</p>');
    try { await cargarPlatos(); } catch (e) { if (v.open) v.close(); return toast(e.message); }
    if (!v.open || !v.querySelector('.buscando')) return;
  }
  const c = sustContexto(), semana = [...semanaVista().dias.flat().map(x => x.plato), ...opinados('no')], l = !c ? [] : de ? SUST.directasAlimento(c, m, de) : SUST.directasPlato(c, m, semana), clave = (m.raciones || []).some(r => r.n === S.persona) ? S.persona : '';
  const pintarLista = hasta => {
    const v = ventana(`${titulo}
    ${l.length ? `<p>Toca una y ${de ? 'la cantidad' : 'las cantidades'} y la compra se ajustan solas.${nutri() && S.d.casa.personas.length > 1 ? ' Cambia para todos, cada uno con su cantidad.' : ''}</p>
    <div class="opciones">${l.slice(0, hasta).map((o, i) => { const p = o.r.por[clave] || Object.values(o.r.por)[0]; return `<button data-i="${i}"><i>${esc(o.e || '🍽️')}</i><span><b>${esc(de ? textoMesa(m, p.texto) : o.r.plato)}</b>${de ? '' : `<small>${esc(conLoQueLleva(textoMesa(m, p.texto)))}</small>`}<small class="dif">${esc(diferencia(p.dif))}</small>${etiquetasDe({plato: '', ingredientes: de ? o.a : p.texto, raciones: []})}</span></button>`; }).join('')}</div>
    ${l.length > hasta ? '<button class="boton claro" id="masop">Ver otras opciones</button>' : ''}` : `<p>${de ? 'Ningún otro alimento cuadra con tus cantidades. Puedes sustituir la comida entera.' : 'No hay otro plato que cuadre con tus cantidades.'}</p>${de ? '<button class="boton" id="entera">Sustituir la comida entera</button>' : ''}`}`);
    v.querySelectorAll('[data-i]').forEach(b => b.onclick = () => conBoton(b, () => aplicarCambio(m, de ? {de, a_cual: l[b.dataset.i].a} : {receta: l[b.dataset.i].a}, 'Cambiado. La compra también está al día.')));
    const mas = v.querySelector('#masop'), en = v.querySelector('#entera');
    if (mas) mas.onclick = () => pintarLista(l.length);
    if (en) en.onclick = () => abrirOpciones(m);
  };
  pintarLista(3);
}
// Ventana que sube desde abajo. La usan los cambios, la ayuda y las novedades
function ventana(html, clase = '') {
  let v = document.querySelector('#ventana');
  if (!v) {
    v = document.createElement('dialog'); v.id = 'ventana';
    v.onclick = e => { if (e.target === v) v.close(); };
    v.onclose = () => { v.innerHTML = ''; if (v.alCerrar) { const f = v.alCerrar; v.alCerrar = null; f(); } };
    document.body.append(v);
  }
  v.className = clase;
  v.innerHTML = `<div class="dentroV"><button class="cierra" aria-label="Cerrar">✕</button>${html}</div>`;
  v.querySelector('.cierra').onclick = () => v.close();
  if (!v.open) v.showModal();
  v.querySelector('.dentroV').scrollTop = 0;
  return v;
}
function cerrarVentana() { const v = document.querySelector('#ventana'); if (v && v.open) v.close(); }
