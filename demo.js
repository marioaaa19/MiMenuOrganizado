// CASA DE EJEMPLO para grabar vídeos y probar (abre la web con ?demo). Aquí no hay datos de nadie.
window.responderDemo = (() => {
  const M = (plato, emoji, minutos, ingredientes, receta) => ({plato, emoji, minutos: String(minutos), ingredientes, receta});
  const semana = [
    [M('Tostada con tomate y aceite', '🍅', 5, '3 rebanadas de pan, 1 tomate, aceite de oliva', 'Tuesta el pan. Ralla el tomate por encima y termina con aceite y sal.'),
     M('Lentejas con verduras', '🍲', 40, '250 g de lentejas, 2 zanahorias, 1 cebolla, 1 patata', 'Sofríe la cebolla y la zanahoria. Añade las lentejas y la patata, cubre de agua y cuece 35 minutos. Guarda una ración para el miércoles.'),
     M('Tortilla de patatas', '🥔', 30, '5 huevos, 3 patatas, media cebolla', 'Fríe la patata y la cebolla a fuego suave. Mezcla con el huevo y cuaja 3 minutos por cada lado.')],
    [M('Yogur con fruta', '🍓', 5, '3 yogures, 200 g de fresas', 'Trocea la fruta y mézclala con el yogur.'),
     M('Pollo al horno con patatas', '🍗', 60, '6 contramuslos, 4 patatas, 1 limón', 'Coloca todo en la bandeja con sal, limón y aceite. Hornea 50 minutos a 190 grados.'),
     M('Crema de calabacín', '🥣', 25, '3 calabacines, 1 patata, 40 g de queso crema', 'Cuece la verdura 18 minutos y tritura con el queso.')],
    [M('Avena con plátano', '🍌', 8, '120 g de avena, 500 ml de leche, 2 plátanos', 'Calienta la avena con la leche 5 minutos y añade el plátano.'),
     M('Ensalada de lentejas', '🥗', 10, '300 g de lentejas cocidas, 1 tomate, 1 pimiento', 'Escurre las lentejas, pica la verdura y aliña con aceite y vinagre.'),
     M('Salmón a la plancha', '🐟', 15, '3 lomos de salmón, 1 brócoli', 'Haz el salmón 4 minutos por lado. Acompaña con el brócoli cocido.')],
    [M('Tostada con aguacate', '🥑', 5, '3 rebanadas de pan, 1 aguacate', 'Tuesta el pan y aplasta el aguacate por encima.'),
     M('Macarrones con tomate', '🍝', 20, '300 g de macarrones, 400 g de tomate triturado, queso rallado', 'Cuece la pasta. Calienta el tomate con aceite y orégano, mezcla y añade el queso.'),
     M('Revuelto de champiñones', '🍄', 15, '250 g de champiñones, 5 huevos', 'Saltea los champiñones, añade el huevo y remueve hasta que cuaje.')],
    [M('Yogur con fruta', '🫐', 5, '3 yogures, 1 puñado de arándanos', 'Mezcla la fruta con el yogur.'),
     M('Arroz con verduras', '🍚', 35, '300 g de arroz, 1 pimiento, 1 calabacín', 'Sofríe la verdura, añade el arroz y el doble de agua. Cuece 18 minutos.'),
     M('Fuera de casa', '🍽️', '', '', '')],
    [M('Tortitas de avena', '🥞', 15, '2 huevos, 1 plátano, 80 g de avena', 'Tritura todo y haz las tortitas en la sartén, 2 minutos por lado.'),
     M('Paella de pollo', '🥘', 50, '350 g de arroz, 400 g de pollo, 100 g de judías verdes', 'Dora el pollo, sofríe la verdura, añade el arroz y el caldo. Cuece 18 minutos y deja reposar.'),
     M('Pizza casera', '🍕', 25, '1 base de pizza, 100 g de tomate triturado, 125 g de mozzarella', 'Cubre la base con tomate y queso. Hornea 12 minutos a 220 grados.')],
    [M('Huevos revueltos', '🍳', 8, '5 huevos, 3 rebanadas de pan', 'Bate los huevos y cuájalos a fuego suave. Sirve con pan.'),
     M('Merluza en salsa verde', '🐟', 25, '4 lomos de merluza, 2 ajos, perejil', 'Dora el ajo, añade la merluza y un poco de caldo. Cuece 8 minutos y espolvorea perejil.'),
     M('Sopa de fideos', '🍜', 15, '1 l de caldo de pollo, 100 g de fideos', 'Hierve el caldo, añade los fideos y cuece 5 minutos.')]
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
      personas: [{nombre: 'Laura', edad: '38', genero: 'Mujer', peso: '63', altura: '165', alergias: ''}, {nombre: 'Marcos', edad: '40', genero: 'Hombre', peso: '81', altura: '178', alergias: ''}, {nombre: 'Lola', edad: '8', genero: 'Mujer', peso: '27', altura: '128', alergias: 'Frutos secos'}],
      platos: ['Tortilla de patatas', 'Lentejas con verduras', 'Macarrones con tomate', 'Pizza casera']}
  };
  // Actividades, ejercicios y una rutina de ejemplo, iguales que los de la hoja
  const ACT = [["Fuerza","🏋️","Gimnasio",[["",4],["Máquinas o pesas, 8 a 15 repeticiones",3.5],["Con sentadilla o peso muerto",5],["Muy pesado, esfuerzo alto",6]]],["Crossfit / funcional","🔥","Gimnasio",[["",8]]],["Circuito","⏱️","Gimnasio",[["Suave",3.5],["Moderado",5],["Intenso, con kettlebells",7.5]]],["HIIT","⚡","Gimnasio",[["Moderado",7],["Muy intenso, con burpees",11]]],["Calistenia","🤸","Gimnasio",[["Suave",2.8],["Moderada",3.8],["Intensa",7.5]]],["Elíptica","🏃","Gimnasio",[["Moderada",5],["Intensa",9]]],["Máquina de escaleras","🪜","Gimnasio",[["",9.3]]],["Remo en máquina","🚣","Gimnasio",[["Suave, menos de 100 W",5],["Medio, 100 a 149 W",7.5],["Fuerte, 150 a 199 W",11]]],["Comba","🪢","Gimnasio",[["Lenta",8.3],["Ritmo medio",11.8],["Rápida",12.3]]],["Cardio ligero","🚶","Andar y correr",[["",4.5]]],["Cardio moderado","🏃","Andar y correr",[["",7]]],["Andar","🚶","Andar y correr",[["Paseo, 4 km/h",3],["Normal, 5 km/h",3.8],["Rápido, 6 km/h",4.8],["Muy rápido, 7 km/h",5.5],["Cuesta arriba, a buen paso",7]]],["Senderismo","🥾","Andar y correr",[["Campo, sin mochila",5.3],["Con mochila de día",7.8]]],["Marcha nórdica","🥢","Andar y correr",[["",5.3]]],["Correr","🏃","Andar y correr",[["Trote, 6,5 km/h",6.5],["8 km/h (7:30 min/km)",8.5],["10 km/h (6:00 min/km)",9.3],["11 km/h (5:20 min/km)",11],["13 km/h (4:40 min/km)",12]]],["Bici","🚴","Bici",[["Paseo, 9 km/h",3.5],["Suave, 15 km/h",5.8],["Normal, 16 a 19 km/h",6.8],["Rápido, 20 a 22 km/h",8],["Muy rápido, 23 a 26 km/h",10]]],["Bici de montaña","🚵","Bici",[["",8.5]]],["Bici eléctrica","🚲","Bici",[["Con mucha ayuda",4],["Con poca ayuda",6]]],["Bici estática","🚴","Bici",[["Suave, 50 W",4],["Media, 90 a 100 W",6],["Fuerte, 126 a 150 W",8]]],["Ciclo indoor","🚴","Bici",[["Clase de spinning",9]]],["Pádel","🎾","Raqueta",[["",6],["Partido tranquilo",4.5],["Partido muy intenso",8]]],["Tenis","🎾","Raqueta",[["Dobles",4.5],["Moderado",6.8],["Competición",8]]],["Squash","🎾","Raqueta",[["",7.3]]],["Tenis de mesa","🏓","Raqueta",[["",4]]],["Fútbol","⚽","Equipo",[["Pachanga",7],["Partido de competición",9.5]]],["Baloncesto","🏀","Equipo",[["Tiros a canasta",5],["Partido",8]]],["Balonmano","🤾","Equipo",[["",8]]],["Voleibol","🏐","Equipo",[["Por diversión",3],["Competición",6],["Playa",8]]],["Natación","🏊","Agua",[["Crol suave",5.8],["Crol medio",8],["Crol rápido",10.5],["Braza suave",5.3],["Espalda suave",4.8]]],["Aquagym","💦","Agua",[["",5.5]]],["Kayak","🛶","Agua",[["",5]]],["Paddle surf","🏄","Agua",[["",6.5]]],["Yoga","🧘","Clases y baile",[["",3],["Hatha, suave",2.3],["Saludos al sol",3.5],["Power yoga",4]]],["Pilates","🤸","Clases y baile",[["Suelo, suave",1.8],["General",2.8]]],["Estiramientos","🙆","Clases y baile",[["",2.3]]],["Zumba","💃","Clases y baile",[["En clase",6.5],["En casa, con vídeo",5.5]]],["Aeróbic","🤾","Clases y baile",[["Bajo impacto",4.8],["Alto impacto",8]]],["Step","🪜","Clases y baile",[["",7.3]]],["Baile","💃","Clases y baile",[["Lento, de salón",3],["Salsa",4.8],["Flamenco",8.5]]],["Boxeo","🥊","Otros",[["Saco",5.8],["Con compañero",7.8]]],["Kickboxing","🥋","Otros",[["",7.3]]],["Artes marciales","🥋","Otros",[["Aprendiendo, suave",5.3],["Ritmo medio",10.3]]],["Escalada","🧗","Otros",[["Fácil o media",5.8],["Búlder",8.8]]],["Patinaje","🛼","Otros",[["",7]]],["Esquí o snow","⛷️","Otros",[["Suave",4.3],["Moderado",6.3]]],["Golf","⛳","Otros",[["",4.5]]],["Equitación","🐎","Otros",[["",5.5]]]];
  const EJ = [["Sentadilla con barra","Pierna","Barra","Sentadilla","Barra sobre la espalda y pies a la anchura de los hombros. Baja como si te sentaras y sube empujando el suelo.","Que las rodillas se vayan hacia dentro."],["Sentadilla goblet","Pierna","Mancuerna","Sentadilla","Mancuerna pegada al pecho. Baja con la espalda recta y los codos por dentro de las rodillas.","Levantar los talones."],["Sentadilla sin peso","Pierna","Sin material","Sentadilla","Brazos al frente. Baja hasta donde controles y sube despacio.","Redondear la espalda."],["Prensa de piernas","Pierna","Máquina","Prensa","Espalda y cadera pegadas al respaldo. Baja la plataforma con control y empuja sin bloquear las rodillas.","Despegar la cadera del asiento."],["Zancada","Pierna","Mancuernas","Zancada","Da un paso largo y baja la rodilla de atrás hacia el suelo. Las repeticiones son por pierna.","Dar pasos tan cortos que se levante el talón."],["Sentadilla búlgara","Pierna","Mancuernas","Zancada","Pie de atrás sobre un banco. Baja recto y sube con la pierna de delante. Repeticiones por pierna.","Empujar con la pierna de atrás."],["Subida al cajón","Pierna","Cajón","Subida al cajón","Apoya todo el pie en el cajón y sube sin impulsarte con el de abajo. Repeticiones por pierna.","Usar un cajón demasiado alto."],["Extensión de rodilla","Pierna","Máquina","Extensión de rodilla","Estira las rodillas, aguanta un segundo arriba y baja despacio.","Dar tirones para subir."],["Curl femoral","Pierna","Máquina","Curl femoral","Lleva los talones hacia el glúteo y vuelve despacio.","Levantar la cadera del banco."],["Peso muerto","Pierna","Barra","Bisagra","Barra pegada a las piernas y espalda recta. Empuja el suelo y termina de pie.","Tirar con la espalda redondeada."],["Peso muerto rumano","Pierna","Barra o mancuernas","Bisagra","Rodillas casi fijas. Lleva la cadera atrás hasta notar tirar la parte de atrás del muslo y vuelve.","Bajar doblando la espalda."],["Gemelos de pie","Pierna","Máquina o mancuernas","Gemelos","Sube a las puntas, aguanta un segundo y baja del todo.","Rebotar abajo."],["Hip thrust","Glúteo","Barra","Puente de glúteo","Espalda en el banco y barra sobre la cadera. Sube apretando el glúteo hasta quedar en línea.","Arquear la espalda arriba."],["Puente de glúteo","Glúteo","Sin material","Puente de glúteo","Tumbado boca arriba, sube la cadera apretando el glúteo y baja despacio.","Empujar con la zona lumbar."],["Abducción de cadera","Glúteo","Máquina o goma","Abducción","Separa la pierna hacia fuera sin mover el cuerpo y vuelve despacio.","Inclinar el tronco para ayudarte."],["Balanceo con kettlebell","Glúteo","Kettlebell","Bisagra","Lanza la pesa con un golpe de cadera, no con los brazos.","Convertirlo en una sentadilla."],["Press de banca","Pecho","Barra","Press tumbado","Hombros atrás y pies firmes. Baja la barra al pecho y empuja.","Rebotar la barra en el pecho."],["Press con mancuernas","Pecho","Mancuernas","Press tumbado","Baja las mancuernas a los lados del pecho y súbelas juntándolas.","Abrir los codos del todo."],["Press inclinado con mancuernas","Pecho","Mancuernas","Press inclinado","Banco a unos 30 grados. Baja con control y empuja hacia arriba.","Poner el banco demasiado vertical."],["Press de pecho en máquina","Pecho","Máquina","Empuje de pie","Ajusta el asiento para que las asas queden a la altura del pecho y empuja.","Subir los hombros hacia las orejas."],["Aperturas en polea","Pecho","Polea","Aperturas","Codos algo doblados. Junta las manos delante del pecho y vuelve despacio.","Doblar y estirar los codos."],["Flexiones","Pecho","Sin material","Flexiones","Cuerpo en línea recta. Baja el pecho cerca del suelo y empuja. Si cuesta, apoya las rodillas.","Dejar caer la cadera."],["Fondos en paralelas","Pecho","Paralelas","Fondos","Baja hasta que el codo quede a unos 90 grados y sube.","Bajar más de lo que aguante tu hombro."],["Dominadas","Espalda","Barra fija","Dominada","Cuelga con los brazos estirados y sube llevando los codos hacia las costillas. Usa una goma si te hace falta.","Balancear el cuerpo."],["Jalón al pecho","Espalda","Polea","Jalón","Saca pecho y lleva la barra hacia la clavícula. Sube despacio.","Echarte muy atrás para tirar."],["Remo con barra","Espalda","Barra","Remo inclinado","Tronco inclinado y espalda recta. Lleva la barra hacia el ombligo.","Subir el tronco en cada repetición."],["Remo con mancuerna","Espalda","Mancuerna","Remo inclinado","Apoya una mano en el banco y lleva la mancuerna hacia la cadera. Repeticiones por brazo.","Girar el tronco."],["Remo sentado en polea","Espalda","Polea","Remo sentado","Espalda recta. Lleva el agarre al abdomen y junta las escápulas.","Balancearte adelante y atrás."],["Remo invertido","Espalda","Barra o TRX","Remo invertido","Cuélgate bajo la barra con el cuerpo recto y lleva el pecho hacia ella.","Dejar caer la cadera."],["Face pull","Hombro","Polea","Face pull","Lleva la cuerda hacia la cara separando las manos.","Usar tanto peso que tires con la espalda."],["Press militar","Hombro","Barra","Press de hombro","De pie, abdomen y glúteo firmes. Empuja la barra por encima de la cabeza.","Arquear la espalda."],["Press de hombro con mancuernas","Hombro","Mancuernas","Press de hombro","Empieza con las mancuernas a la altura de las orejas y empuja hacia arriba.","Chocar las mancuernas arriba."],["Elevaciones laterales","Hombro","Mancuernas","Elevación lateral","Sube los brazos hasta la altura de los hombros, con los codos algo doblados.","Coger impulso con el cuerpo."],["Pájaros","Hombro","Mancuernas","Pájaros","Tronco inclinado. Abre los brazos hacia los lados y baja despacio.","Subir los hombros hacia las orejas."],["Curl de bíceps","Brazo","Mancuernas o barra","Curl de bíceps","Codos pegados al cuerpo. Sube el peso y baja en 2 o 3 segundos.","Balancear la espalda."],["Curl martillo","Brazo","Mancuernas","Curl de bíceps","Palmas mirándose durante todo el movimiento. Codos quietos.","Adelantar los codos."],["Extensión de tríceps en polea","Brazo","Polea","Extensión de tríceps","Codos pegados al cuerpo. Estira los brazos hacia abajo y vuelve despacio.","Separar los codos."],["Press francés","Brazo","Barra o mancuernas","Press francés","Tumbado, baja el peso hacia la frente doblando solo los codos y estira.","Abrir los codos."],["Plancha","Core","Sin material","Plancha","Apoya antebrazos y pies. Cuerpo recto, abdomen y glúteo apretados. Aguanta el tiempo.","Hundir la cadera."],["Encogimientos","Core","Sin material","Encogimientos","Sube solo los hombros del suelo, soltando el aire, y baja despacio.","Tirar del cuello con las manos."],["Elevación de piernas colgado","Core","Barra fija","Elevación de piernas","Colgado de la barra, sube las piernas sin balancearte. Con las rodillas dobladas es más fácil.","Coger impulso."],["Press Pallof","Core","Polea o goma","Empuje de pie","De lado a la polea, estira los brazos al frente sin dejar que te gire. Repeticiones por lado.","Girar el tronco."],["Bird dog","Core","Sin material","Bird dog","A cuatro patas, estira un brazo y la pierna contraria. Repeticiones por lado.","Arquear la espalda."],["Paseo del granjero","Core","Mancuernas o kettlebells","Paseo","Camina erguido con un peso en cada mano.","Encoger los hombros."],["Cinta o andar rápido","Calentamiento","Cinta","Paseo","Ritmo cómodo, que te deje hablar. Sirve para entrar en calor.","Empezar demasiado fuerte."],["Escaladores","Calentamiento","Sin material","Escaladores","En posición de plancha, lleva las rodillas al pecho de forma alterna.","Subir la cadera."]];
  const RUT = ["Torso y pierna, 4 días","Dos días de torso y dos de pierna. Cuando llegues al máximo de repeticiones en todas las series, sube un poco el peso.",{"1":["Torso A",[["Press de banca",4,"6-8",150],["Remo con barra",4,"6-8",150],["Press de hombro con mancuernas",3,"8-10",120],["Jalón al pecho",3,"8-12",90],["Curl de bíceps",2,"10-12",60],["Extensión de tríceps en polea",2,"10-12",60]]],"2":["Pierna A",[["Sentadilla con barra",4,"6-8",180],["Peso muerto rumano",3,"8-10",120],["Prensa de piernas",3,"10-12",120],["Curl femoral",3,"10-12",90],["Gemelos de pie",3,"12-15",60],["Plancha",3,"40 s",60]]],"4":["Torso B",[["Press inclinado con mancuernas",4,"8-10",120],["Dominadas",4,"6-10",150],["Remo sentado en polea",3,"10-12",90],["Elevaciones laterales",3,"12-15",60],["Curl martillo",2,"10-12",60],["Press francés",2,"10-12",60]]],"5":["Pierna B",[["Hip thrust",4,"8-10",120],["Sentadilla búlgara",3,"8-10",120],["Extensión de rodilla",3,"12-15",90],["Curl femoral",3,"12-15",90],["Gemelos de pie",3,"12-15",60],["Elevación de piernas colgado",3,"8-12",60]]]}];
  const DO = D;
  let n = 10, actual = D;
  D.tipo = 'Organizacion'; D.historial = []; D.pedido = false; D.opiniones = []; D.recordatorios = {publicado: true, menu: true, diario: false, peso: '', moviles: 0};
  Object.assign(D.config, {objetivos: ['Pérdida de grasa', 'Recomposición corporal', 'Mantenimiento', 'Ganancia muscular'],
    actividades: ACT.map(([nombre, emoji, grupo, esp]) => ({nombre, emoji, grupo, esp: esp.map(([n, met]) => ({nombre: n, met}))})),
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
    nombre: 'Clara', tipo: 'Nutricion', opiniones: [], recordatorios: {publicado: true, menu: true, diario: true, peso: 'Semanal', moviles: 0}, historial: [iso(dia(-7)), iso(dia(-14))],
    semanas: [{lunes: iso(dia(0)), nota: 'Vas muy bien con el agua. Esta semana, intenta no saltarte la merienda.', dias, totales: dias.map(suma), compra: D.semanas[0].compra.map(x => ({...x, id: 'n' + x.id}))}],
    despensa: [{id: '4', texto: 'Espinacas', cantidad: '200 g'}], observaciones: [{id: '5', texto: 'El sábado ceno fuera'}],
    casa: {nombre: 'Clara', whatsapp: '34600000001', email: '', supermercado: 'Mercadona', no_comen: 'Hígado', platos: ['Lentejas con verduras'], personas: [{nombre: 'Clara', edad: '34', genero: 'Mujer', peso: '64.2', altura: '167', actividad: 'Actividad moderada', objetivo: 'Pérdida de grasa', alergias: '', suplementos: '', ciclo: '', salud: ''}]},
    seguimiento: {
      comidas: cinco, personas: [{n: '1', nombre: 'Clara', ciclo: false, objetivo: 'Pérdida de grasa', peso: 64.2, tmb: 1355, geaf: 745, eta: 210, get: 2310, kcal: 1960, p: 128, h: 215, g: 65}],
      medidas: [67, 66.4, 66.5, 65.8, 65.3, 65.4, 64.9, 64.2].map((v, i) => ({n: '1', fecha: hace((7 - i) * 7 + 1), peso: String(v), grasa: String([29, 28.8, 28.7, 28.3, 28, 27.9, 27.6, 27.2][i]), musculo: ''})),
      diario: [1, 2, 3, 4, 5].map(k => ({n: '1', fecha: hace(k), hechas: k === 3 ? cinco.filter(c => c !== 'Merienda') : cinco, saltadas: k === 3 ? ['Merienda'] : [], fuera: '', agua: String([2, 2.25, 1.75, 2, 2.5][k - 1]), sueno: String([7.5, 7, 6.5, 8, 7][k - 1]), calidad: '7', energia: String([8, 7, 6, 8, 7][k - 1]), pasos: '8200', molestias: '', ciclo: ''})),
      entrenos: entrenosDe([[0, 'Fuerza', 50, 214], ...(semanaHoy ? [[1, 'Cardio ligero', 40, 193]] : []), ...pasados])
    }
  });
  // Organización enseña el aviso de servicio extra; Nutrición, el gimnasio ya activado
  Object.assign(DO, {gimnasio: {activo: false, pedido: false, precio: ''}, ejercicios: [], rutinas: [], marcas: []});
  const dias4 = Object.keys(RUT[2]).map(k => ({dia: Number(k), sesion: RUT[2][k][0], ejercicios: RUT[2][k][1].map(x => ({e: x[0], s: String(x[1]), r: x[2], d: String(x[3]), n: x[0] === 'Sentadilla con barra' ? 'Baja en 3 segundos' : ''}))}));
  const kilos = {'Press de banca': 35, 'Remo con barra': 32.5, 'Press de hombro con mancuernas': 10, 'Jalón al pecho': 37.5, 'Curl de bíceps': 7, 'Extensión de tríceps en polea': 15, 'Sentadilla con barra': 50, 'Peso muerto rumano': 45, 'Prensa de piernas': 90, 'Curl femoral': 25, 'Gemelos de pie': 40, 'Hip thrust': 60, 'Press inclinado con mancuernas': 12, 'Remo sentado en polea': 32.5, 'Sentadilla búlgara': 10, 'Extensión de rodilla': 27.5};
  const marcas = [];
  [28, 21, 14, 7].forEach((k, v) => dias4.forEach(d => { const f = iso(dia(d.dia - 1 - k)); d.ejercicios.forEach(x => { const kg = kilos[x.e], r = parseInt(x.r, 10); marcas.push({n: '1', fecha: f, e: x.e, id: '', series: Array(Number(x.s)).fill((kg ? kg + v * 2.5 : '') + 'x' + r).join(', ')}); }); }));
  Object.assign(N, {gimnasio: {activo: true, pedido: false, precio: ''}, rutinas: [{n: '1', nombre: 'Torso y pierna', nota: RUT[1], desde: iso(dia(-28)), dias: dias4}], marcas,
    ejercicios: EJ.map(([nombre, grupo, material, mov, como, evita]) => ({nombre, grupo, material, mov, como, evita, video: '', foto: ''}))});
  // Base de alimentos, platos de recambio y ayuda, iguales que los de la hoja
  const ALI = [["arroz","Guarnición","🍚","346","7.2","76","0.9","","","Nada","Nada","arroz blanco, arroz vaporizado, arroz basmati, arroz redondo, arroz largo","Despensa","AESAN 2022, mediana de 178 productos"],["arroz integral","Guarnición","🍚","348.5","7.8","72","2.5","","","Nada","Nada","","Despensa","AESAN 2022, mediana de 20 productos"],["pasta","Guarnición","🍝","349","12","70","1.7","","","Gluten","Huevo, Soja, Mostaza","macarrones, espaguetis, espagueti, tallarines, espirales, lacitos, pasta seca","Despensa","AESAN 2022, mediana de 39 productos"],["pasta integral","Guarnición","🍝","352","13.9","64.2","2.9","","","Gluten","Huevo, Soja, Mostaza","macarrones integrales, espaguetis integrales","Despensa","USDA SR28 20124"],["fideos","Guarnición","🍜","349","12","70","1.5","","","Gluten","Huevo, Soja, Mostaza","","Despensa","AESAN 2022, mediana de 9 productos"],["quinoa","Guarnición","🌾","368","14.1","57.2","6.1","","","Nada","Gluten","quinua","Despensa","USDA SR28 20035"],["cuscús","Guarnición","🌾","349","12","69","1.8","","","Gluten","Soja, Mostaza","cous cous","Despensa","AESAN 2022, mediana de 7 productos"],["bulgur","Guarnición","🌾","342","12.3","63.4","1.3","","","Gluten","Soja, Mostaza","","Despensa","USDA SR28 20012"],["patata","Guarnición","🥔","70","1.7","15.7","0.1","150","","Nada","Nada","patatas gajo, patata nueva","Fruta y verdura","AESAN 2022, mediana de 28 productos"],["boniato","Guarnición","🍠","86","1.6","17.1","0.1","200","","Nada","Nada","batata, camote","Fruta y verdura","USDA SR28 11507"],["arroz cocido","Guarnición cocida","🍚","130","2.7","27.8","0.3","","","Nada","Nada","arroz hervido","Despensa","USDA SR28 20445"],["arroz integral cocido","Guarnición cocida","🍚","123","2.7","24","1","","","Nada","Nada","","Despensa","USDA SR28 20037"],["pasta cocida","Guarnición cocida","🍝","158","5.8","29.1","0.9","","","Gluten","Huevo, Soja, Mostaza","macarrones cocidos, espaguetis cocidos","Despensa","USDA SR28 20421"],["quinoa cocida","Guarnición cocida","🌾","120","4.4","18.5","1.9","","","Nada","Gluten","","Despensa","USDA SR28 20137"],["cuscús cocido","Guarnición cocida","🌾","112","3.8","21.8","0.2","","","Gluten","Soja, Mostaza","","Despensa","USDA SR28 20029"],["lentejas","Legumbre","🫘","329.5","24","51.5","1.8","","","Nada","Gluten","lentejas secas, lentejas pardinas","Despensa","AESAN 2022, mediana de 36 productos"],["garbanzos","Legumbre","🫘","348","20.8","47","5.8","","","Nada","Gluten","garbanzos secos","Despensa","AESAN 2022, mediana de 45 productos"],["alubias","Legumbre","🫘","305","21.4","41","1.8","","","Nada","Gluten","judías blancas, alubias blancas, alubias secas, judías secas, fabes, alubias pintas","Despensa","AESAN 2022, mediana de 40 productos"],["lentejas cocidas","Legumbre","🫘","87","6.6","12.8","0.2","","","Sulfitos","Gluten","lentejas de bote, lentejas en conserva","Despensa","AESAN 2022, mediana de 47 productos"],["garbanzos cocidos","Legumbre","🫘","95","5.5","12","1.9","","","Sulfitos","Gluten","garbanzos de bote, garbanzos en conserva","Despensa","AESAN 2022, mediana de 85 productos"],["alubias cocidas","Legumbre","🫘","82","5.4","12","0.4","","","Sulfitos","Gluten","alubias de bote, alubias blancas cocidas, judías blancas cocidas","Despensa","AESAN 2022, mediana de 67 productos"],["pan","Pan","🍞","275","9.7","50","2.9","30","","Gluten","Leche, Soja, Sésamo, Huevo, Frutos secos","pan blanco, pan de barra, pan de molde, barra de pan, tostada, tostada de pan, pan de pueblo, pan tostado","Panadería","AESAN 2022, mediana de 25 productos"],["pan integral","Pan","🍞","245","10","39.5","3.3","30","","Gluten","Leche, Soja, Sésamo, Huevo, Frutos secos","tostada integral, tostada de pan integral","Panadería","AESAN 2022, mediana de 60 productos"],["pan de centeno","Pan","🍞","249","9.2","37","3.2","30","","Gluten","Leche, Soja, Sésamo, Huevo, Frutos secos","","Panadería","AESAN 2022, mediana de 22 productos"],["pan de pita","Pan","🫓","275","9.1","53.5","1.2","60","","Gluten","Leche, Soja, Sésamo, Huevo","pita, pan pita","Panadería","USDA SR28 18413"],["pan sin gluten","Pan","🍞","248","4.3","41.5","5.2","30","","Huevo, Leche, Soja, Sésamo, Frutos secos, Altramuces, Maíz dulce, Arroz","Nada","","Panadería","USDA SR28 28337"],["tortita de trigo","Pan","🌮","316","8","53","7.4","40","","Gluten","Leche, Soja, Sésamo, Huevo","tortilla de trigo, tortitas de trigo, fajita, tortitas de fajitas","Panadería","AESAN 2022, mediana de 51 productos"],["tortita de maíz","Pan","🌮","226","5","43","2.5","25","","Nada","Gluten, Soja","tortilla de maíz","Panadería","AESAN 2022, mediana de 7 productos"],["tortitas de arroz","Pan","🍘","387","8.2","77.3","2.8","8","","Nada","Gluten, Sésamo, Soja, Leche","tortita de arroz","Despensa","USDA SR28 19816"],["biscotes","Pan","🍞","397","11","71","6.6","10","","Gluten, Leche, Soja, Sésamo, Huevo, Frutos secos","Nada","biscote, pan tostado de paquete","Panadería","AESAN 2022, mediana de 37 productos"],["avena","Cereal","🥣","372","11.8","59","7","","","Gluten","Leche, Soja, Frutos secos, Cacahuete, Sésamo","copos de avena, avena en copos","Despensa","AESAN 2022, mediana de 53 productos"],["copos de maíz","Cereal","🥣","357","7.5","80.8","0.4","","","Gluten","Leche, Soja, Frutos secos, Cacahuete","corn flakes, cereales de maíz","Despensa","USDA SR28 08020"],["muesli","Cereal","🥣","369","9.1","63","6.9","","","Gluten, Frutos secos, Leche, Soja, Cacahuete, Sésamo, Sulfitos, Variado","Nada","","Despensa","AESAN 2022, mediana de 29 productos"],["pechuga de pollo","Proteína, Carne","🍗","120","22.5","0","2.6","150","","Carne","Nada","pollo, pechuga, filete de pollo, pollo troceado, tiras de pollo, solomillo de pollo","Carne","USDA SR28 05062"],["contramuslo de pollo","Proteína, Carne","🍗","120","19.2","0","4.2","110","","Carne","Nada","contramuslo, muslo de pollo","Carne","USDA SR28 05080"],["pechuga de pavo","Proteína, Carne","🍗","114","23.3","0","2.3","150","","Carne","Nada","pavo, filete de pavo, solomillo de pavo","Carne","USDA SR28 05710"],["conejo","Proteína, Carne","🍖","136","20.1","0","5.5","","","Carne","Nada","","Carne","USDA SR28 17177"],["ternera magra","Proteína, Carne","🥩","137","21.4","0","5","","","Carne","Nada","ternera, ternera picada, ternera picada magra, carne picada magra, filete de ternera","Carne","USDA SR28 23557"],["lomo de cerdo","Proteína, Carne","🥩","143","21.4","0","5.7","","","Carne, Cerdo","Nada","filete de lomo, cinta de lomo, cerdo, cerdo magro","Carne","USDA SR28 10024"],["solomillo de cerdo","Proteína, Carne","🥩","109","20.9","0","2.2","","","Carne, Cerdo","Nada","","Carne","USDA SR28 10060"],["merluza","Proteína, Pescado","🐟","82.9","16","0.6","1.7","130","","Pescado","Marisco, Huevo","pescadilla","Pescado","AESAN 2022, mediana de 45 productos"],["bacalao","Proteína, Pescado","🐟","62","13","0.1","0.6","130","","Pescado","Leche, Marisco","bacalao fresco, bacalao desalado","Pescado","AESAN 2022, mediana de 44 productos"],["lubina","Proteína, Pescado","🐟","97","18.4","0","2","130","","Pescado","Marisco","","Pescado","USDA SR28 15091"],["lenguado","Proteína, Pescado","🐟","70","12.4","0","1.9","120","","Pescado","Marisco","gallo","Pescado","USDA SR28 15028"],["rape","Proteína, Pescado","🐟","69","15","0","0.5","130","","Pescado","Marisco","","Pescado","AESAN 2022, mediana de 7 productos"],["trucha","Proteína, Pescado","🐟","148","20.8","0","6.6","130","","Pescado","Marisco","","Pescado","USDA SR28 15114"],["salmón","Proteína, Pescado","🐟","207.5","18.9","0","14","130","","Pescado","Marisco, Leche, Huevo","salmón fresco","Pescado","AESAN 2022, mediana de 32 productos"],["atún fresco","Proteína, Pescado","🐟","109","24.4","0","0.5","130","","Pescado","Marisco","bonito, bonito fresco","Pescado","USDA SR28 15127"],["caballa","Proteína, Pescado","🐟","205","18.6","0","13.9","","","Pescado","Marisco","","Pescado","USDA SR28 15046"],["boquerones","Proteína, Pescado","🐟","147","21","0.7","6.2","","","Pescado","Marisco, Gluten","anchoas frescas","Pescado","AESAN 2022, mediana de 9 productos"],["atún al natural","Proteína, Fiambre, Pescado","🐟","86","19.4","0","1","","","Pescado","Marisco, Soja","atún en lata, lata de atún, atún en conserva, atún","Despensa","USDA SR28 15121"],["sardinas en lata","Proteína, Pescado","🐟","273","19.6","0.1","22.4","","","Pescado","Marisco, Soja","sardinas en aceite, sardinillas","Despensa","AESAN 2022, mediana de 98 productos"],["gambas","Proteína, Pescado","🦐","80","14.9","0.1","0.8","","","Marisco, Sulfitos","Pescado, Huevo, Mostaza","langostinos, gambas peladas, langostinos pelados","Pescado","AESAN 2022, mediana de 55 productos"],["calamares","Proteína, Pescado","🦑","68","13","0.2","1","","","Marisco","Pescado, Gluten","calamar, chipirones","Pescado","AESAN 2022, mediana de 21 productos"],["sepia","Proteína, Pescado","🦑","79","16","0.5","0.7","","","Marisco","Pescado","","Pescado","AESAN 2022, mediana de 7 productos"],["mejillones","Proteína, Pescado","🦪","86","11.9","3.7","2.2","","","Marisco","Pescado","","Pescado","USDA SR28 15164"],["huevo","Proteína, Fiambre","🥚","141","12.7","0.7","9.7","55","Sí","Huevo","Nada","","Huevos y lácteos","AESAN 2022, mediana de 75 productos"],["clara de huevo","Proteína","🥚","45","10.2","0.7","0.2","33","Sí","Huevo","Nada","clara","Huevos y lácteos","AESAN 2022, mediana de 15 productos"],["tofu","Proteína","🧊","148","15","1.9","8.1","","","Soja","Gluten, Sésamo, Frutos secos, Cacahuete, Leche, Apio","tofu firme","Despensa","AESAN 2022, mediana de 30 productos"],["tempeh","Proteína","🧊","192","20.3","7.6","10.8","","","Soja","Gluten","","Despensa","USDA SR28 16114"],["soja texturizada","Proteína","🫘","327","51.5","16.4","1.2","","","Soja","Gluten","","Despensa","USDA SR28 16117"],["edamame","Proteína","🫛","121","11.9","3.7","5.2","","","Soja","Nada","","Congelados","USDA SR28 11212"],["pavo en lonchas","Fiambre","🥪","88","16","1.6","1.2","20","","Carne, Leche, Lactosa, Soja, Huevo, Gluten, Cerdo","Nada","fiambre de pavo, pechuga de pavo en lonchas, lonchas de pavo","Carne","AESAN 2022, mediana de 105 productos"],["jamón cocido","Fiambre","🥪","100","18","1.3","2.5","20","","Carne, Cerdo, Leche, Lactosa, Soja, Huevo, Gluten","Nada","jamón york, jamón cocido extra","Carne","AESAN 2022, mediana de 115 productos"],["jamón serrano","Fiambre","🥓","235","31","0","12","15","","Carne, Cerdo","Leche, Lactosa","jamón ibérico, jamón curado","Carne","Estimado (etiqueta habitual)"],["salmón ahumado","Fiambre","🐟","209","22","0.5","13","20","","Pescado","Marisco, Leche","","Pescado","AESAN 2022, mediana de 65 productos"],["hummus","Fiambre","🥣","285","6.4","11.9","21.6","","","Sésamo, Garbanzos, Ajo, Limón","Soja, Leche, Frutos secos, Sulfitos, Huevo, Apio","","Despensa","AESAN 2022, mediana de 28 productos"],["yogur natural","Lácteo","🥛","68","3.6","4.6","3.5","125","","Lactosa","Nada","yogur, yogur natural básico","Huevos y lácteos","AESAN 2022, mediana de 115 productos"],["yogur desnatado","Lácteo","🥛","56","5.7","7.7","0.2","125","","Lactosa","Nada","yogur natural desnatado, yogur 0 %","Huevos y lácteos","USDA SR28 01118"],["yogur griego","Lácteo","🥛","97","9","4","5","125","","Lactosa","Nada","yogur griego natural","Huevos y lácteos","USDA SR28 01293"],["yogur griego 0 %","Lácteo","🥛","57","8","3.9","0.5","125","","Lactosa","Soja","yogur griego desnatado, yogur griego natural 0 %, skyr, skyr natural","Huevos y lácteos","AESAN 2022, mediana de 10 productos"],["queso fresco batido","Lácteo","🥛","46","7.5","4","0.2","","","Lactosa","Nada","queso batido, queso fresco batido 0 %, queso batido desnatado, queso batido 0 %","Huevos y lácteos","AESAN 2022, mediana de 12 productos"],["kéfir","Lácteo","🥛","41","3.8","4.5","0.9","","","Lactosa","Nada","","Huevos y lácteos","USDA SR28 01289"],["requesón","Lácteo, Fiambre","🧀","102","10","3.5","6","","","Lactosa","Nada","","Huevos y lácteos","AESAN 2022, mediana de 15 productos"],["yogur de soja","Lácteo","🥛","43","4.6","2.1","2.7","125","","Soja","Frutos secos, Leche, Gluten, Sulfitos","yogur de soja natural","Huevos y lácteos","AESAN 2022, mediana de 17 productos"],["leche entera","Leche","🥛","63","3","4.6","3.6","","","Lactosa","Nada","","Huevos y lácteos","AESAN 2022, mediana de 145 productos"],["leche semidesnatada","Leche","🥛","46","3.1","4.7","1.6","","","Lactosa","Nada","leche","Huevos y lácteos","AESAN 2022, mediana de 131 productos"],["leche desnatada","Leche","🥛","34","3.2","4.8","0.3","","","Lactosa","Nada","","Huevos y lácteos","AESAN 2022, mediana de 93 productos"],["leche sin lactosa","Leche","🥛","46","3.1","4.7","1.6","","","Leche","Nada","leche semidesnatada sin lactosa","Huevos y lácteos","AESAN 2022, mediana de 13 productos"],["bebida de soja","Leche","🥛","38","3.1","2","1.7","","","Soja","Frutos secos, Leche","leche de soja, bebida de soja sin azúcar","Despensa","AESAN 2022, mediana de 51 productos"],["bebida de avena","Leche","🥛","46","1.1","8.3","0.8","","","Gluten","Soja, Frutos secos, Leche","leche de avena","Despensa","AESAN 2022, mediana de 67 productos"],["bebida de almendras","Leche","🥛","25","0.6","0.5","1.8","","","Frutos secos","Soja, Leche, Gluten, Cacahuete","leche de almendras, bebida de almendra","Despensa","AESAN 2022, mediana de 35 productos"],["queso fresco","Queso, Fiambre","🧀","166","11","3.6","12.9","","","Lactosa","Huevo","queso de burgos, queso burgos, queso fresco de burgos","Huevos y lácteos","AESAN 2022, mediana de 123 productos"],["mozzarella","Queso","🧀","210","17","1","15.5","125","","Lactosa","Huevo","mozzarella fresca, queso mozzarella","Huevos y lácteos","AESAN 2022, mediana de 26 productos"],["queso curado","Queso","🧀","424","24.8","1","35","","","Lactosa","Huevo","queso manchego","Huevos y lácteos","AESAN 2022, mediana de 75 productos"],["queso tierno","Queso","🧀","358","23","0.6","29","20","","Lactosa","Huevo","queso en lonchas, queso gouda, queso semicurado","Huevos y lácteos","AESAN 2022, mediana de 174 productos"],["queso feta","Queso","🧀","271","16.8","0.7","23","","","Lactosa","Huevo","feta","Huevos y lácteos","AESAN 2022, mediana de 19 productos"],["queso de cabra","Queso","🧀","320","16.9","1.9","28","","","Lactosa","Huevo, Frutos secos","rulo de cabra","Huevos y lácteos","AESAN 2022, mediana de 33 productos"],["queso parmesano","Queso","🧀","400","32.7","0","29.9","","","Lactosa, Huevo","Nada","parmesano","Huevos y lácteos","AESAN 2022, mediana de 42 productos"],["manzana","Fruta","🍎","52","0.3","11.4","0.2","180","","Nada","Nada","","Fruta y verdura","USDA SR28 09003"],["pera","Fruta","🍐","57","0.4","12.1","0.1","170","","Nada","Nada","","Fruta y verdura","USDA SR28 09252"],["plátano","Fruta","🍌","89","1.1","20.2","0.3","120","","Nada","Nada","banana","Fruta y verdura","USDA SR28 09040"],["naranja","Fruta","🍊","47","0.9","9.3","0.1","180","","Nada","Nada","","Fruta y verdura","USDA SR28 09200"],["mandarina","Fruta","🍊","53","0.8","11.5","0.3","80","","Nada","Nada","clementina","Fruta y verdura","USDA SR28 09218"],["kiwi","Fruta","🥝","61","1.1","11.7","0.5","75","","Nada","Nada","","Fruta y verdura","USDA SR28 09148"],["fresas","Fruta","🍓","32","0.7","5.7","0.3","","","Nada","Nada","fresones","Fruta y verdura","USDA SR28 09316"],["arándanos","Fruta","🫐","57","0.7","12.1","0.3","","","Nada","Nada","","Fruta y verdura","USDA SR28 09050"],["frambuesas","Fruta","🍓","52","1.2","5.4","0.7","","","Nada","Nada","","Fruta y verdura","USDA SR28 09302"],["melocotón","Fruta","🍑","39","0.9","8","0.2","150","","Nada","Nada","nectarina, paraguayo","Fruta y verdura","USDA SR28 09236"],["melón","Fruta","🍈","36","0.5","8.3","0.1","","","Nada","Nada","","Fruta y verdura","USDA SR28 09184"],["sandía","Fruta","🍉","30","0.6","7.1","0.1","","","Nada","Nada","","Fruta y verdura","USDA SR28 09326"],["piña","Fruta","🍍","50","0.5","12","0","","","Nada","Nada","","Fruta y verdura","AESAN 2022, mediana de 7 productos"],["uvas","Fruta","🍇","69","0.7","17.2","0.2","","","Nada","Nada","","Fruta y verdura","USDA SR28 09132"],["mango","Fruta","🥭","60","0.8","13.4","0.4","","","Nada","Nada","","Fruta y verdura","USDA SR28 09176"],["ciruelas","Fruta","🍑","46","0.7","10","0.3","60","","Nada","Nada","","Fruta y verdura","USDA SR28 09279"],["cerezas","Fruta","🍒","63","1.1","13.9","0.2","","","Nada","Nada","","Fruta y verdura","USDA SR28 09070"],["nueces","Frutos secos","🌰","686","15.8","7","65","","","Frutos secos","Cacahuete, Sésamo","nuez","Despensa","AESAN 2022, mediana de 69 productos"],["almendras","Frutos secos","🌰","624","22.7","5.4","55","","","Frutos secos","Cacahuete, Sésamo","","Despensa","AESAN 2022, mediana de 108 productos"],["avellanas","Frutos secos","🌰","691","15","6.1","64.2","","","Frutos secos","Cacahuete, Sésamo","","Despensa","AESAN 2022, mediana de 34 productos"],["anacardos","Frutos secos","🌰","599","18.6","23","47.7","","","Frutos secos","Cacahuete, Sésamo","","Despensa","AESAN 2022, mediana de 52 productos"],["pistachos","Frutos secos","🌰","605","23","11","50","","","Frutos secos","Cacahuete, Sésamo","","Despensa","AESAN 2022, mediana de 43 productos"],["cacahuetes","Frutos secos","🥜","613","26","9.8","50","","","Cacahuete","Frutos secos, Sésamo","","Despensa","AESAN 2022, mediana de 91 productos"],["crema de cacahuete","Frutos secos","🥜","598","22.2","17.3","51.4","","","Cacahuete","Frutos secos, Sésamo, Soja","mantequilla de cacahuete","Despensa","USDA SR28 16098"],["pipas de calabaza","Frutos secos","🎃","559","30.2","4.7","49","","","Nada","Frutos secos, Cacahuete, Sésamo, Gluten, Soja","semillas de calabaza","Despensa","USDA SR28 12014"],["pipas de girasol","Frutos secos","🌻","610","21.1","7.1","49.8","","","Nada","Frutos secos, Cacahuete, Sésamo, Gluten, Soja","semillas de girasol","Despensa","AESAN 2022, mediana de 98 productos"],["semillas de chía","Frutos secos","🌱","464","22","3.9","34","","","Nada","Frutos secos, Cacahuete, Sésamo, Gluten, Soja","chía","Despensa","AESAN 2022, mediana de 11 productos"],["aceite de oliva","Grasa","🫒","884","0","0","100","","","Nada","Nada","aceite, aove, aceite de oliva virgen extra","Despensa","USDA SR28 04053"],["aguacate","Grasa","🥑","160","2","1.8","14.7","150","","Nada","Nada","","Fruta y verdura","USDA SR28 09037"],["aceitunas","Grasa","🫒","145","1","0.5","15.3","","","Nada","Sulfitos, Pescado, Frutos secos","olivas","Despensa","USDA SR28 09195"],["mantequilla","Grasa","🧈","742.5","0.6","0.6","82","","","Lactosa","Nada","","Huevos y lácteos","AESAN 2022, mediana de 68 productos"],["calabacín","Verdura","🥒","17","1.2","2.1","0.3","250","","Nada","Nada","","Fruta y verdura","USDA SR28 11477"],["brócoli","Verdura","🥦","34","2.9","3.5","0.5","300","","Nada","Nada","brécol","Fruta y verdura","AESAN 2022, mediana de 15 productos"],["judías verdes","Verdura","🫛","35","1.9","4.6","0.2","","","Nada","Nada","judía verde","Fruta y verdura","AESAN 2022, mediana de 48 productos"],["espinacas","Verdura, Ensalada","🥬","26","2.9","1.4","0.5","","","Nada","Leche","","Fruta y verdura","AESAN 2022, mediana de 42 productos"],["pimiento","Verdura","🫑","31","1","3.9","0.3","180","","Nada","Nada","pimiento rojo, pimiento verde, pimientos asados","Fruta y verdura","USDA SR28 11821"],["zanahoria","Verdura, Ensalada","🥕","34","0.8","6.7","0.3","80","","Nada","Nada","","Fruta y verdura","AESAN 2022, mediana de 19 productos"],["berenjena","Verdura","🍆","25","1","2.9","0.2","250","","Nada","Nada","","Fruta y verdura","USDA SR28 11209"],["coliflor","Verdura","🥦","29","1.6","3.5","0.4","","","Nada","Nada","","Fruta y verdura","AESAN 2022, mediana de 11 productos"],["champiñones","Verdura","🍄","22","3.1","3.3","0.3","","","Nada","Sulfitos","champiñones laminados, champiñón","Fruta y verdura","AESAN 2022, mediana de 7 productos"],["espárragos","Verdura","🌿","28","2.5","2.5","0.1","","","Nada","Sulfitos","espárragos verdes, espárragos trigueros","Fruta y verdura","AESAN 2022, mediana de 11 productos"],["alcachofas","Verdura","🌿","36","2.9","3","0.1","","","Nada","Sulfitos","","Fruta y verdura","AESAN 2022, mediana de 19 productos"],["acelgas","Verdura","🥬","21","1.8","2.1","0.2","","","Nada","Nada","","Fruta y verdura","AESAN 2022, mediana de 22 productos"],["repollo","Verdura","🥬","25","1.3","3.3","0.1","","","Nada","Nada","col, lombarda, col lombarda","Fruta y verdura","USDA SR28 11109"],["coles de Bruselas","Verdura","🥬","42","3.2","4.5","0.5","","","Nada","Nada","","Fruta y verdura","AESAN 2022, mediana de 6 productos"],["puerro","Verdura","🧅","61","1.5","12.3","0.3","100","","Nada","Nada","","Fruta y verdura","USDA SR28 11246"],["cebolla","Verdura","🧅","36","1.6","6.1","0.2","120","","Nada","Nada","","Fruta y verdura","AESAN 2022, mediana de 13 productos"],["calabaza","Verdura","🎃","26","1","6","0.1","","","Nada","Nada","","Fruta y verdura","USDA SR28 11422"],["guisantes","Verdura","🫛","83","5.5","11.3","0.4","","","Nada","Nada","","Congelados","AESAN 2022, mediana de 37 productos"],["verduras variadas","Verdura","🥦","46","3","6.2","0.3","","","Apio, Variado","Sulfitos","verduras, verdura, verdura variada, menestra, verduras salteadas","Fruta y verdura","AESAN 2022, mediana de 37 productos"],["tomate","Ensalada, Verdura","🍅","18","0.9","2.7","0.2","130","","Nada","Nada","tomates cherry, tomate natural","Fruta y verdura","USDA SR28 11529"],["lechuga","Ensalada","🥬","16","0.9","1.5","0.3","","","Nada","Nada","","Fruta y verdura","AESAN 2022, mediana de 23 productos"],["canónigos","Ensalada","🥬","27","2.2","1.8","0.5","","","Nada","Nada","","Fruta y verdura","AESAN 2022, mediana de 13 productos"],["rúcula","Ensalada","🥬","23","2.5","0.9","0.6","","","Nada","Nada","","Fruta y verdura","AESAN 2022, mediana de 8 productos"],["pepino","Ensalada","🥒","15","0.7","3.1","0.1","200","","Nada","Nada","","Fruta y verdura","USDA SR28 11205"],["ensalada variada","Ensalada","🥗","20","1.6","1.4","0.4","","","Apio, Variado","Nada","ensalada, ensalada mixta, ensalada verde, mezclum","Fruta y verdura","AESAN 2022, mediana de 150 productos"],["remolacha","Ensalada","🟣","43","1.6","6.8","0.2","","","Nada","Sulfitos","remolacha cocida","Fruta y verdura","USDA SR28 11080"],["maíz dulce","Ensalada","🌽","67","2.3","12.3","1.2","","","Nada","Sulfitos","maíz, maíz de lata","Despensa","USDA SR28 11172"],["tomate triturado","Salsa","🍅","22","1","3.6","0.2","","","Nada","Nada","salsa de tomate, tomate natural triturado","Despensa","AESAN 2022, mediana de 50 productos"],["tomate frito","Salsa","🍅","77","1.3","9.1","3.6","","","Tomate, Cebolla, Ajo","Gluten, Apio, Leche","","Despensa","AESAN 2022, mediana de 113 productos"],["pasta sin gluten","Guarnición","🍝","355","7","77","1.8","","","Maíz dulce, Arroz","Huevo, Soja, Altramuces","macarrones sin gluten, espaguetis sin gluten, fideos sin gluten","Despensa","Estimado (etiqueta habitual)"],["avena sin gluten","Cereal","🥣","370","13","58","7","","","Nada","Leche, Soja, Frutos secos, Cacahuete","copos de avena sin gluten","Despensa","Estimado (etiqueta habitual)"],["yogur sin lactosa","Lácteo","🥛","58","3.6","3.7","3.5","125","","Leche","Soja","yogur natural sin lactosa","Huevos y lácteos","AESAN 2022, mediana de 10 productos"],["queso sin lactosa","Queso","🧀","330","25","0.5","26","20","","Leche","Huevo","queso en lonchas sin lactosa, queso tierno sin lactosa","Huevos y lácteos","Estimado (etiqueta habitual)"],["cordero","Proteína, Carne","🍖","200","18","0","14","","","Carne","Nada","chuletas de cordero, pierna de cordero","Carne","Estimado (etiqueta habitual)"],["pulpo","Proteína, Pescado","🐙","80","16","1.5","1","","","Marisco","Pescado","pulpo cocido","Pescado","Estimado (etiqueta habitual)"],["almejas","Proteína, Pescado","🦪","65","10.9","3","0.8","","","Marisco","Pescado, Sulfitos","berberechos","Pescado","AESAN 2022, mediana de 13 productos"],["sardinas frescas","Proteína, Pescado","🐟","155","19","0","9","","","Pescado","Marisco","sardinas, sardina","Pescado","Estimado (etiqueta habitual)"],["dorada","Proteína, Pescado","🐟","110","19.5","0","3.5","130","","Pescado","Marisco","","Pescado","Estimado (etiqueta habitual)"],["sal","Básico","🫙","","","","","","","Nada","Nada","sal marina, sal fina, sal gorda","Despensa","Solo para alérgenos"],["pimienta","Básico","🫙","","","","","","","Nada","Mostaza, Apio","pimienta negra, pimienta blanca, pimienta molida","Despensa","Solo para alérgenos"],["ajo","Básico","🥬","","","","","","","Nada","Nada","dientes de ajo, diente de ajo, ajo en polvo, ajos","Fruta y verdura","Solo para alérgenos"],["perejil","Básico","🥬","","","","","","","Nada","Nada","","Fruta y verdura","Solo para alérgenos"],["cilantro","Básico","🥬","","","","","","","Nada","Nada","","Fruta y verdura","Solo para alérgenos"],["albahaca","Básico","🥬","","","","","","","Nada","Nada","","Fruta y verdura","Solo para alérgenos"],["menta","Básico","🥬","","","","","","","Nada","Nada","hierbabuena","Fruta y verdura","Solo para alérgenos"],["cebollino","Básico","🥬","","","","","","","Nada","Nada","","Fruta y verdura","Solo para alérgenos"],["orégano","Básico","🫙","","","","","","","Nada","Mostaza, Apio","","Despensa","Solo para alérgenos"],["tomillo","Básico","🫙","","","","","","","Nada","Mostaza, Apio","","Despensa","Solo para alérgenos"],["romero","Básico","🫙","","","","","","","Nada","Mostaza, Apio","","Despensa","Solo para alérgenos"],["laurel","Básico","🫙","","","","","","","Nada","Mostaza, Apio","hoja de laurel, hojas de laurel","Despensa","Solo para alérgenos"],["eneldo","Básico","🫙","","","","","","","Nada","Mostaza, Apio","","Despensa","Solo para alérgenos"],["comino","Básico","🫙","","","","","","","Nada","Mostaza, Apio, Cacahuete","comino molido, cominos","Despensa","Solo para alérgenos"],["pimentón","Básico","🫙","","","","","","","Nada","Mostaza, Apio, Gluten","pimentón dulce, pimentón de la vera","Despensa","Solo para alérgenos"],["cúrcuma","Básico","🫙","","","","","","","Nada","Mostaza, Apio","","Despensa","Solo para alérgenos"],["canela","Básico","🫙","","","","","","","Nada","Mostaza, Apio","canela molida, canela en polvo, canela en rama","Despensa","Solo para alérgenos"],["nuez moscada","Básico","🫙","","","","","","","Nada","Mostaza, Apio","","Despensa","Solo para alérgenos"],["jengibre","Básico","🥬","","","","","","","Nada","Mostaza, Apio","jengibre fresco, jengibre molido","Fruta y verdura","Solo para alérgenos"],["azafrán","Básico","🫙","","","","","","","Nada","Mostaza, Apio","colorante alimentario","Despensa","Solo para alérgenos"],["vainilla","Básico","🫙","","","","","","","Nada","Leche","esencia de vainilla, vaina de vainilla","Despensa","Solo para alérgenos"],["guindilla","Básico","🫙","","","","","","","Nada","Mostaza, Apio, Sulfitos","cayena, chile, picante, jalapeño, tabasco, pimentón picante","Despensa","Solo para alérgenos"],["curry","Básico","🫙","","","","","","","Mostaza, Apio, Gluten, Sésamo, Variado","Nada","curry en polvo","Despensa","Solo para alérgenos"],["especias","Básico","🫙","","","","","","","Mostaza, Apio, Variado, Gluten, Leche, Soja, Huevo, Pescado, Marisco, Sésamo, Sulfitos","Nada","hierbas provenzales, especias variadas, hierbas aromáticas, hierbas, mezcla de especias","Despensa","Solo para alérgenos"],["limón","Básico","🥬","","","","","","","Nada","Nada","zumo de limón, limones, jugo de limón, ralladura de limón","Fruta y verdura","Solo para alérgenos"],["lima","Básico","🥬","","","","","","","Nada","Nada","zumo de lima, limas","Fruta y verdura","Solo para alérgenos"],["vinagre","Básico","🫙","","","","","","","Sulfitos","Nada","vinagre de vino, vinagre de jerez, vinagre balsámico, vinagre de módena","Despensa","Solo para alérgenos"],["vinagre de manzana","Básico","🫙","","","","","","","Nada","Sulfitos","","Despensa","Solo para alérgenos"],["mostaza","Básico","🫙","104","3.5","7.9","4.5","","","Mostaza","Sulfitos, Gluten","","Despensa","AESAN 2022, mediana de 49 productos"],["mayonesa","Básico","🫙","610","0.8","2.3","66.8","","","Huevo, Mostaza, Leche, Sulfitos, Soja, Limón","Gluten","","Despensa","AESAN 2022, mediana de 88 productos"],["ketchup","Básico","🫙","96","1.3","22","0.1","","","Tomate, Vinagre","Apio, Mostaza, Gluten, Leche","","Despensa","AESAN 2022, mediana de 56 productos"],["salsa de soja","Básico","🫙","59.7","4.5","8","0","","","Soja, Gluten","Sulfitos, Leche","salsa soja","Despensa","AESAN 2022, mediana de 24 productos"],["tamari","Básico","🫙","","","","","","","Soja","Gluten","salsa de soja sin gluten","Despensa","Solo para alérgenos"],["miel","Básico","🫙","332","0.3","82.9","0","","","Nada","Nada","","Despensa","AESAN 2022, mediana de 79 productos"],["azúcar","Básico","🫙","","","","","","","Nada","Nada","azúcar moreno, azúcar blanco","Despensa","Solo para alérgenos"],["edulcorante","Básico","🫙","","","","","","","Nada","Nada","stevia, sacarina, eritritol","Despensa","Solo para alérgenos"],["cacao puro","Básico","🫙","","","","","","","Nada","Leche, Frutos secos, Soja, Gluten, Cacahuete, Sésamo","cacao en polvo, cacao puro en polvo, cacao","Despensa","Solo para alérgenos"],["chocolate negro","Básico","🫙","565","9","33","42.2","","","Soja, Leche, Lactosa, Frutos secos, Cacahuete, Gluten, Sésamo","Nada","onza de chocolate negro, chocolate","Despensa","AESAN 2022, mediana de 149 productos"],["café","Básico","🫙","","","","","","","Nada","Nada","café solo, café molido","Despensa","Solo para alérgenos"],["té","Básico","🫙","","","","","","","Nada","Gluten","infusión, té verde, manzanilla","Despensa","Solo para alérgenos"],["agua","Básico","🫙","","","","","","","Nada","Nada","","Despensa","Solo para alérgenos"],["caldo de verduras","Básico","🫙","","","","","","","Apio, Gluten, Leche, Soja, Huevo, Pescado, Marisco, Mostaza, Sésamo, Sulfitos, Variado, Cebolla, Zanahoria, Puerro","Nada","caldo vegetal","Despensa","Solo para alérgenos"],["caldo de pollo","Básico","🫙","","","","","","","Apio, Carne, Gluten, Leche, Soja, Huevo, Pescado, Marisco, Mostaza, Sésamo, Sulfitos, Variado, Cebolla, Zanahoria, Puerro","Nada","caldo de ave","Despensa","Solo para alérgenos"],["caldo de carne","Básico","🫙","","","","","","","Apio, Carne, Gluten, Leche, Soja, Huevo, Pescado, Marisco, Mostaza, Sésamo, Sulfitos, Cerdo, Variado, Cebolla, Zanahoria, Puerro","Nada","","Despensa","Solo para alérgenos"],["caldo de pescado","Básico","🫙","","","","","","","Apio, Pescado, Marisco, Gluten, Leche, Soja, Huevo, Mostaza, Sésamo, Sulfitos, Variado, Cebolla, Zanahoria, Puerro","Nada","fumet, fumet de pescado","Despensa","Solo para alérgenos"],["levadura química","Básico","🫙","","","","","","","Nada","Gluten","levadura, polvo de hornear, impulsor","Despensa","Solo para alérgenos"],["harina de trigo","Básico","🫙","350","9.7","71","1.4","","","Gluten","Soja, Altramuces, Mostaza","harina, harina integral, harina de trigo integral","Despensa","AESAN 2022, mediana de 50 productos"],["harina de maíz","Básico","🫙","","","","","","","Nada","Gluten, Soja","maicena, harina fina de maíz, almidón de maíz","Despensa","Solo para alérgenos"],["harina sin gluten","Básico","🫙","","","","","","","Variado","Soja, Leche, Altramuces, Huevo, Frutos secos","","Despensa","Solo para alérgenos"],["pan rallado","Básico","🫙","373","10","78","1.7","","","Gluten, Leche, Soja, Sésamo, Huevo, Frutos secos, Mostaza","Nada","","Despensa","AESAN 2022, mediana de 34 productos"],["nata","Básico","🧀","242","2.4","4","24","","","Lactosa","Nada","nata para cocinar, nata líquida","Huevos y lácteos","AESAN 2022, mediana de 27 productos"],["queso rallado","Básico","🧀","328","22.5","4.1","25","","","Lactosa","Huevo","","Huevos y lácteos","AESAN 2022, mediana de 59 productos"],["queso crema","Básico","🧀","238","5.9","3.3","22.6","","","Lactosa","Huevo","queso de untar, queso para untar","Huevos y lácteos","AESAN 2022, mediana de 47 productos"],["queso azul","Básico","🧀","364","19","0.2","32","","","Lactosa","Gluten, Huevo","roquefort, gorgonzola, cabrales","Huevos y lácteos","AESAN 2022, mediana de 41 productos"],["leche de coco","Básico","🫙","165","0.7","2.9","17","","","Nada","Sulfitos, Leche","","Despensa","AESAN 2022, mediana de 15 productos"],["coco rallado","Básico","🫙","","","","","","","Nada","Sulfitos, Frutos secos, Cacahuete, Sésamo","coco","Despensa","Solo para alérgenos"],["sésamo","Básico","🫙","625","20","12","56","","","Sésamo","Frutos secos, Cacahuete, Gluten","semillas de sésamo, ajonjolí","Despensa","AESAN 2022, mediana de 11 productos"],["tahini","Básico","🫙","","","","","","","Sésamo","Frutos secos, Cacahuete","tahín, crema de sésamo","Despensa","Solo para alérgenos"],["semillas de lino","Básico","🫙","516","21.2","5.2","41","","","Nada","Frutos secos, Cacahuete, Sésamo, Gluten","lino, lino molido","Despensa","AESAN 2022, mediana de 12 productos"],["piñones","Básico","🫙","","","","","","","Frutos secos","Cacahuete, Sésamo","","Despensa","Solo para alérgenos"],["crema de almendras","Básico","🫙","","","","","","","Frutos secos","Cacahuete, Sésamo","mantequilla de almendras","Despensa","Solo para alérgenos"],["mermelada","Básico","🫙","196.1","0.5","48","0","","","Variado","Sulfitos","","Despensa","AESAN 2022, mediana de 212 productos"],["pasas","Básico","🫙","309","2.8","71","0.6","","","Sulfitos","Frutos secos, Cacahuete","uvas pasas","Despensa","AESAN 2022, mediana de 33 productos"],["orejones","Básico","🫙","","","","","","","Sulfitos","Frutos secos, Cacahuete","albaricoques secos","Despensa","Solo para alérgenos"],["dátiles","Básico","🫙","295","2.2","68","0.5","","","Nada","Sulfitos, Frutos secos, Cacahuete","dátil","Despensa","AESAN 2022, mediana de 27 productos"],["higos","Básico","🥬","","","","","","","Nada","Nada","","Fruta y verdura","Solo para alérgenos"],["granada","Básico","🥬","","","","","","","Nada","Nada","","Fruta y verdura","Solo para alérgenos"],["pomelo","Básico","🥬","","","","","","","Nada","Nada","","Fruta y verdura","Solo para alérgenos"],["albaricoques","Básico","🥬","","","","","","","Nada","Nada","albaricoque","Fruta y verdura","Solo para alérgenos"],["papaya","Básico","🥬","","","","","","","Nada","Nada","","Fruta y verdura","Solo para alérgenos"],["moras","Básico","🥬","","","","","","","Nada","Nada","","Fruta y verdura","Solo para alérgenos"],["caqui","Básico","🥬","","","","","","","Nada","Nada","caquis","Fruta y verdura","Solo para alérgenos"],["vino blanco","Básico","🫙","","","","","","","Sulfitos, Alcohol","Huevo, Leche","vino, vino tinto","Despensa","Solo para alérgenos"],["cerveza","Básico","🫙","","","","","","","Gluten, Alcohol","Sulfitos","","Despensa","Solo para alérgenos"],["pesto","Básico","🫙","","","","","","","Frutos secos, Lactosa, Huevo, Cacahuete, Gluten, Albahaca, Ajo","Nada","salsa pesto","Despensa","Solo para alérgenos"],["bechamel","Básico","🧀","","","","","","","Gluten, Lactosa, Soja, Huevo","Nada","salsa bechamel","Huevos y lácteos","Solo para alérgenos"],["alcaparras","Básico","🫙","","","","","","","Nada","Sulfitos","","Despensa","Solo para alérgenos"],["pepinillos","Básico","🫙","","","","","","","Pepino, Vinagre","Sulfitos, Mostaza","encurtidos","Despensa","Solo para alérgenos"],["apio","Básico","🥬","","","","","","","Apio","Nada","","Fruta y verdura","Solo para alérgenos"],["nabo","Básico","🥬","","","","","","","Nada","Nada","","Fruta y verdura","Solo para alérgenos"],["rábano","Básico","🥬","","","","","","","Nada","Nada","rábanos","Fruta y verdura","Solo para alérgenos"],["endivias","Básico","🥬","","","","","","","Nada","Nada","endivia","Fruta y verdura","Solo para alérgenos"],["escarola","Básico","🥬","","","","","","","Nada","Nada","","Fruta y verdura","Solo para alérgenos"],["kale","Básico","🥬","","","","","","","Nada","Nada","col rizada","Fruta y verdura","Solo para alérgenos"],["col china","Básico","🥬","","","","","","","Nada","Nada","pak choi","Fruta y verdura","Solo para alérgenos"],["habas","Básico","🥬","","","","","","","Nada","Nada","habitas","Fruta y verdura","Solo para alérgenos"],["setas","Básico","🥬","","","","","","","Nada","Sulfitos","shiitake, setas variadas","Fruta y verdura","Solo para alérgenos"],["batata morada","Básico","🥬","","","","","","","Nada","Nada","","Fruta y verdura","Solo para alérgenos"],["altramuces","Básico","🫙","","","","","","","Altramuces","Sulfitos","altramuz","Despensa","Solo para alérgenos"],["hígado","Básico","🥩","","","","","","","Carne, Cerdo","Nada","paté, foie","Carne","Solo para alérgenos"],["callos","Básico","🥩","","","","","","","Carne, Cerdo, Gluten, Leche, Soja, Variado","Nada","","Carne","Solo para alérgenos"],["morcilla","Básico","🥩","268","8.5","12.6","20","","","Carne, Cerdo, Gluten, Leche, Lactosa, Soja, Frutos secos, Cebolla, Arroz, Variado","Nada","","Carne","AESAN 2022, mediana de 41 productos"],["chorizo","Básico","🥩","432","24","1.5","36.1","","","Carne, Cerdo, Leche, Lactosa, Soja, Gluten, Sulfitos, Pimentón, Ajo","Nada","","Carne","AESAN 2022, mediana de 247 productos"],["salchichas","Básico","🥩","238.8","13","1","19.8","","","Carne, Cerdo, Gluten, Leche, Lactosa, Soja, Huevo, Mostaza, Sulfitos, Variado, Apio","Nada","salchicha","Carne","AESAN 2022, mediana de 27 productos"],["bacon","Básico","🥩","289","15","1","25","","","Carne, Cerdo","Leche, Lactosa, Soja, Gluten","beicon, panceta","Carne","AESAN 2022, mediana de 90 productos"],["hamburguesa","Básico","🥩","","","","","","","Carne, Sulfitos, Cerdo, Gluten, Soja, Leche, Lactosa, Huevo, Mostaza, Variado","Nada","","Carne","Solo para alérgenos"],["surimi","Básico","🐟","134","9.4","5.6","4.6","","","Pescado, Marisco, Gluten, Huevo, Soja, Leche, Variado, Sulfitos","Nada","palitos de cangrejo","Pescado","AESAN 2022, mediana de 239 productos"],["anchoas en lata","Básico","🫙","191","26.2","0.3","9.7","","","Pescado","Marisco","anchoas, anchoa, anchoas en aceite","Despensa","AESAN 2022, mediana de 99 productos"],["seitán","Básico","🫙","168","20","8.9","3.4","","","Gluten, Soja, Huevo","Sésamo","","Despensa","AESAN 2022, mediana de 11 productos"],["masa de pizza","Básico","🫙","","","","","","","Gluten","Leche, Soja, Sésamo, Huevo","base de pizza","Despensa","Solo para alérgenos"],["hojaldre","Básico","🫙","","","","","","","Gluten, Leche, Lactosa, Huevo, Soja, Sulfitos","Nada","masa de hojaldre, masa quebrada","Despensa","Solo para alérgenos"],["galletas","Básico","🫙","451","7","72","15","","","Gluten, Leche, Soja, Sésamo, Huevo, Lactosa, Frutos secos, Cacahuete, Variado, Sulfitos","Nada","galleta, galletas maría","Despensa","AESAN 2022, mediana de 78 productos"],["proteína en polvo","Básico","🫙","370","80","8","5","","","Lactosa, Soja, Huevo, Gluten, Frutos secos, Cacahuete, Variado","Nada","proteína whey, batido de proteínas, whey, proteína de suero","Despensa","Estimado (etiqueta habitual)"],["creatina","Básico","🫙","","","","","","","Nada","Nada","","Despensa","Solo para alérgenos"],["gelatina","Básico","🫙","","","","","","","Cerdo","Sulfitos, Leche","","Despensa","Solo para alérgenos"],["zumo de naranja","Básico","🧃","43.5","0.6","10","0.1","","","Nada","Nada","zumo de naranja natural","Despensa","AESAN 2022, mediana de 66 productos"],["queso cottage","Lácteo, Fiambre","🧀","99","14","1.7","4","","","Lactosa","Nada","cottage","Huevos y lácteos","AESAN 2022, mediana de 3 productos"],["natillas proteicas","Lácteo","🍮","76","10","5","1.6","120","","Lactosa, Leche","Huevo, Gluten, Soja, Frutos secos","natillas de proteínas, natillas de proteína","Huevos y lácteos","AESAN 2022, mediana de 3 productos"],["yogur proteico","Lácteo","🥛","62","10","4","0.5","160","","Lactosa, Leche","Gluten, Frutos secos","yogur de proteínas, yogur de proteína, yogur alto en proteínas","Huevos y lácteos","Estimado (etiqueta habitual)"],["salmorejo","Crema","🍅","84.5","1.2","6","6.4","","","Gluten, Tomate, Ajo","Sulfitos, Huevo","","Fruta y verdura","AESAN 2022, mediana de 20 productos"],["gazpacho","Crema","🍅","44","0.8","3","2.7","","","Tomate, Pepino, Pimiento, Ajo, Cebolla","Gluten, Sulfitos","","Fruta y verdura","AESAN 2022, mediana de 43 productos"],["crema de calabacín","Crema","🥣","38.2","0.8","4.5","1.6","","","Calabacín, Cebolla, Puerro, Patata, Leche, Lactosa","Gluten, Apio","puré de calabacín","Despensa","AESAN 2022, mediana de 12 productos"],["crema de calabaza","Crema","🥣","41.5","0.9","4.4","2.2","","","Calabaza, Cebolla, Puerro, Patata, Zanahoria, Leche, Lactosa","Gluten, Apio","puré de calabaza","Despensa","AESAN 2022, mediana de 26 productos"],["crema de verduras","Crema","🥣","45.5","0.9","4.8","2.4","","","Variado, Cebolla, Puerro, Patata, Zanahoria, Apio, Leche, Lactosa","Gluten","puré de verduras","Despensa","AESAN 2022, mediana de 32 productos"],["pan de molde integral","Pan","🍞","244","10","40","3.4","28","","Gluten","Leche, Soja, Sésamo, Huevo, Frutos secos","pan integral de molde, molde integral","Panadería","AESAN 2022, mediana de 62 productos"],["pan tostado integral","Pan","🍞","387","12","64","6.3","10","","Gluten, Leche, Soja, Sésamo, Huevo, Frutos secos","Nada","tostadas integrales de paquete","Panadería","AESAN 2022, mediana de 77 productos"],["pan de hamburguesa","Pan","🍔","279","9.8","50","3.9","60","","Gluten, Leche, Lactosa, Huevo, Soja, Sésamo","Frutos secos","panecillo de hamburguesa","Panadería","Estimado (etiqueta habitual)"],["hamburguesa de pollo","Proteína, Carne","🍔","151","16","3.4","9","","","Carne, Sulfitos, Cerdo, Gluten, Soja, Leche, Lactosa, Huevo, Mostaza, Variado","Nada","","Carne","AESAN 2022, mediana de 15 productos"],["hamburguesa de ternera","Proteína, Carne","🍔","202","17.5","1.7","13.6","","","Carne, Sulfitos, Cerdo, Gluten, Soja, Leche, Lactosa, Huevo, Mostaza, Variado","Nada","","Carne","AESAN 2022, mediana de 17 productos"],["albóndigas de pollo","Proteína, Carne","🍗","164.5","16.5","6.5","8.4","","","Carne, Sulfitos, Cerdo, Gluten, Soja, Leche, Lactosa, Huevo, Mostaza, Variado","Nada","","Carne","AESAN 2022, mediana de 6 productos"],["carne de kebab","Proteína, Carne","🥙","208","18","2.7","13.1","","","Carne, Sulfitos, Cerdo, Gluten, Soja, Leche, Lactosa, Huevo, Mostaza, Variado","Nada","kebab, carne kebab","Carne","AESAN 2022, mediana de 5 productos"],["carne picada de ternera","Proteína, Carne","🥩","176","20","0","10","","","Carne","Cerdo","","Carne","USDA SR28 23562"],["carne picada de pollo","Proteína, Carne","🍗","143","17.4","0","8.1","","","Carne","Nada","pollo picado","Carne","USDA SR28 05332"],["chuleta de cerdo","Proteína, Carne","🥩","195","19.5","0","13","","","Carne, Cerdo","Nada","chuletas de cerdo","Carne","Estimado"],["cecina","Fiambre","🥓","221","29","0.5","12","","","Carne","Leche, Lactosa, Cerdo","cecina de vaca","Carne","AESAN 2022, mediana de 12 productos"],["lomo embuchado","Fiambre","🥓","216","35","0.9","6.7","","","Carne, Cerdo, Ajo","Leche, Lactosa, Soja, Gluten","caña de lomo","Carne","AESAN 2022, mediana de 29 productos"],["pollo en lonchas","Fiambre","🥪","121.5","22.8","0","3.4","20","","Carne, Leche, Lactosa, Soja, Huevo, Gluten, Cerdo","Nada","fiambre de pollo, pechuga de pollo en lonchas, lonchas de pollo","Carne","AESAN 2022, mediana de 2 productos"],["queso havarti","Queso","🧀","347","23","0.5","27","","","Lactosa","Huevo","havarti","Huevos y lácteos","AESAN 2022, mediana de 37 productos"],["granola","Cereal","🥣","465","9.3","60","17.5","","","Gluten, Frutos secos, Leche, Soja, Cacahuete, Sésamo, Sulfitos, Variado","Nada","","Despensa","AESAN 2022, mediana de 19 productos"],["leche de cabra","Leche","🥛","69","3.6","4.5","4.1","","","Lactosa","Nada","","Huevos y lácteos","USDA SR28 01106"],["pisto","Verdura","🍅","81.5","1.3","7.2","4.1","","","Tomate, Pimiento, Calabacín, Cebolla, Berenjena, Ajo","Gluten, Sulfitos","","Despensa","AESAN 2022, mediana de 28 productos"],["guacamole","Grasa","🥑","141","1.7","4.5","12.4","","","Aguacate, Tomate, Cebolla, Ajo","Leche, Sulfitos","","Fruta y verdura","AESAN 2022, mediana de 34 productos"],["gnocchi","Guarnición","🥔","153.5","3.5","32.5","0.5","","","Gluten, Patata, Huevo, Leche, Lactosa","Soja, Sulfitos","ñoquis, noquis","Despensa","AESAN 2022, mediana de 4 productos"]];
  const REC = [["Tostada con tomate y jamón serrano","🍅","Desayuno, Merienda","5","60 g de pan, 80 g de tomate, 25 g de jamón serrano, 5 g de aceite de oliva","Tuesta el pan, ralla el tomate por encima y termina con el aceite y el jamón."],["Tostada con aguacate y huevo","🥑","Desayuno","10","60 g de pan integral, 50 g de aguacate, 1 huevo","Tuesta el pan, aplasta el aguacate y pon encima el huevo a la plancha o cocido."],["Tostada con queso fresco y tomate","🧀","Desayuno, Merienda","5","60 g de pan integral, 70 g de queso fresco, 80 g de tomate, 5 g de aceite de oliva","Tuesta el pan y cúbrelo con el tomate en rodajas y el queso. Termina con el aceite."],["Tostada con pavo y aceite","🥪","Desayuno, Media mañana, Merienda","5","60 g de pan, 60 g de pavo en lonchas, 8 g de aceite de oliva","Tuesta el pan, añade el aceite y pon el pavo encima."],["Avena con leche y plátano","🍌","Desayuno","8","45 g de avena, 200 g de leche semidesnatada, 100 g de plátano","Calienta la avena con la leche 5 minutos, removiendo, y añade el plátano en rodajas."],["Yogur con avena, fresas y nueces","🍓","Desayuno","5","200 g de yogur natural, 40 g de avena, 120 g de fresas, 12 g de nueces","Mezcla el yogur con la avena, deja reposar 5 minutos y añade la fruta y las nueces."],["Tortitas de avena y plátano","🥞","Desayuno","15","1 huevo, 45 g de avena, 100 g de plátano, 5 g de aceite de oliva","Tritura el huevo, la avena y el plátano. Haz las tortitas en la sartén con el aceite, 2 minutos por lado."],["Huevos revueltos con pan","🍳","Desayuno","8","2 huevos, 50 g de pan integral, 5 g de aceite de oliva","Bate los huevos y cuájalos a fuego suave con el aceite. Sírvelos con el pan tostado."],["Tostada de hummus y tomate","🫘","Desayuno, Merienda","5","60 g de pan integral, 60 g de hummus, 80 g de tomate","Tuesta el pan, unta el hummus y cubre con el tomate en rodajas."],["Yogur con fruta y almendras","🥣","Media mañana, Merienda","3","125 g de yogur natural, 120 g de arándanos, 12 g de almendras","Mezcla la fruta con el yogur y añade las almendras."],["Fruta con frutos secos","🍎","Media mañana, Merienda","1","150 g de manzana, 20 g de nueces","Lava la fruta y tómala con las nueces."],["Queso fresco batido con fruta","🥝","Desayuno, Media mañana, Merienda","3","200 g de queso fresco batido, 150 g de kiwi","Trocea la fruta y mézclala con el queso batido."],["Tortitas de arroz con pavo","🍘","Desayuno, Media mañana, Merienda","3","25 g de tortitas de arroz, 60 g de pavo en lonchas, 80 g de tomate","Reparte el pavo y el tomate sobre las tortitas."],["Yogur de soja con plátano","🍌","Desayuno, Media mañana, Merienda","3","200 g de yogur de soja, 100 g de plátano","Corta el plátano y mézclalo con el yogur."],["Bocadillo pequeño de queso fresco","🥖","Media mañana, Merienda","3","45 g de pan, 60 g de queso fresco, 60 g de tomate","Rellena el pan con el queso y el tomate en rodajas."],["Fruta con pipas de calabaza","🍐","Media mañana, Merienda","1","170 g de pera, 18 g de pipas de calabaza","Trocea la fruta y añade las pipas."],["Lentejas guisadas con verduras","🍲","Almuerzo","40","80 g de lentejas, 80 g de zanahoria, 60 g de cebolla, 80 g de pimiento, 10 g de aceite de oliva","Sofríe la verdura picada, añade las lentejas, cubre de agua y cuece 35 minutos."],["Garbanzos salteados con espinacas","🥬","Almuerzo, Cena","15","180 g de garbanzos cocidos, 150 g de espinacas, 50 g de cebolla, 10 g de aceite de oliva","Pocha la cebolla, añade las espinacas y los garbanzos escurridos y saltea 5 minutos."],["Alubias con verduras","🫘","Almuerzo","15","200 g de alubias cocidas, 80 g de zanahoria, 80 g de puerro, 100 g de tomate triturado, 10 g de aceite de oliva","Sofríe la verdura, añade el tomate y las alubias escurridas y cuece 8 minutos."],["Arroz con pollo y verduras","🍚","Almuerzo","30","75 g de arroz, 140 g de pechuga de pollo, 100 g de pimiento, 80 g de judías verdes, 10 g de aceite de oliva","Dora el pollo, sofríe la verdura, añade el arroz y el doble de agua. Cuece 18 minutos."],["Macarrones con ternera y tomate","🍝","Almuerzo","25","75 g de pasta, 120 g de ternera magra, 120 g de tomate triturado, 40 g de cebolla, 8 g de aceite de oliva","Cuece la pasta. Sofríe la cebolla y la carne, añade el tomate y cuece 10 minutos. Mezcla."],["Pasta con atún y tomate","🍝","Almuerzo, Cena","20","75 g de pasta, 100 g de atún al natural, 120 g de tomate triturado, 10 g de aceite de oliva","Cuece la pasta. Calienta el tomate con el aceite, añade el atún escurrido y mezcla."],["Pasta con gambas y calabacín","🦐","Almuerzo, Cena","20","75 g de pasta, 150 g de gambas, 200 g de calabacín, 12 g de aceite de oliva","Cuece la pasta. Saltea el calabacín en tiras, añade las gambas 3 minutos y mezcla."],["Quinoa con pavo y verduras","🌾","Almuerzo, Cena","25","75 g de quinoa, 130 g de pechuga de pavo, 120 g de calabacín, 80 g de pimiento, 10 g de aceite de oliva","Cuece la quinoa 15 minutos. Saltea el pavo en dados con la verdura y mezcla."],["Cuscús con garbanzos y verduras","🥘","Almuerzo, Cena","15","50 g de cuscús, 120 g de garbanzos cocidos, 120 g de calabacín, 80 g de zanahoria, 10 g de aceite de oliva","Hidrata el cuscús con agua caliente. Saltea la verdura con los garbanzos y sirve encima."],["Pollo al horno con patatas","🍗","Almuerzo","50","160 g de pechuga de pollo, 250 g de patata, 80 g de cebolla, 12 g de aceite de oliva","Coloca la patata y la cebolla con el aceite 30 minutos a 200 grados. Añade el pollo y hornea 18 minutos más."],["Ternera con patata y pimientos","🥩","Almuerzo","30","150 g de ternera magra, 250 g de patata, 150 g de pimiento, 10 g de aceite de oliva","Cuece o asa la patata. Saltea la ternera en tiras con el pimiento y sirve junto."],["Lomo con arroz y calabacín","🍚","Almuerzo","25","140 g de lomo de cerdo, 70 g de arroz, 200 g de calabacín, 8 g de aceite de oliva","Cuece el arroz. Haz el lomo a la plancha y saltea el calabacín con el aceite."],["Bacalao con tomate y patata","🐟","Almuerzo, Cena","30","200 g de bacalao, 220 g de patata, 120 g de tomate triturado, 15 g de aceite de oliva","Cuece la patata en rodajas. Calienta el tomate con el aceite, añade el bacalao y cuece 8 minutos."],["Tofu salteado con arroz y brócoli","🥦","Almuerzo, Cena","25","200 g de tofu, 60 g de arroz, 200 g de brócoli, 8 g de aceite de oliva","Cuece el arroz. Dora el tofu en dados y saltéalo con el brócoli cocido."],["Salmón al horno con patata y espárragos","🐟","Almuerzo, Cena","30","140 g de salmón, 180 g de patata, 200 g de espárragos, 3 g de aceite de oliva","Hornea la patata en rodajas 20 minutos a 200 grados. Añade el salmón y los espárragos 10 minutos más."],["Merluza a la plancha con patata y brócoli","🐟","Cena, Almuerzo","25","200 g de merluza, 180 g de patata, 200 g de brócoli, 14 g de aceite de oliva","Cuece la patata y el brócoli. Haz la merluza a la plancha 3 minutos por lado y aliña con el aceite."],["Pavo a la plancha con verduras y pan","🍗","Cena","20","160 g de pechuga de pavo, 250 g de verduras variadas, 50 g de pan, 15 g de aceite de oliva","Saltea la verdura con el aceite. Haz el pavo a la plancha y sirve con el pan."],["Tortilla francesa con ensalada y pan","🥚","Cena","10","2 huevos, 200 g de ensalada variada, 60 g de pan, 10 g de aceite de oliva","Bate los huevos y cuaja la tortilla. Aliña la ensalada con el resto del aceite."],["Revuelto de champiñones y gambas","🍄","Cena","15","2 huevos, 100 g de gambas, 200 g de champiñones, 50 g de pan, 8 g de aceite de oliva","Saltea los champiñones y las gambas, añade el huevo batido y remueve hasta que cuaje."],["Ensalada de atún, huevo y patata","🥗","Cena, Almuerzo","20","80 g de atún al natural, 1 huevo, 180 g de patata, 150 g de ensalada variada, 100 g de tomate, 12 g de aceite de oliva","Cuece la patata y el huevo. Trocea todo, mezcla con el atún y aliña."],["Ensalada de lentejas y queso fresco","🥗","Cena, Almuerzo","10","180 g de lentejas cocidas, 70 g de queso fresco, 100 g de tomate, 80 g de zanahoria, 8 g de aceite de oliva","Escurre las lentejas, mezcla con la verdura picada y el queso en dados y aliña."],["Fajitas de pollo y pimientos","🌮","Cena, Almuerzo","20","80 g de tortita de trigo, 140 g de pechuga de pollo, 180 g de pimiento, 40 g de cebolla, 8 g de aceite de oliva","Saltea el pollo y la verdura en tiras y rellena las tortitas calientes."],["Crema de calabacín y pollo a la plancha","🥣","Cena","25","250 g de calabacín, 100 g de patata, 140 g de pechuga de pollo, 40 g de pan, 14 g de aceite de oliva","Cuece el calabacín con la patata 18 minutos y tritura con parte del aceite. Sirve con el pollo a la plancha."],["Sepia a la plancha con arroz y verduras","🦑","Cena, Almuerzo","25","220 g de sepia, 60 g de arroz, 200 g de verduras variadas, 14 g de aceite de oliva","Cuece el arroz. Haz la sepia a fuego fuerte 3 minutos por lado y saltea la verdura."],["Tortitas de arroz con aguacate y huevo","🥑","Desayuno, Merienda","10","25 g de tortitas de arroz, 50 g de aguacate, 1 huevo","Cuece el huevo 10 minutos. Aplasta el aguacate sobre las tortitas y pon el huevo en rodajas."],["Tortitas de arroz con tomate y aceite","🍅","Desayuno, Merienda","5","35 g de tortitas de arroz, 100 g de tomate, 8 g de aceite de oliva, 40 g de pavo en lonchas","Ralla el tomate sobre las tortitas, añade el aceite y termina con el pavo."],["Patata con huevo y aceite","🥔","Desayuno","15","180 g de patata, 1 huevo, 5 g de aceite de oliva","Cuece la patata en dados 10 minutos, dórala con el aceite y añade el huevo hasta que cuaje."],["Plátano con aguacate y pipas","🍌","Desayuno, Media mañana, Merienda","3","120 g de plátano, 50 g de aguacate, 12 g de pipas de calabaza","Trocea la fruta y reparte las pipas por encima."]];
// RECETARIO: los platos de tu base de datos (solo los alimentos que combinabas) y todas sus variaciones.
// Con cada combinación se escriben el nombre, las cantidades para 1 persona y los pasos. setup los pasa a la pestaña Recambios
const PLATERIA = function () {
  const SUYOS = `1|avena,leche de cabra
2|kiwi
3|espinacas,merluza,patata
4|almendras,yogur griego
5|TORTILLA,atún al natural,huevo,pan
1|huevo,leche de cabra,pan,pechuga de pavo
3|arroz,calabacín,pechuga de pollo,pimiento,verduras variadas
4|arándanos,yogur griego
5|carne de kebab,espinacas,quinoa
1|TORTILLA,huevo,leche de cabra,pan
2|pechuga de pavo
3|arroz,pechuga de pollo,verduras variadas
24|almendras,kiwi
35|fideos,huevo,pechuga de pollo
3|fideos,pechuga de pollo,verduras variadas
4|almendras,natillas proteicas
5|TORTILLA,lechuga,pechuga de pavo,pechuga de pollo,tortita de trigo
3|espinacas,patata,salmón
4|almendras,arándanos,yogur griego
5|TORTILLA,atún al natural,clara de huevo,huevo,pan
2|arándanos
3|garbanzos cocidos,lentejas cocidas,pechuga de pavo,verduras variadas
5|salmón,verduras variadas
4|natillas proteicas
5|TORTILLA,carne de kebab,lechuga,tortita de trigo
1|huevo,pan integral,tomate
24|almendras,queso fresco batido
3|aceitunas,pasta integral,pechuga de pollo,tomate triturado
4|leche semidesnatada,plátano
5|lomo de cerdo,pimiento,queso crema,tortita de trigo
1|aguacate,pan de centeno,pavo en lonchas
24|leche semidesnatada,nueces,plátano
3|arroz,carne picada de ternera,salmorejo
4|queso curado,tortitas de arroz
5|canónigos,carne de kebab,pan de pita,yogur natural
1|TORTILLA,huevo,pan integral,tomate triturado
2|nueces,plátano,queso fresco batido
3|arroz,pechuga de pollo,pimiento
45|leche semidesnatada,pera,proteína en polvo
1|jamón serrano,leche semidesnatada,pan de centeno,queso crema
2|almendras,manzana,queso cottage
3|carne picada de ternera,garbanzos cocidos,pimiento,tomate triturado
4|atún al natural,tortitas de arroz
5|boniato,merluza
1|jamón cocido,pan integral,tomate
2|kiwi,queso curado
3|arroz,calabacín,lomo de cerdo
5|TORTILLA,espinacas,huevo,patata
1|pan de centeno,pavo en lonchas,queso crema,zumo de naranja
2|almendras,plátano,queso cottage
3|aceitunas,atún al natural,pasta integral,salmorejo
4|jamón serrano,tortitas de arroz
5|boniato,pechuga de pollo,pimiento
1|jamón serrano,pan integral,tomate triturado
3|arroz,atún al natural,maíz dulce,pimiento
5|crema de calabacín,salmón
2|anacardos,pera,yogur natural
3|jamón serrano,lentejas cocidas,patata,zanahoria
5|boniato,espárragos,merluza
1|jamón cocido,pan integral,queso crema,zumo de naranja
2|almendras,plátano,queso fresco batido
3|aceitunas,atún al natural,maíz dulce,pasta,tomate
24|nueces,pera,yogur griego
5|espinacas,pechuga de pollo,quinoa
1|jamón serrano,leche semidesnatada,pan,tomate triturado
2|avellanas,plátano
3|espinacas,garbanzos cocidos,huevo
4|nueces,queso cottage,tortitas de arroz
5|calabacín,leche semidesnatada,patata,pechuga de pavo
1|TORTAVENA,huevo,leche semidesnatada
2|kiwi,pistachos
3|arroz,leche de coco,pechuga de pollo,zanahoria
4|aguacate,pan integral,tomate
5|patata,sepia
1|clara de huevo,huevo,pan integral,tomate triturado
3|calabacín,pasta integral,pechuga de pollo,tomate triturado
4|atún al natural,pan integral
5|judías verdes,patata,salmón
1|TORTILLA,champiñones,clara de huevo,pan integral
2|manzana,nueces,queso cottage
3|carne picada de ternera,pasta integral,tomate triturado
4|lomo embuchado,pan integral,tomate
5|TORTILLA,huevo,patata,tomate
1|copos de maíz,jamón serrano,leche semidesnatada,manzana
2|almendras,mandarina,yogur griego
3|arroz,champiñones,lomo de cerdo
4|pavo en lonchas,plátano,tortitas de arroz
5|ensalada variada,garbanzos cocidos,huevo,tomate
1|TORTILLA,aguacate,huevo,pan integral
2|almendras,manzana,yogur natural
3|garbanzos cocidos,pechuga de pollo,zanahoria
5|aguacate,cebolla,pechuga de pollo,pimiento,tortita de trigo
1|atún al natural,pan,tomate
3|aceitunas,arroz,maíz dulce,pechuga de pollo
24|plátano,queso fresco batido
5|crema de calabacín,huevo,pan integral
2|nueces,pera,yogur natural
3|aceitunas,atún al natural,maíz dulce,pasta integral
24|plátano,queso cottage
4|pan integral,pavo en lonchas,queso curado
5|canónigos,lubina,patata
1|aguacate,huevo,pan integral
2|leche semidesnatada,manzana,nueces
3|patata,salmorejo,salmón
14|jamón serrano,pan integral,tomate
5|boniato,solomillo de cerdo,zanahoria
14|pan integral,pavo en lonchas,tomate
24|nueces,plátano
4|pan integral,queso curado
5|boniato,canónigos,ternera magra
1|copos de maíz,jamón cocido,leche semidesnatada
2|mandarina,pistachos,queso fresco batido
3|arroz,champiñones,solomillo de cerdo
5|TORTILLA,crema de calabacín,huevo
1|jamón serrano,pan de centeno,tomate
2|almendras,leche semidesnatada,plátano
3|atún al natural,pasta integral,tomate triturado
4|leche semidesnatada,nueces
1|aguacate,leche semidesnatada,pan integral,pavo en lonchas
1|jamón cocido,pan de centeno,queso crema,zumo de naranja
1|jamón serrano,leche semidesnatada,pan de centeno,tomate
2|queso cottage,tortitas de arroz
3|aceitunas,atún al natural,maíz dulce,pasta integral,salmorejo
5|merluza,patata
1|naranja,pan de centeno,pavo en lonchas,queso crema,zumo de naranja
2|kiwi,nueces,queso fresco batido
3|lentejas cocidas,pechuga de pollo,zanahoria
5|boniato,canónigos,lomo de cerdo
1|huevo,pan integral
24|nueces,queso fresco batido
3|carne picada de ternera,garbanzos cocidos,tomate triturado
4|pavo en lonchas,queso curado,tortitas de arroz
5|aceitunas,canónigos,maíz dulce,pechuga de pollo,tortita de trigo
2|naranja,queso curado
2|almendras,pera,queso curado
3|aceitunas,arroz,atún al natural,maíz dulce
5|lomo de cerdo,patata,zanahoria
3|aceitunas,arroz,pechuga de pollo,zanahoria
5|cebolla,pimiento,queso crema,ternera magra,tortita de trigo
2|aceitunas,queso cottage,tortitas de arroz
24|pera,queso curado
5|arroz,merluza
2|almendras,queso cottage,tortitas de arroz
3|aceitunas,carne picada de ternera,pasta integral,tomate triturado
5|arroz,champiñones,pechuga de pollo
1|TORTILLA,huevo,pan integral,tomate
3|atún al natural,maíz dulce,pasta integral
35|boniato,solomillo de cerdo
1|pan integral,pavo en lonchas,queso crema,zumo de naranja
4|leche semidesnatada,plátano,tortitas de arroz
5|boniato,calabacín,salmón
1|jamón cocido,pan de centeno,tomate triturado
2|kiwi,nueces
3|arroz,maíz dulce,pechuga de pollo,zanahoria
5|TORTILLA,boniato,clara de huevo,espinacas,huevo
1|TORTILLA,clara de huevo,huevo,pan integral,tomate triturado
3|lentejas cocidas,lomo de cerdo,patata,pimiento
4|leche semidesnatada,pera
1|jamón serrano,leche semidesnatada,pan integral,queso crema
3|lentejas cocidas,patata,pimiento,zanahoria
1|aguacate,pan integral,pavo en lonchas
3|arroz,pechuga de pollo,pimiento,salmorejo
5|lomo de cerdo,patata,pimiento
3|carne picada de ternera,pasta integral,salmorejo,tomate triturado
35|arroz,lomo de cerdo,pimiento
1|TORTILLA,clara de huevo,huevo,pan de centeno,tomate triturado
2|nueces,pera
1|jamón cocido,leche semidesnatada,pan de centeno,queso crema
2|nueces,plátano,queso cottage
2|almendras,pera,queso cottage
35|boniato,lomo de cerdo,pimiento
3|arroz,carne picada de ternera,pimiento,tomate triturado
4|almendras,leche semidesnatada
5|crema de calabacín,merluza
1|TORTILLA,aguacate,huevo,kiwi,pan integral,queso curado
5|TORTILLA,clara de huevo,espinacas,huevo,patata
2|kiwi,pan,pechuga de pavo
4|almendras,fresas,proteína en polvo
4|almendras,natillas proteicas,proteína en polvo,yogur griego
1|huevo,leche de cabra,pan
2|pan,pechuga de pavo
4|almendras,arándanos,proteína en polvo,yogur griego
4|almendras,natillas proteicas,proteína en polvo
5|TORTILLA,carne de kebab,lechuga,tortita de trigo,yogur griego
3|pechuga de pollo,quinoa,verduras variadas
1|pan integral,pechuga de pavo,tomate
2|manzana,nueces
3|alubias cocidas,cebolla,espinacas
4|chocolate negro,proteína en polvo
5|jamón cocido,mozzarella,pechuga de pollo,pizza,queso tierno,tomate triturado,tortita de trigo
2|almendras,manzana
5|hamburguesa de pollo,patata
1|avena,plátano,yogur griego
2|mandarina,naranja,proteína en polvo
3|cebolla,jamón serrano,lentejas cocidas,patata,zanahoria
4|chocolate negro,nueces
5|calabacín,huevo,pan integral,pavo en lonchas
1|avena,chocolate negro,leche semidesnatada
2|proteína en polvo,yogur natural
4|fresas
5|huevo,jamón serrano,judías verdes
1|crema de cacahuete,pan integral,plátano,queso fresco
2|nueces,proteína en polvo
3|brócoli,pasta integral,pechuga de pollo
4|chocolate negro,queso fresco batido
5|aceitunas,cebolla,huevo,lomo de cerdo,patata,tomate
1|avena,leche semidesnatada,plátano
3|carne picada de pollo,cebolla,pasta integral,tomate triturado
5|TORTILLA,canónigos,clara de huevo,huevo,jamón serrano,tomate
1|avena,kiwi,leche semidesnatada,proteína en polvo
3|guisantes,patata,solomillo de cerdo,zanahoria
4|chocolate negro,tortitas de arroz
5|cebolla,pechuga de pollo,pimiento,tortita de trigo
1|plátano,proteína en polvo,tortitas de arroz
3|carne picada de ternera,pasta integral,queso rallado,tomate
4|pan integral,pavo en lonchas
5|berenjena,patata,sepia
5|mozzarella,patata,salmón
1|TORTILLA,huevo,pavo en lonchas,tortitas de arroz
3|arroz,calabacín,chuleta de cerdo
24|proteína en polvo
1|TORTILLA,clara de huevo,huevo,pavo en lonchas,tortitas de arroz
3|albóndigas de pollo,lentejas cocidas,zanahoria
24|almendras,proteína en polvo
5|arroz,calabacín,hamburguesa de pollo
1|manzana,tortitas de arroz,yogur proteico
3|arroz,zanahoria
5|boniato,calabacín,huevo
1|pera,proteína en polvo,tortitas de arroz
5|calabacín,carne de kebab,pan,tortita de trigo
1|plátano,tortitas de arroz,yogur proteico
3|arroz,pechuga de pollo,zanahoria
5|berenjena,carne de kebab,tortita de trigo
1|jamón cocido,leche semidesnatada,pan integral,proteína en polvo,tomate,zumo de naranja
3|garbanzos cocidos,lomo de cerdo,pimiento
5|TORTILLA,huevo,patata
24|almendras,plátano
4|jamón serrano,pan integral
5|atún al natural,salmorejo
4|queso cottage
5|pechuga de pollo,pimiento,queso crema,tortita de trigo
24|plátano,queso curado
5|boniato,merluza,pimiento
1|jamón cocido,leche semidesnatada,pan integral,proteína en polvo,tomate triturado,zumo de naranja
5|huevo,salmorejo
2|kiwi,mandarina,nueces
3|aceitunas,carne picada de ternera,pasta integral
5|boniato,pimiento,salmón
1|avena,crema de cacahuete,leche semidesnatada
2|pavo en lonchas,tortitas de arroz
3|champiñones,patata,pechuga de pollo
5|lomo de cerdo,pasta,tomate triturado
2|nueces,plátano,yogur griego
3|patata,pechuga de pollo,zanahoria
4|avena,leche semidesnatada,proteína en polvo
5|arroz,ensalada variada,lomo de cerdo,pepino,tomate
1|TORTAVENA,avena,huevo,plátano
2|almendras,pavo en lonchas
3|espinacas,pasta,pechuga de pollo
4|crema de cacahuete,manzana,proteína en polvo
5|arroz,espárragos,salmón
1|TORTILLA,huevo,pan integral
2|manzana,nueces,pavo en lonchas
3|arroz,calabacín,pechuga de pollo
4|crema de cacahuete,plátano,proteína en polvo
5|canónigos,patata,salmón,tomate
3|arroz,calabacín,ternera magra
4|avena,proteína en polvo
5|judías verdes,patata,pechuga de pollo
3|arroz,carne picada de ternera,pimiento
4|nueces,plátano,proteína en polvo
5|boniato,ensalada variada,pechuga de pavo
2|TORTILLA,huevo,pavo en lonchas,pera
3|carne picada de ternera,pasta,pimiento,tomate triturado
4|almendras,manzana,proteína en polvo
5|arroz,judías verdes,pechuga de pavo
3|arroz,berenjena,pechuga de pollo
4|manzana,yogur proteico
5|calabacín,patata,salmón
3|albóndigas de pollo,arroz,zanahoria
5|boniato,calabacín,merluza
3|carne picada de ternera,pasta,pasta integral
5|patata,salmón,zanahoria
35|lomo de cerdo,patata
5|TORTILLA,calabacín,huevo,pavo en lonchas
1|TORTAVENA,avena,chocolate negro,huevo
3|boniato,pechuga de pollo
1|atún al natural,pan,pimiento
5|crema de calabacín,huevo
3|TORTILLA,canónigos,cebolla,patata
4|chocolate negro,yogur natural
5|carne picada de pollo,pasta,tomate triturado
2|manzana,pera,proteína en polvo
3|arroz,solomillo de cerdo
5|mozzarella,pechuga de pavo,pizza,tortita de trigo
1|avena,leche semidesnatada
2|manzana,proteína en polvo
5|hamburguesa de pollo,pan,pimiento
2|mandarina,proteína en polvo
3|arroz,pechuga de pollo
5|fideos,pechuga de pollo
4|almendras,arándanos,proteína en polvo
3|pasta,pechuga de pollo,verduras variadas
3|atún al natural,garbanzos cocidos,tomate frito
35|boniato,calabacín,pechuga de pollo
3|carne picada de ternera,garbanzos cocidos,tomate frito
5|calabacín,merluza,patata
3|carne picada de ternera,pasta integral,tomate frito
4|nueces,queso cottage
3|lomo de cerdo,pasta integral,tomate frito
4|pechuga de pavo,tortitas de arroz
5|patata,salmón
3|aceitunas,atún al natural,pasta integral
5|boniato,lomo de cerdo
3|arroz,pechuga de pollo,tomate frito
5|merluza,patata,pimiento
3|arroz,huevo,tomate frito
4|manzana,queso cottage
5|pechuga de pollo,pimiento,tortita de trigo
1|TORTILLA,clara de huevo,pavo en lonchas,tortitas de arroz
3|pasta integral,solomillo de cerdo,zanahoria
5|berenjena,boniato,merluza
1|manzana,proteína en polvo,tortitas de arroz
3|berenjena,patata,solomillo de cerdo
5|TORTILLA,calabacín,huevo,mozzarella,patata
1|TORTILLA,clara de huevo,huevo,tortitas de arroz
3|arroz,berenjena,carne picada de pollo
5|calabacín,huevo,patata
3|calabacín,lomo de cerdo,pasta integral
5|huevo,jamón cocido,pizza,queso rallado,tomate frito,tortita de trigo
3|garbanzos cocidos,pechuga de pollo,pimiento
5|champiñones,jamón cocido,pizza,queso rallado,tomate frito,tortita de trigo
4|pera,queso cottage
5|aceitunas,atún al natural,pizza,queso rallado,tomate frito,tortita de trigo
24|kiwi,queso fresco batido
3|arroz,carne picada de ternera,tomate triturado
3|patata,pechuga de pollo,pimiento
1|pan integral,pavo en lonchas,plátano
34|atún al natural
34|huevo,verduras variadas
5|carne de kebab,huevo,queso rallado,tortita de trigo
5|merluza
24|yogur proteico
5|atún al natural,mozzarella,pavo en lonchas,pizza,tomate triturado,tortita de trigo
2|manzana
4|tortitas de arroz
1|TORTILLA,espinacas,huevo,pan integral
3|pechuga de pollo,verduras variadas
5|atún al natural,pavo en lonchas,pizza,queso tierno,tomate triturado,tortita de trigo
1|pan integral,pechuga de pavo,plátano
3|carne picada de ternera,patata,queso tierno
3|pasta integral,pechuga de pollo
5|pan de hamburguesa,ternera magra
24|pera,queso fresco batido
5|boniato,lubina
5|boniato,salmón
3|arroz,huevo,tomate triturado
5|lubina,patata
3|boniato,carne picada de ternera,tomate frito
5|champiñones,pechuga de pavo,pizza,queso rallado,tomate frito,tortita de trigo
3|pasta integral,pechuga de pollo,pimiento
3|lomo de cerdo,pasta integral,tomate triturado
5|atún al natural,maíz dulce,pizza,queso rallado,tomate frito,tortita de trigo
3|huevo,lomo de cerdo,verduras variadas
5|atún al natural,pimiento,pizza,queso rallado,tomate frito,tortita de trigo
3|boniato,carne picada de ternera,pimiento
4|pechuga de pavo,plátano
5|huevo,jamón serrano,verduras variadas
3|aceitunas,maíz dulce,pasta integral,pechuga de pollo
1|almendras,jamón cocido,kiwi,leche semidesnatada,pan integral,proteína en polvo,tomate,zumo de naranja
3|arroz,lomo de cerdo,tomate triturado
1|jamón cocido,leche semidesnatada,manzana,nueces,pan integral,proteína en polvo,tomate,zumo de naranja
3|calabacín,patata,pechuga de pollo
5|hamburguesa de ternera,pan de hamburguesa,patata,queso tierno,tomate
5|lubina,patata,pimiento
5|huevo,jamón serrano,pan integral,verduras variadas
4|plátano,queso curado,tortitas de arroz
4|pera,queso curado,tortitas de arroz
5|jamón cocido,pimiento,pizza,queso rallado,tomate frito,tortita de trigo
4|nueces,queso fresco batido,tortitas de arroz
2|almendras,pera
4|pechuga de pavo,plátano,tortitas de arroz
3|boniato,carne picada de ternera,verduras variadas
3|pasta integral,pechuga de pollo,tomate frito
4|kiwi,pechuga de pavo,tortitas de arroz
5|patata,salmón,verduras variadas
4|jamón serrano,nueces,tortitas de arroz
5|huevo,jamón cocido,pan integral,verduras variadas
3|carne picada de ternera,patata,tomate triturado
5|atún al natural,champiñones,pizza,queso rallado,tomate frito,tortita de trigo
3|lomo de cerdo,patata,verduras variadas
5|boniato,lubina,verduras variadas
5|boniato,salmón,verduras variadas
3|calabacín,pasta integral,pechuga de pollo,tomate frito
4|pechuga de pavo,pera,tortitas de arroz
5|lubina,patata,verduras variadas
4|kiwi,queso fresco batido,tortitas de arroz
2|manzana,queso fresco batido
3|boniato,lomo de cerdo,verduras variadas
5|champiñones,patata,salmón`.split('\n');
  const MOM = ['', 'Desayuno', 'Media mañana', 'Almuerzo', 'Merienda', 'Cena'];
  const lista = t => t.split(',').map(x => x.trim()).filter(String);
  const en = (l, f) => f.filter(x => l.includes(x));
  const PAN = lista('pan,pan integral,pan de centeno,pan de pita,pan de molde integral,pan tostado integral,biscotes'), HID = lista('arroz,arroz integral,quinoa,cuscús,bulgur,patata,boniato,gnocchi'), PASTA = lista('pasta,pasta integral,fideos'), LEG = lista('lentejas cocidas,garbanzos cocidos,alubias cocidas');
  const CAR = lista('pechuga de pollo,contramuslo de pollo,pechuga de pavo,conejo,ternera magra,carne picada de ternera,carne picada de pollo,lomo de cerdo,solomillo de cerdo,chuleta de cerdo,cordero,carne de kebab,hamburguesa de pollo,hamburguesa de ternera,albóndigas de pollo'), PES = lista('merluza,bacalao,lubina,dorada,lenguado,rape,trucha,salmón,atún fresco,caballa,boquerones,sardinas en lata,gambas,calamares,sepia,mejillones,pulpo,atún al natural');
  const FIA = lista('pavo en lonchas,pollo en lonchas,jamón cocido,jamón serrano,lomo embuchado,cecina,salmón ahumado'), VEG = lista('tofu,tempeh,edamame'), PROT = CAR.concat(PES, VEG);
  const FRU = lista('manzana,pera,plátano,naranja,mandarina,kiwi,fresas,arándanos,frambuesas,melocotón,melón,sandía,piña,uvas,mango,ciruelas,cerezas'), SEC = lista('nueces,almendras,avellanas,anacardos,pistachos,cacahuetes,crema de cacahuete,pipas de calabaza,pipas de girasol,semillas de chía'), LAC = lista('yogur natural,yogur griego,yogur griego 0 %,yogur proteico,yogur de soja,queso fresco batido,queso cottage,requesón,kéfir'), LEC = lista('leche semidesnatada,leche desnatada,leche entera,leche de cabra,bebida de avena,bebida de soja,bebida de almendras');
  const HOJ = lista('lechuga,canónigos,rúcula,ensalada variada'), SAL = lista('tomate triturado,tomate frito,salmorejo'), FRIO = lista('queso fresco,queso crema,queso curado,queso tierno,mozzarella,queso feta,queso de cabra,queso havarti'), CRE = lista('crema de calabacín,crema de calabaza,crema de verduras,gazpacho,salmorejo');
  // Gramos para 1 persona: [en una comida, en un desayuno o tentempié]
  const G = {huevo: [2, 1], 'clara de huevo': [100, 100], 'aceite de oliva': [10, 5], pan: [60, 60], 'pan integral': [60, 60], 'pan de centeno': [70, 60], 'pan de pita': [60, 60], 'pan de molde integral': [56, 56], 'pan tostado integral': [40, 40], biscotes: [40, 40], 'pan de hamburguesa': [60, 60], 'tortita de trigo': [80, 40], 'tortitas de arroz': [30, 30], avena: [45, 45], muesli: [45, 45], granola: [40, 40], 'copos de maíz': [40, 40],
    arroz: [75, 75], 'arroz integral': [75, 75], quinoa: [70, 70], 'cuscús': [70, 70], bulgur: [70, 70], patata: [250, 180], boniato: [220, 150], gnocchi: [180, 180], pasta: [80, 80], 'pasta integral': [80, 80], fideos: [60, 60], 'lentejas cocidas': [220, 100], 'garbanzos cocidos': [200, 100], 'alubias cocidas': [200, 100], hummus: [60, 50],
    'jamón serrano': [40, 30], 'jamón cocido': [60, 50], 'pavo en lonchas': [60, 50], 'pollo en lonchas': [60, 50], 'lomo embuchado': [40, 30], cecina: [40, 30], 'salmón ahumado': [60, 50], 'atún al natural': [110, 60], 'sardinas en lata': [90, 60], gambas: [160, 100], calamares: [180, 100], sepia: [180, 100], mejillones: [180, 100], pulpo: [150, 100], tofu: [170, 80], tempeh: [130, 80], edamame: [130, 80], 'carne de kebab': [130, 80], 'hamburguesa de pollo': [130, 100], 'hamburguesa de ternera': [130, 100], 'albóndigas de pollo': [150, 100],
    'queso fresco': [80, 70], 'queso crema': [25, 20], 'queso curado': [30, 25], 'queso tierno': [30, 25], 'queso havarti': [30, 25], mozzarella: [60, 50], 'queso feta': [40, 30], 'queso de cabra': [40, 30], 'queso rallado': [25, 20], 'queso parmesano': [15, 10], 'yogur natural': [125, 200], 'yogur griego': [125, 150], 'yogur griego 0 %': [150, 170], 'yogur proteico': [150, 160], 'yogur de soja': [125, 200], 'queso fresco batido': [150, 180], 'queso cottage': [150, 150], 'requesón': [100, 100], 'kéfir': [200, 200], 'natillas proteicas': [120, 120], 'proteína en polvo': [25, 25], 'zumo de naranja': [150, 150], 'chocolate negro': [10, 10],
    'plátano': [100, 100], manzana: [150, 150], pera: [150, 150], naranja: [180, 180], mandarina: [140, 140], kiwi: [150, 150], fresas: [150, 150], 'arándanos': [80, 80], frambuesas: [100, 100], 'melocotón': [160, 160], 'melón': [200, 200], 'sandía': [250, 250], 'piña': [150, 150], uvas: [120, 120], mango: [130, 130], ciruelas: [120, 120], cerezas: [120, 120], aguacate: [50, 40], guacamole: [50, 40], aceitunas: [25, 20], mantequilla: [10, 8], 'crema de cacahuete': [20, 15], 'semillas de chía': [12, 10],
    'tomate triturado': [100, 60], 'tomate frito': [80, 40], salmorejo: [200, 200], gazpacho: [250, 250], 'crema de calabacín': [250, 250], 'crema de calabaza': [250, 250], 'crema de verduras': [250, 250], cebolla: [60, 40], 'maíz dulce': [50, 40], tomate: [120, 80], lechuga: [60, 40], 'canónigos': [50, 30], 'rúcula': [40, 30], 'ensalada variada': [100, 60], espinacas: [120, 60], remolacha: [80, 60], pepino: [100, 60], guisantes: [80, 60], pisto: [180, 120], 'leche de coco': [80, 80], 'bebida de almendras': [200, 200]};
  const gramos = (f, chico) => { const v = G[f]; return v ? v[chico ? 1 : 0] : LEC.includes(f) ? 200 : SEC.includes(f) ? 20 : CAR.includes(f) || PES.includes(f) ? 150 : 150; };
  const CORTO = {'pechuga de pollo': 'pollo', 'contramuslo de pollo': 'contramuslo de pollo', 'pechuga de pavo': 'pavo', 'ternera magra': 'ternera', 'atún al natural': 'atún', 'sardinas en lata': 'sardinas', 'pavo en lonchas': 'pavo', 'pollo en lonchas': 'pollo', 'lentejas cocidas': 'lentejas', 'garbanzos cocidos': 'garbanzos', 'alubias cocidas': 'alubias', 'verduras variadas': 'verduras', 'ensalada variada': 'ensalada', 'tomate triturado': 'tomate', 'tomate frito': 'tomate', 'clara de huevo': 'claras', 'tortita de trigo': 'tortita', 'leche semidesnatada': 'leche', 'leche desnatada': 'leche', 'leche entera': 'leche', 'maíz dulce': 'maíz', 'proteína en polvo': 'proteína', 'carne picada de ternera': 'carne picada', 'yogur griego 0 %': 'yogur griego', 'judías verdes': 'judías verdes'};
  const n = f => CORTO[f] || f, mayus = t => t.charAt(0).toUpperCase() + t.slice(1);
  const uno = l => l.filter((x, i) => l.indexOf(x) === i);
  const y = l => { l = uno(l); return l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + (/^h?i(?!e)/.test(l[l.length - 1]) ? ' e ' : ' y ') + l[l.length - 1]; };
  const art = f => { const t = n(f), w = t.split(' ')[0]; return (/^(nueces)$|as$/.test(w) ? 'las ' : /[oe]s$/.test(w) && !/^(kéfir)$/.test(w) ? 'los ' : /a$|^(leche|carne|coliflor)$/.test(w) ? 'la ' : 'el ') + t; };
  const las = l => y(l.map(art));
  // Lo que no pasa por la sartén: se añade al servir
  const FRESCO = PAN.concat(FRIO, FRU, SEC, LAC, LEC, HOJ, FIA, lista('aguacate,guacamole,aceitunas,queso rallado,queso parmesano,maíz dulce,hummus,pepino,remolacha,pan de hamburguesa,tortitas de arroz,atún al natural,sardinas en lata,zumo de naranja,chocolate negro,salmorejo,gazpacho,mantequilla,crema de cacahuete'));
  const sarten = l => l.filter(x => !FRESCO.includes(x)), frio = l => l.filter(x => FRESCO.includes(x));
  const cocinar = (l, fin) => { const s = sarten(l), k = frio(l); return (s.length ? 'Saltea ' + las(s) + ' con el aceite' + (fin ? ' y ' + fin : '') + '. ' : fin ? mayus(fin) + '. ' : '') + (k.length ? 'Añade ' + las(k) + ' al servir.' : ''); };
  const con = l => l.length ? ' con ' + y(l.map(n)) : '';
  const EMO = [[/pizza/i, '🍕'], [/hamburguesa/i, '🍔'], [/fajita|kebab/i, '🌯'], [/^(tostada|pan )/i, '🍞'], [/bocadillo|sándwich/i, '🥪'], [/porridge|muesli|granola|copos/i, '🥣'], [/batido/i, '🥤'], [/tortitas de avena/i, '🥞'], [/crema de|gazpacho|salmorejo|sopa/i, '🥣'], [/ensalada|bol /i, '🥗'], [/pasta/i, '🍝'], [/lentejas|garbanzos|alubias/i, '🍲'], [/tortilla|revuelto|huevo/i, '🍳'], [/pollo|pavo/i, '🍗'], [/gambas|calamares|sepia|pulpo|mejillones/i, '🦐'], [/merluza|bacalao|lubina|dorada|salmón|atún|trucha|lenguado|rape|caballa|boquerones|sardinas/i, '🐟'], [/ternera|cerdo|cordero|carne|conejo|chuleta/i, '🥩'], [/tofu|tempeh/i, '🥢'], [/arroz/i, '🍚'], [/salteado|quinoa|cuscús|bulgur/i, '🥘'], [/plátano/i, '🍌'], [/manzana/i, '🍎'], [/pera/i, '🍐'], [/kiwi/i, '🥝'], [/fresas|frambuesas/i, '🍓'], [/arándanos/i, '🫐'], [/naranja|mandarina/i, '🍊'], [/melocotón/i, '🍑'], [/uvas|ciruelas/i, '🍇'], [/piña/i, '🍍'], [/mango/i, '🥭'], [/sandía|melón/i, '🍉'], [/cerezas/i, '🍒'], [/yogur|queso|requesón|kéfir|natillas/i, '🥛'], [/almendras|nueces|avellanas|pistachos|anacardos/i, '🥜']];
  const PIEZA = {huevo: k => k + (k > 1 ? ' huevos' : ' huevo')};
  const horno = f => ['contramuslo de pollo', 'lubina', 'dorada', 'bacalao', 'cordero', 'conejo', 'trucha'].includes(f);

  // De una lista de alimentos a un plato completo
  function plato(mom, f) {
    f = uno(f);
    if (en(CRE, f).length) f = f.filter(x => x !== 'TORTILLA');
    const tiene = k => f.includes(k), pan = en(PAN, f)[0], hid = en(HID, f)[0], pas = en(PASTA, f)[0], leg = en(LEG, f)[0], lac = en(LAC, f)[0], lec = en(LEC, f)[0], fru = en(FRU, f), sec = en(SEC, f), prot = en(PROT, f), hue = tiene('huevo') || tiene('clara de huevo'), cru = en(CRE, f)[0];
    const sin = l => f.filter(x => !l.includes(x) && x !== 'aceite de oliva' && !['PLATO', 'TORTILLA', 'TORTAVENA', 'pizza'].includes(x)), chico = /^[124]+$/.test(mom);
    let nombre = '', pasos = '', min = 10, grasa = false;
    const ya = t => { nombre = t; };
    if (tiene('TORTAVENA')) { if (!tiene('avena')) f.push('avena'); if (!tiene('huevo')) f.push('huevo'); const r = sin(['avena', 'huevo'].concat(lec || [])); ya('Tortitas de avena' + con(r)); min = 15; pasos = 'Tritura la avena con el huevo' + (lec ? ' y ' + art(lec) : '') + (tiene('plátano') ? ' y el plátano' : '') + '. Haz las tortitas en la sartén, 2 minutos por cada lado' + (r.filter(x => x !== 'plátano').length ? ', y sirve con ' + las(r.filter(x => x !== 'plátano')) : '') + '.'; }
    else if (tiene('pizza')) { const r = sin(['tortita de trigo', 'tomate frito', 'tomate triturado', 'queso rallado']); if (!en(SAL, f).length) f.push('tomate triturado'); if (!en(['queso rallado', 'mozzarella', 'queso tierno'], f).length) f.push('queso rallado'); ya('Pizza rápida' + con(r)); min = 15; pasos = 'Extiende el tomate sobre la tortita, reparte el resto y termina con el queso. Hornea 8 minutos a 200 grados.'; }
    else if (tiene('pan de hamburguesa')) { const p = prot[0] || 'hamburguesa de ternera', q = p === 'ternera magra' ? 'hamburguesa de ternera' : p; if (q !== p || !prot[0]) f = f.filter(x => x !== p).concat(q); ya(mayus(n(q)) + (/^hamburguesa/.test(q) ? '' : ' en pan') + con(sin(['pan de hamburguesa', q]))); min = 15; grasa = true; pasos = 'Haz la carne en la sartén 4 minutos por cada lado. Tuesta el pan y monta la hamburguesa. Sirve el resto al lado.'; }
    else if (tiene('tortita de trigo')) { const p = prot[0] || (hue ? 'huevo' : ''); ya((p === 'carne de kebab' ? 'Kebab casero' : 'Fajitas' + (p ? ' de ' + n(p) : '')) + con(sin(['tortita de trigo', p]))); min = 15; grasa = true; pasos = (sarten(sin(['tortita de trigo'])).length ? 'Saltea ' + las(sarten(sin(['tortita de trigo']))) + ' en la sartén. ' : '') + 'Calienta las tortitas, rellena con todo y enrolla.'; }
    else if (tiene('TORTILLA') || (hue && !pan && !hid && !pas && !leg && !prot.length && !cru && !tiene('tortitas de arroz'))) { if (!hue) f.push('huevo'); const r = sin(['huevo', 'clara de huevo'].concat(pan || [], chico && lec ? [lec] : [], 'tortitas de arroz')), solo = en(['patata'], f); const den = r.filter(x => !FRU.concat(SEC, LAC, HOJ, LEC, ['aguacate', 'guacamole', 'zumo de naranja', 'chocolate negro', 'remolacha', 'maíz dulce', 'hummus', 'aceitunas', 'pepino', 'boniato']).includes(x)), lado = r.filter(x => !den.includes(x)); ya((tiene('champiñones') || tiene('tomate triturado') ? 'Revuelto' : 'Tortilla') + (den.length ? ' de ' + y(den.map(n)) : ' francesa') + con(lado) + (pan ? (lado.length ? ' y ' : ' con ') + n(pan) : '') + (tiene('tortitas de arroz') ? ' con tortitas de arroz' : '') + (chico && lec ? ' y leche' : '')); min = solo.length ? 30 : 12; grasa = true; pasos = (sarten(r).length ? 'Cocina primero ' + las(sarten(r)) + ' en la sartén con el aceite. ' : '') + (den.some(x => FRESCO.includes(x)) ? 'Mezcla el huevo batido con ' + las(den.filter(x => FRESCO.includes(x))) + ' y cuaja a fuego suave.' : (sarten(r).length ? 'Añade el huevo batido' : 'Bate el huevo') + ' y cuaja a fuego suave.') + (lado.filter(x => FRESCO.includes(x)).length ? ' Acompaña con ' + las(lado.filter(x => FRESCO.includes(x))) + '.' : '') + (pan ? ' Sirve con el pan tostado.' : ''); }
    else if (tiene('tortitas de arroz')) { ya('Tortitas de arroz' + con(sin(['tortitas de arroz']))); min = 4; pasos = 'Reparte lo que va encima sobre las tortitas' + (fru.length ? ' y toma la fruta al lado' : '') + '.'; }
    else if (tiene('avena') || tiene('muesli') || tiene('granola') || tiene('copos de maíz')) { const c = en(['avena', 'muesli', 'granola', 'copos de maíz'], f)[0]; if (!lec && !lac) f.push('leche semidesnatada'); const b = lac || lec || 'leche semidesnatada'; if (c === 'avena' && !lac) { ya('Porridge de avena' + con(sin(['avena', b]))); pasos = 'Calienta la avena con la leche 5 minutos, sin dejar de remover. Añade el resto por encima.'; min = 8; } else { ya(lac ? 'Bol de ' + n(lac) + con(sin([lac])) : mayus(n(c)) + con([b].concat(sin([c, b])))); pasos = 'Pon ' + art(b) + ' en un bol y añade el resto por encima.'; min = 5; } }
    else if (tiene('proteína en polvo')) { const r = sin(['proteína en polvo'].concat(sec, tiene('chocolate negro') ? ['chocolate negro'] : [])); if (!r.some(x => LEC.concat(LAC).includes(x)) && !pan) f.push('leche semidesnatada'); if (pan) { ya((pan === 'pan integral' ? 'Tostada integral' : 'Tostada') + con(sin([pan, 'proteína en polvo', 'zumo de naranja'].concat(lec || []))) + ' y batido'); } else ya('Batido de proteína' + con(sin(['proteína en polvo', 'leche semidesnatada']))); min = 5; pasos = 'Bate la proteína con ' + (lec || !lac ? 'la leche' : art(lac)) + (fru.length ? ' y la fruta' : '') + '.' + (sec.length || pan ? ' Toma el resto al lado.' : ''); }
    else if (cru && !hid && !pas) { const r = sin([cru]); r.sort((a, b) => PROT.includes(b) - PROT.includes(a)); ya(mayus(n(cru)) + con(r)); min = 15; grasa = !!r.length && !tiene('salmorejo'); pasos = (en(['huevo'], r).length ? 'Cuece los huevos 10 minutos. ' : '') + (sarten(r.filter(x => x !== 'huevo')).length ? 'Haz ' + las(sarten(r.filter(x => x !== 'huevo'))) + ' en la sartén. ' : '') + 'Sirve ' + (/crema/.test(cru) ? 'la crema caliente' : art(cru) + ' bien frío') + (r.length ? ' con ' + las(r) + ' al lado' : '') + '.'; }
    else if (pan && !hid && !leg && !(prot.some(x => !['atún al natural', 'sardinas en lata', 'pechuga de pavo', 'pechuga de pollo'].includes(x)))) { const beb = en(LEC.concat('zumo de naranja', 'kiwi', 'naranja', 'manzana', 'pera'), f), r = sin([pan].concat(beb)); ya((pan === 'pan integral' ? 'Tostada integral' : pan === 'pan de centeno' ? 'Tostada de centeno' : pan === 'pan de molde integral' ? 'Sándwich' : pan === 'pan de pita' ? 'Pan de pita' : pan === 'biscotes' ? 'Biscotes' : pan === 'pan tostado integral' ? 'Pan tostado' : 'Tostada') + con(r.concat(beb))); grasa = !r.some(x => ['aguacate', 'queso crema', 'queso curado', 'crema de cacahuete', 'mantequilla', 'hummus', 'plátano'].includes(x)); min = hue ? 10 : 5; pasos = (sarten(r).filter(x => x !== 'tomate' && x !== 'huevo').length ? 'Haz ' + las(sarten(r).filter(x => x !== 'tomate' && x !== 'huevo')) + ' en la sartén. ' : '') + (hue ? 'Haz el huevo en la sartén, sin apenas aceite. ' : '') + 'Tuesta el pan' + (r.length ? ' y pon encima ' + las(r) : '') + '.' + (beb.length ? ' Acompaña con ' + las(beb) + '.' : ''); }
    else if (pas) { const r = sin([pas]).sort((a, b) => PROT.includes(b) - PROT.includes(a)); ya((pas === 'fideos' ? 'Sopa de fideos' : mayus(n(pas))) + con(r)); min = 25; grasa = true; pasos = pas === 'fideos' ? 'Cocina el resto en agua con sal hasta que esté tierno. Añade los fideos y cuece 4 minutos.' : 'Cuece la pasta en agua con sal. ' + cocinar(r, 'mezcla con la pasta escurrida'); }
    else if (leg) { const r = sin([leg]).sort((a, b) => PROT.includes(b) - PROT.includes(a)), fr = en(HOJ.concat('pepino', 'queso feta'), f).length; ya((fr ? 'Ensalada de ' + n(leg) : mayus(n(leg))) + con(r)); min = fr ? 10 : 25; grasa = true; pasos = fr ? (sarten(r).some(x => PROT.includes(x)) ? 'Haz ' + las(sarten(r).filter(x => PROT.includes(x))) + ' a la plancha. ' : '') + (tiene('huevo') ? 'Cuece los huevos 10 minutos. ' : '') + 'Escurre las legumbres, trocea el resto, mezcla y aliña con el aceite.' : (sarten(r.filter(x => x !== 'huevo' && !HID.includes(x))).length ? 'Sofríe ' + las(sarten(r.filter(x => x !== 'huevo' && !HID.includes(x)))) + ' con el aceite. ' : '') + (en(HID, r).length ? 'Añade ' + las(en(HID, r)) + ' con agua que lo cubra y cuece hasta que esté tierno. ' : '') + 'Añade las legumbres escurridas con un poco de agua y cuece 10 minutos.' + (tiene('huevo') ? ' Sirve con el huevo cocido.' : '') + (frio(r).length ? ' Añade ' + las(frio(r)) + ' al servir.' : ''); }
    else if (prot.length || hue || hid || en(HOJ, f).length > 0) {
      const p = prot[0] || (hue ? 'huevo' : en(FIA, f)[0]), r = sin([p]).sort((a, b) => HID.includes(b) - HID.includes(a)), fr = en(HOJ, f).length && !hid;
      if (!p && !fru.length) ya(mayus(n(hid || f[0])) + con(sin([hid || f[0]])));
      else if (!p) ya('Ensalada' + con(sin(HOJ)));
      else ya((fr ? 'Ensalada de ' + n(p) + con(r.filter(x => !(HOJ.includes(x) && r.length > 1))) : (p === 'huevo' ? 'Huevos a la plancha' : mayus(n(p)) + (horno(p) ? ' al horno' : '')) + con(r)));
      min = hid === 'patata' || hid === 'boniato' ? 35 : horno(p) ? 30 : 25; grasa = true;
      pasos = fr ? (p === 'huevo' ? 'Cuece los huevos 10 minutos. ' : FRESCO.includes(p) ? '' : 'Haz ' + art(p) + ' a la plancha. ') + 'Mezcla ' + las(sin([])) + ' y aliña con el aceite.' : (hid ? (hid === 'patata' || hid === 'boniato' ? 'Asa ' + art(hid) + ' en dados 25 minutos a 200 grados. ' : 'Cuece ' + art(hid) + ' en agua con sal. ') : '') + (p && horno(p) ? 'Hornea ' + art(p) + ' 20 minutos a 190 grados. ' : !p || FRESCO.includes(p) ? '' : 'Haz ' + (p === 'huevo' ? 'los huevos' : art(p)) + ' a la plancha. ') + (r.filter(x => x !== hid).length ? cocinar(r.filter(x => x !== hid), sarten(r.filter(x => x !== hid)).length ? 'sirve todo junto' : '') : 'Aliña con el aceite.') + (p && FRESCO.includes(p) ? ' Sirve con ' + art(p) + ' encima.' : '');
    }
    else if (lac) { const r = sin([lac]); ya(mayus(n(lac)) + con(r)); min = 3; pasos = r.length ? 'Pon ' + art(lac) + ' en un bol y añade el resto troceado.' : 'Listo para tomar.'; }
    else if (lec && fru.length) { ya('Batido de ' + y(fru) + con(sec)); min = 5; pasos = 'Bate la fruta con la leche.' + (sec.length ? ' Toma los frutos secos al lado.' : ''); }
    else { const o = fru.concat(sin(fru)); ya(mayus(n(o[0])) + con(o.slice(1))); min = 2; pasos = 'Prepara cada cosa y tómalas juntas.'; }
    if (grasa && !['aceite de oliva', 'aguacate', 'guacamole', 'aceitunas'].some(tiene) || (grasa && prot.length && !tiene('aceite de oliva'))) f.push('aceite de oliva');
    const ing = f.filter(x => !['TORTILLA', 'TORTAVENA', 'pizza'].includes(x)).map(x => { const g = gramos(x, chico); return x === 'huevo' ? PIEZA.huevo(tiene('clara de huevo') || (prot.length && !chico) ? 1 : g) : g + (LEC.includes(x) || x === 'zumo de naranja' || x === 'kéfir' ? ' ml de ' : ' g de ') + x; }).join(', ');
    return [nombre, (EMO.find(e => e[0].test(nombre)) || [0, '🍽️'])[1], Array.from(mom).map(d => MOM[d]).join(', '), String(min), ing, pasos];
  }

  const out = [], visto = {}, ids = {}, clave = t => t.toLowerCase();
  const mas = (mom, l) => {
    const f = Array.isArray(l) ? l : lista(l), id = f.slice().sort().join(',');
    if (ids[id]) return;
    const hay = k => k.some(x => f.includes(x)), cer = hay(['avena', 'muesli', 'granola', 'copos de maíz']) && !f.includes('TORTAVENA');
    if (cer && hay(FIA.concat(PROT, HOJ, FRIO, PAN, ['tomate', 'huevo', 'clara de huevo', 'aguacate']))) return;
    if (hay(PASTA) && hay(['salmorejo', 'gazpacho', 'zumo de naranja'].concat(LEC, FRU))) return;
    if (en(HID.concat(PASTA), f).length > 1 || en(PAN, f).length > 1 || en(LAC, f).length > 1) return;
    ids[id] = 1;
    const p = plato(mom, f), k = clave(p[0]);
    if (visto[k]) { visto[k][2] = MOM.filter(m => m && (visto[k][2].split(', ').includes(m) || p[2].split(', ').includes(m))).join(', '); return; }
    visto[k] = p; out.push(p);
  };
  // Los tuyos. Lo que servía de almuerzo sirve de cena y lo de media mañana, de merienda
  SUYOS.forEach(s => { const [m, f] = s.split('|'); mas(/[35]/.test(m) ? (/lentejas|alubias|garbanzos/.test(f) ? '3' : '35') : /1/.test(m) ? (m === '1' ? '1' : '124') : '24', f); });
  // Variaciones
  const rota = (l, i, k) => Array.from({length: k}, (_, j) => l[(i * k + j) % l.length]);
  const VCAL = lista('calabacín,brócoli,judías verdes,espinacas,pimiento,zanahoria,berenjena,coliflor,champiñones,espárragos,alcachofas,calabaza,puerro,guisantes,verduras variadas,tomate');
  let i = 0;
  lista('pechuga de pollo,contramuslo de pollo,pechuga de pavo,ternera magra,lomo de cerdo,solomillo de cerdo,conejo,chuleta de cerdo,merluza,bacalao,salmón,lubina,dorada,atún fresco,gambas,calamares,sepia,tofu').forEach(p => lista('arroz,arroz integral,patata,boniato,quinoa,cuscús').forEach(h => rota(VCAL, i++, 2).forEach(v => mas('35', [p, h, v]))));
  PROT.filter(p => !/kebab|picada|albóndigas|hamburguesa/.test(p)).forEach(p => { rota(VCAL, i++, 3).forEach(v => mas('5', [p, v])); rota(HOJ, i, 1).forEach(v => mas('35', [p, v, 'tomate', 'maíz dulce'])); });
  lista('pasta,pasta integral').forEach(b => [['pechuga de pollo', 'champiñones'], ['pechuga de pollo', 'espinacas'], ['pechuga de pollo', 'tomate triturado'], ['pechuga de pavo', 'calabacín'], ['pechuga de pavo', 'tomate triturado', 'pimiento'], ['carne picada de ternera', 'tomate triturado', 'cebolla'], ['carne picada de pollo', 'tomate triturado', 'zanahoria'], ['atún al natural', 'tomate triturado'], ['atún al natural', 'tomate', 'maíz dulce', 'aceitunas'], ['salmón', 'espinacas'], ['salmón', 'calabacín'], ['gambas', 'calabacín'], ['gambas', 'champiñones'], ['tofu', 'brócoli'], ['huevo', 'tomate', 'atún al natural'], ['queso feta', 'tomate', 'espinacas'], ['mozzarella', 'tomate', 'rúcula'], ['jamón cocido', 'guisantes', 'queso rallado'], ['mejillones', 'tomate triturado'], ['ternera magra', 'pimiento', 'cebolla']].forEach(r => mas('35', [b].concat(r))));
  LEG.forEach(b => [['pechuga de pollo', 'zanahoria'], ['pechuga de pavo', 'calabacín'], ['espinacas', 'huevo'], ['bacalao', 'espinacas'], ['arroz', 'zanahoria'], ['calabaza', 'puerro'], ['pimiento', 'cebolla', 'tomate triturado'], ['gambas', 'tomate triturado'], ['lomo de cerdo', 'pimiento'], ['atún al natural', 'tomate', 'lechuga'], ['queso feta', 'pepino', 'tomate'], ['huevo', 'tomate', 'canónigos'], ['aguacate', 'tomate', 'rúcula'], ['sepia', 'tomate triturado'], ['verduras variadas']].forEach(r => mas('3', [b].concat(r))));
  lista('pechuga de pollo,pechuga de pavo,ternera magra,lomo de cerdo,carne picada de ternera,gambas,salmón,tofu,atún al natural').forEach(p => [['pimiento', 'cebolla'], ['lechuga', 'tomate', 'yogur natural'], ['aguacate', 'tomate'], ['champiñones', 'queso rallado']].forEach(r => mas('35', ['tortita de trigo', p].concat(r))));
  [['jamón cocido', 'champiñones'], ['pavo en lonchas', 'piña'], ['atún al natural', 'cebolla'], ['pechuga de pollo', 'pimiento'], ['verduras variadas'], ['mozzarella', 'tomate', 'rúcula'], ['jamón serrano', 'rúcula'], ['huevo', 'espinacas'], ['salmón ahumado', 'rúcula'], ['calabacín', 'queso de cabra']].forEach(r => mas('5', ['pizza', 'tortita de trigo', 'tomate triturado'].concat(r)));
  lista('hamburguesa de pollo,hamburguesa de ternera').forEach(p => [['lechuga', 'tomate'], ['queso tierno', 'tomate'], ['aguacate', 'rúcula'], ['patata', 'lechuga'], ['boniato', 'cebolla'], ['huevo', 'lechuga']].forEach(r => mas('35', ['pan de hamburguesa', p].concat(r))));
  lista('patata,calabacín,espinacas,champiñones,espárragos,pimiento,berenjena,cebolla,atún al natural,jamón serrano,jamón cocido,gambas,queso fresco,queso de cabra,brócoli,alcachofas,tomate,puerro').forEach(v => { mas('5', ['TORTILLA', 'huevo', v]); mas('5', ['TORTILLA', 'huevo', 'pan integral', v]); });
  lista('crema de calabacín,crema de calabaza,crema de verduras,gazpacho,salmorejo').forEach(b => lista('huevo,pechuga de pollo,pechuga de pavo,merluza,salmón,atún al natural,gambas,jamón serrano,tofu').forEach(p => mas('5', [b, p])));
  lista('arroz,quinoa,cuscús,bulgur').forEach(h => [['pechuga de pollo', 'aguacate', 'tomate'], ['salmón', 'aguacate', 'pepino'], ['atún al natural', 'maíz dulce', 'tomate'], ['garbanzos cocidos', 'espinacas'], ['huevo', 'verduras variadas'], ['queso feta', 'tomate', 'pepino'], ['gambas', 'verduras variadas'], ['edamame', 'zanahoria', 'pepino'], ['ternera magra', 'pimiento', 'cebolla'], ['carne picada de pollo', 'tomate triturado']].forEach(r => mas('35', [h].concat(r))));
  lista('gnocchi').forEach(h => [['pechuga de pollo', 'tomate triturado'], ['espinacas', 'queso rallado'], ['atún al natural', 'tomate triturado'], ['salmón', 'espárragos']].forEach(r => mas('35', [h].concat(r))));
  // Desayunos
  const CIMA = [['tomate'], ['tomate', 'jamón serrano'], ['tomate', 'atún al natural'], ['tomate', 'queso fresco'], ['tomate', 'huevo'], ['aguacate'], ['aguacate', 'huevo'], ['aguacate', 'salmón ahumado'], ['aguacate', 'pavo en lonchas'], ['aguacate', 'tomate'], ['queso crema', 'salmón ahumado'], ['queso crema', 'pavo en lonchas'], ['queso fresco', 'jamón cocido'], ['queso fresco', 'arándanos'], ['hummus', 'pepino'], ['hummus', 'tomate'], ['huevo', 'espinacas'], ['huevo', 'jamón cocido'], ['huevo', 'champiñones'], ['crema de cacahuete', 'plátano'], ['crema de cacahuete', 'fresas'], ['requesón', 'fresas'], ['jamón cocido', 'queso tierno'], ['pavo en lonchas', 'queso havarti'], ['cecina', 'tomate'], ['lomo embuchado', 'tomate'], ['sardinas en lata', 'tomate'], ['mozzarella', 'tomate']];
  lista('pan,pan integral,pan de centeno').forEach(b => CIMA.forEach(r => mas('1', [b].concat(r))));
  lista('pan de molde integral,pan de pita').forEach(b => CIMA.filter((_, j) => j % 2).forEach(r => mas('124', [b].concat(r))));
  FRU.forEach((f, j) => { const s = rota(SEC, j, 2); mas('1', ['avena', 'leche semidesnatada', f, s[0]]); mas('1', ['avena', 'bebida de avena', f]); mas('1', ['avena', 'yogur natural', f, s[1]]); mas('1', ['granola', 'yogur griego 0 %', f]); mas('1', ['muesli', 'queso fresco batido', f]); });
  lista('plátano,fresas,arándanos,manzana,pera,frambuesas,melocotón').forEach(f => { mas('1', ['TORTAVENA', 'avena', 'huevo', f]); mas('1', ['TORTAVENA', 'avena', 'huevo', f, 'yogur griego']); mas('1', ['copos de maíz', 'leche semidesnatada', f]); });
  lista('patata,boniato,tortitas de arroz').forEach(b => [['huevo', 'tomate'], ['huevo', 'aguacate'], ['huevo', 'pavo en lonchas'], ['huevo', 'espinacas'], ['huevo', 'champiñones']].forEach(r => mas('1', ['TORTILLA', b].concat(r))));
  // Media mañana y merienda
  FRU.forEach((f, j) => {
    rota(SEC.slice(0, 5), j, 3).forEach(s => mas('24', [f, s])); mas('24', [f, 'pipas de calabaza']); mas('24', [f, 'queso fresco']);
    rota(LAC, j, 4).forEach((l, q) => { mas('24', [l, f]); mas('24', [l, f, SEC[(j + q) % 5]]); });
    mas('24', ['leche semidesnatada', f]); mas('24', ['proteína en polvo', 'leche semidesnatada', f]);
  });
  [['pavo en lonchas'], ['jamón serrano'], ['jamón cocido', 'queso tierno'], ['atún al natural', 'tomate'], ['hummus'], ['hummus', 'pepino'], ['aguacate'], ['aguacate', 'tomate'], ['aguacate', 'pavo en lonchas'], ['queso fresco', 'tomate'], ['queso crema', 'salmón ahumado'], ['crema de cacahuete'], ['crema de cacahuete', 'plátano'], ['requesón', 'fresas'], ['chocolate negro', 'plátano'], ['huevo'], ['cecina'], ['queso havarti', 'manzana']].forEach(r => { mas('124', ['tortitas de arroz'].concat(r)); });
  [['zanahoria', 'hummus'], ['pepino', 'hummus'], ['tomate', 'mozzarella'], ['pepino', 'queso feta'], ['zanahoria', 'guacamole'], ['jamón serrano', 'melón'], ['edamame'], ['natillas proteicas'], ['natillas proteicas', 'plátano'], ['chocolate negro', 'almendras'], ['chocolate negro', 'nueces']].forEach(r => mas('24', r));
  return out;
};
  const AYU = [["Mi menú","🍽️","Quiero cambiar un alimento o un plato","En Menú, toca «🔄 Sustituir» en la comida, o abre la comida y toca el alimento. Te salen 3 opciones: eliges una y las cantidades y la compra se ajustan solas. Para volver atrás, toca «Volver al original».","menu","Todos"],["Mi menú","🍽️","No puedo cambiar un alimento","Se cambian los alimentos con la flecha 🔄, en el menú de esta semana o la siguiente. Con los demás, como la sal o las salsas, cambia la comida entera con «🔄 Sustituir».","menu","Todos"],["Mi menú","🍽️","Una comida pone «Elige otro plato»","Llevaba algo marcado como alergia o en «Lo que no me gusta». Tócala y elige una de las opciones: entra en tu menú al momento.","menu","Todos"],["Mi menú","🍽️","Tengo una alergia nueva","Toca ⚙️ arriba, entra en «Mi casa», toca «Cambiar estos datos» y márcala. Desde ese momento, lo que la lleve deja de salir en tu menú, en la compra y al sustituir.","casa","Todos"],["Mi menú","🍽️","¿Qué es «mira la etiqueta»?","Ese producto no lleva tu alergia en su receta normal, pero según la marca puede tener trazas. Lee la etiqueta antes de comprarlo.","compra","Todos"],["Mi menú","🍽️","¿Dónde veo la receta?","En Menú, toca la comida que quieras. Se abre con los ingredientes y los pasos.","menu","Todos"],["Mi menú","🍽️","Quiero ver otro día u otra semana","Debajo del día grande tienes toda la semana: toca el día que quieras. Para menús pasados, baja hasta «Ver semanas anteriores».","menu","Todos"],["Mi menú","🍽️","No veo mi menú","Si pone «Tu menú está en camino», aún no lo he publicado. Si ya te avisé, cierra la app y ábrela otra vez con conexión.","menu","Todos"],["Compra","🛒","He cambiado un plato, ¿y la compra?","La lista se ajusta sola cuando el producto lleva una cantidad que puedo recalcular. Si ya lo habías marcado y ahora necesitas más, vuelve a salir sin marcar.","compra","Todos"],["Compra","🛒","Se me ha desmarcado un producto","Suele pasar si has cambiado un alimento y ahora hace falta más cantidad. Sin cobertura, lo que marcas se guarda en el móvil y se envía después.","compra","Todos"],["Despensa y peticiones","🥕","¿Cómo pido mi próximo menú?","En Despensa, apunta lo que tienes por gastar y toca «Ya está todo: pedir mi menú». Me llega un aviso al momento.","despensa","Todos"],["Despensa y peticiones","🥕","No me deja añadir nada","Está cerrado porque ya preparo tu menú. En esa misma pantalla ves cuándo se abre otra vez.","despensa","Todos"],["Despensa y peticiones","🥕","Quiero quitar un alimento para siempre","En Observaciones, baja hasta «Lo que no me gusta» y añádelo. Deja de salir en tu menú y al sustituir. Las alergias van en «Mi casa».","observaciones","Todos"],["Mi diario","📒","¿Qué apunto cada día?","Las comidas que has hecho, el agua, el sueño, la energía y si algo te ha sentado mal. Con dos minutos por la noche basta.","diario","Nutricion"],["Mi diario","📒","¿Cómo registro mi peso?","En Diario, toca «Añadir registro de peso». Pésate siempre igual: por la mañana, en ayunas y después de ir al baño.","diario","Nutricion"],["Mi diario","📒","¿Qué son TMB, GEAF, ETA y GET?","TMB es lo que gasta tu cuerpo en reposo. GEAF, lo que gastas moviéndote. ETA, lo que cuesta digerir. GET es la suma de todo: con ella ajusto tu menú a tu objetivo.","progreso","Nutricion"],["Entrenos","💪","¿Cómo apunto un entreno?","En Entrenos, toca «Añadir entreno», elige la actividad y pon los minutos. Las calorías se calculan solas.","entrenos","Todos"],["Entrenos","💪","Quiero rutinas de gimnasio","Es un servicio aparte con coste adicional. En Entrenos, entra en «Mi rutina» y toca el botón para decirme que te interesa.","entrenos","Todos"],["Avisos e instalación","🔔","No me llegan los recordatorios","Toca ⚙️ arriba, entra en «Recordatorios», activa los avisos y pulsa «Enviarme una prueba». En iPhone solo funcionan si la app está en la pantalla de inicio.","avisos","Todos"],["Avisos e instalación","🔔","¿Cómo la pongo en la pantalla de inicio?","Android: abre la web en Chrome, menú de tres puntos y «Añadir a pantalla de inicio». iPhone: abre la web en Safari, botón Compartir y «Añadir a pantalla de inicio».","","Todos"],["Mi acceso","🔑","Me pide el PIN otra vez","Es normal: por seguridad lo pide una vez por semana, cuando empieza tu nuevo menú.","","Todos"],["Mi acceso","🔑","No recuerdo mi usuario o mi PIN","Están en el mensaje de WhatsApp que te mandé al darte acceso. Si no lo encuentras, escríbeme y te doy un PIN nuevo.","","Todos"],["Mi acceso","🔑","Dice que mi semana ha terminado","Tu acceso va con tu menú. En cuanto renueves y te publique el siguiente, podrás entrar otra vez.","","Todos"],["Mi acceso","🔑","Quiero cambiar mis datos","Toca ⚙️ arriba, entra en «Mi casa» y toca «Cambiar estos datos».","casa","Todos"],["Mi menú", "🍽️", "Quiero decir si un plato me gusta", "Debajo de cada comida tienes 👍 y 👎. Lo que marques lo tengo en cuenta en tus próximos menús. Si te equivocas, toca otra vez y se quita.", "menu", "Todos"],["Avisos e instalación", "🔔", "La letra se ve muy grande o muy pequeña", "Toca ⚙️ arriba y elige el tamaño que mejor te vaya. Ahí también está el modo oscuro.", "", "Todos"]];
  D.config.ayuda = AYU.map(([tema, emoji, p, r, ir, plan]) => ({tema, emoji, p, r, ir, plan}));
  DO.sustituir = N.sustituir = {permiso: '', trazas: false, vetos: [], alimentos: ALI.map(([n, grupos, e, kcal, p, h, g, ud, enteros, cont, puede, otros, sec]) => ({n, grupos, e, kcal, p, h, g, ud, enteros, cont, puede, otros, sec}))};
  let PLATOS = null;
  const losPlatos = () => PLATOS = PLATOS || [...new Map([...PLATERIA(), ...REC].map(x => [x[0].toLowerCase(), x])).values()];
  const paraMotor = () => losPlatos().map(([plato, emoji, comidas, minutos, ingredientes, receta]) => ({plato, emoji, comidas, minutos, ingredientes, receta}));
  // Los cambios del ejemplo se calculan con el mismo motor que usa la hoja, y se pierden al recargar
  const sustituir = (D, p) => {
    const s = D.semanas.find(x => x.lunes === p.semana), nutri = D.tipo === 'Nutricion', i = s.dias.findIndex((_, k) => (new Date(s.lunes + 'T12:00:00Z').getUTCDay() + 6 + k) % 7 + 1 === p.dia), m = s.dias[i].find(x => x.comida === p.comida);
    s.base = s.base || structuredClone(s.compra);
    const ctx = SUST.preparar({...D.sustituir, platos: p.receta ? paraMotor() : [], personas: D.casa.personas, no_comen: D.casa.no_comen, nutri});
    if (p.volver) { const o = m.original; delete m.original; delete m.cambio; delete m.extra; Object.assign(m, o); }
    else {
      const r = p.receta ? SUST.cambiarPlato(ctx, m, p.receta) : SUST.cambiarAlimento(ctx, m, p.de, p.a_cual);
      const original = m.original || structuredClone(m), extra = m.extra || {}, antes = m.cambio ? m.cambio + '; ' : '';
      Object.keys(r.compra).forEach(k => { extra[k] = (extra[k] || 0) + r.compra[k]; });
      Object.assign(m, {plato: r.plato, emoji: r.emoji, ingredientes: r.ingredientes, raciones: r.raciones, original, extra, cambio: p.receta ? 'Plato: ' + original.plato + ' → ' + r.plato : antes + r.cambio});
      if (p.receta) Object.assign(m, {minutos: r.minutos, receta: r.receta});
      Object.keys(r.compra).filter(k => r.compra[k] >= 3).forEach(k => {
        const f = s.base.find(x => { const q = SUST.buscar(ctx, x.producto); return q && q.n === k; }), a = D.sustituir.alimentos.find(x => x.n === k);
        if (f) f.ok = false; else s.base.push({id: 'x' + n++, seccion: a.sec, producto: k[0].toUpperCase() + k.slice(1), cantidad: '0', emoji: a.e, ok: false});
      });
    }
    const total = {};
    s.dias.flat().forEach(x => Object.entries(x.extra || {}).forEach(([k, v]) => { total[k] = (total[k] || 0) + v; }));
    const orden = ['Fruta y verdura', 'Carne', 'Pescado', 'Huevos y lácteos', 'Panadería', 'Despensa', 'Congelados'];
    s.compra = SUST.compra(ctx, s.base, total).sort((a, b) => orden.indexOf(a.seccion) - orden.indexOf(b.seccion));
    if (nutri) s.totales = s.dias.map(d => { const t = {n: '1', kcal: 0, p: 0, h: 0, g: 0}; d.forEach(c => c.raciones.forEach(r => ['kcal', 'p', 'h', 'g'].forEach(k => { t[k] += Number(r[k]); }))); ['kcal', 'p', 'h', 'g'].forEach(k => { t[k] = Math.round(t[k]); }); return d.some(c => c.raciones.length) ? [t] : []; });
  };
  // Igual que en la hoja: lo que lleve algo vetado no se enseña
  const tapar = r => {
    const c = SUST.preparar({...r.sustituir, platos: [], personas: r.casa.personas, no_comen: r.casa.no_comen, nutri: r.tipo === 'Nutricion'});
    if (!c.estricto) return r;
    const mal = x => x.malo.length || (c.alergias && (x.duda.length || c.raros.length));
    r.semanas.forEach(s => {
      s.dias.flat().forEach(m => { if (!/^(libre|fuera de casa)$/i.test(m.plato) && mal(SUST.revisarPlato(c, m))) Object.assign(m, {plato: 'En revisión', emoji: '🛡️', minutos: '', ingredientes: '', receta: '', cambio: '', revision: true, raciones: (m.raciones || []).map(x => ({...x, cant: ''}))}); });
      s.compra = s.compra.filter(f => { const x = SUST.revisarProducto(c, f.producto); return !(x.malo.length || (c.alergias && x.duda.length)); });
    });
    return r;
  };
  if (/nutricion/.test(new URLSearchParams(location.search).get('demo') || '')) actual = N;
  return p => {
    const D = p.a === 'cambiar' ? (actual = actual.tipo === 'Nutricion' ? DO : N) : actual, seg = D.seguimiento, hoyT = p.fecha || iso(hoy), mio = x => x.n === p.persona && x.fecha === hoyT;
    const kcal = d => { const a = ACT.find(x => x[0] === d.tipo), e = a[3].find(x => x[0] === (d.esp || '')) || a[3][0]; return String(Math.round(e[1] * (seg.personas.find(x => x.n === p.persona)?.peso || 65) * d.minutos / 60)); };
    if (p.a === 'platos') return {ok: true, platos: losPlatos()};
    if (p.a === 'pedir') D.pedido = true;
    if (p.a === 'marcar') D.semanas.forEach(s => (s.base || s.compra).forEach(x => { if (x.id in p.items) x.ok = p.items[x.id]; }));
    if (p.a === 'sustituir') sustituir(D, p);
    if (p.a === 'semana') return structuredClone({ok: true, semana: {...D.semanas[0], lunes: p.lunes, nota: ''}});
    if (p.a === 'diario') { seg.diario = seg.diario.filter(x => !mio(x)); seg.diario.push({...p.d, n: p.persona, fecha: hoyT}); }
    if (p.a === 'medida') { seg.medidas = seg.medidas.filter(x => !mio(x)); seg.medidas.push({n: p.persona, fecha: hoyT, peso: p.d.peso.replace(',', '.'), grasa: p.d.grasa.replace(',', '.'), musculo: p.d.musculo.replace(',', '.')}); }
    if (p.a === 'entreno') seg.entrenos.push({id: 'e' + n++, n: p.persona, fecha: hoyT, tipo: p.d.tipo, esp: p.d.esp, minutos: p.d.minutos, intensidad: p.d.intensidad, kcal: kcal(p.d)});
    if (p.a === 'sesion') { const id = 'e' + n++; seg.entrenos.push({id, n: p.persona, fecha: hoyT, tipo: p.d.tipo, esp: p.d.esp, sesion: p.d.sesion, minutos: p.d.minutos, intensidad: p.d.intensidad, kcal: kcal(p.d)}); p.d.ejercicios.forEach(x => D.marcas.push({n: p.persona, fecha: hoyT, e: x.e, id, series: x.series.map(s => s.k + 'x' + s.r).join(', ')})); }
    if (p.a === 'gimnasio') D.gimnasio.pedido = true;
    if (p.a === 'quitarEntreno') { seg.entrenos = seg.entrenos.filter(x => x.id !== p.id); D.marcas = D.marcas.filter(x => x.id !== p.id); }
    if (p.a === 'opinar') { const k = plano(p.plato); D.opiniones = D.opiniones.filter(x => x[0] !== k); if (p.voto) D.opiniones.push([k, p.voto]); }
    if (p.a === 'gusto') { const l = D.casa.no_comen.split(',').map(x => x.trim()).filter(x => x && x !== p.texto); if (!p.quitar) l.push(p.texto.trim()); D.casa.no_comen = l.join(', '); }
    if (p.a === 'avisos') D.recordatorios = {...D.recordatorios, ...p.d};
    if (p.a === 'anadir') D[p.tipo].push({id: String(n++), texto: p.texto.trim(), cantidad: (p.cantidad || '').trim()});
    if (p.a === 'quitar') D[p.tipo] = D[p.tipo].filter(x => x.id !== p.id);
    if (p.a === 'casa') { D.casa = p.casa; D.nombre = p.casa.nombre; }
    return tapar(structuredClone({ok: true, ahora: Date.now(), t: 'demo', ...D}));
  };
})();
