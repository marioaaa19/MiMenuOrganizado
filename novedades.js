// NOVEDADES DE LA APP. En cada actualización se añade un bloque ARRIBA del todo, con un número de versión nuevo.
// nuevo = lo añadido, mejor = lo mejorado, arreglado = lo corregido. Escríbelo como se lo contarías a un cliente.
// Solo lo que el cliente ve o puede usar. NUNCA temas internos: cómo se tratan los datos o las alergias, de dónde salen los valores, etc.
// Para que una línea salga solo en un plan: {t: 'texto', plan: 'Nutricion'} o {t: 'texto', plan: 'Organizacion'}
window.NOVEDADES = [
  {v: '4.9', fecha: '2 de enero de 2027',
    nuevo: ['🎓 Un tutorial corto: qué hacer cada día y cómo pedir tu menú. Lo tienes siempre en 💬 Ayuda y en ⚙️.'], mejor: [], arreglado: []},
  {v: '4.8', fecha: '1 de enero de 2027',
    nuevo: ['🎁 Invita a un amigo: crea tu código en ⚙️, en tu perfil, y envíaselo con un toque. Pagáis menos los dos.', '📆 En tu perfil ves cuándo empezó tu plan y cuándo se renueva.'],
    mejor: ['⏳ Tu plan empieza a contar el primer día de tu primer menú, no el día en que te apuntas.'], arreglado: []},
  {v: '4.7', fecha: '1 de enero de 2027',
    nuevo: ['📝 Un cuestionario corto para conocerte mejor y elegir tu tipo de dieta. Sale una vez, al abrir la app.', '✏️ Si algo cambia, edita tus respuestas en ⚙️ > Mi cuestionario.', '🔔 Te ayudo a activar los avisos del móvil, para que no se te pase nada.', {t: '⚖️ Pestaña «Peso»: apunta el peso de cada persona de la casa y mira cómo cambia.', plan: 'Organizacion'}, '💡 «Ideas y errores», en ⚙️: cuéntame qué mejorarías o qué falla.', {t: '📈 En Progreso puedes ver tu último mes, además de los últimos 7 días.', plan: 'Nutricion'}],
    mejor: ['🥗 Tus próximos menús estarán más ajustados a ti y a cómo te ha ido el último mes.', {t: '🎯 He afinado los objetivos de proteínas e hidratos de cada día. Puede que veas números distintos.', plan: 'Nutricion'}, '🔑 Si te equivocas muchas veces con el PIN, el acceso vuelve solo a las 24 horas. Si tienes prisa, escríbeme y te doy uno nuevo.'], arreglado: []},
  {v: '4.2', fecha: '31 de diciembre de 2026',
    nuevo: ['💚 Alimentos preferidos, en Observaciones: apunta los que más te gustan y los tendré en cuenta en tus menús.', '✅ Antes de pedir tu menú, ves un resumen de tu despensa y tus observaciones. Lo confirmas o añades lo que falte.', '🛒 Puedes marcar varios supermercados habituales.'], mejor: ['Al sustituir una comida, también cuentan tus alimentos preferidos.'], arreglado: ['📶 La app se abre también mientras la estoy actualizando.']},
  {v: '4.0', fecha: '31 de diciembre de 2026',
    nuevo: ['💶 Al darte de alta, comparas Organización y Nutrición y eliges tu tarifa: mensual, trimestral o anual.', '🎟️ Si tienes un código de amigo o de descuento, ves tu precio al momento. Puedes juntar uno de cada.'], mejor: [], arreglado: []},
  {v: '3.9.1', fecha: '30 de diciembre de 2026',
    nuevo: ['📶 La app se abre sin cobertura: en el súper verás tu menú y tu lista de la compra, y lo que taches se guarda al volver la señal.'],
    mejor: [], arreglado: ['Si dejas la app abierta, al día siguiente te enseña el menú de hoy.', {t: 'El diario también empieza cada día en «Hoy».', plan: 'Nutricion'}]},
  {v: '3.9', fecha: '30 de diciembre de 2026',
    nuevo: ['💊 Mis suplementos: apunta lo que tomas y saldrá en tu menú de cada día, en su momento.', '📖 Guía de cada suplemento: para qué sirve, cómo tomarlo, el máximo al día y cuándo consultar.', '👌 Si una comida lleva algo que no te gusta, ahora la ves y decides: «Sin problema» o «Sustituir».'],
    mejor: ['Cuando tu menú pone «verduras» o «ensalada», ahora te dice cuáles, sin las que no te gustan.', 'La compra también te dice qué verduras lleva cada mezcla.'], arreglado: ['Una parrillada de verduras o una ensalada ya no desaparecen del menú por una verdura que no te gusta.']},
  {v: '3.8', fecha: '30 de diciembre de 2026',
    nuevo: ['🔥 CrossFit y Hyrox: apunta tu clase por partes (EMOM, AMRAP, for time, fuerza, Tabata…), con su intensidad, sus ejercicios y sus calorías.', '🏅 Marcas personales: gimnasio, CrossFit, Hyrox, correr, bici, natación y más, con tu progreso.', '💡 Cada vez que apuntes una marca, te cuento un dato curioso.', '🤸 Más de 60 ejercicios nuevos para tus entrenos.'],
    mejor: ['En Entrenos, todo está en pestañas: Registro, Marcas, Rutina y Ejercicios.'], arreglado: []},
  {v: '3.7', fecha: '30 de diciembre de 2026',
    nuevo: [{t: '👥 «¿Quién come?» en cada comida: quita o añade personas e invitados y las cantidades se ajustan a cada uno.', plan: 'Organizacion'}],
    mejor: ['Las novedades solo salen al entrar cuando hay algo nuevo. Las anteriores están en ⚙️ > Novedades.']},
  {v: '3.6', fecha: '30 de diciembre de 2026',
    nuevo: ['🔄 Botón «Actualizar» en ⚙️, para ver al momento los últimos cambios de tu menú.'],
    mejor: ['La app se pone al día antes al volver a abrirla.'], arreglado: ['Si al entrar tarda en responder, lo intenta otra vez sola.', 'Si no te gusta la crema de cacahuete, ya no desaparecen el gazpacho ni las cremas de verduras.', 'Al terminar el registro y volver al inicio ya no sale un texto raro encima de «Usuario».']},
  {v: '3.5', fecha: '30 de diciembre de 2026',
    nuevo: ['⚙️ Botón de opciones, arriba: tamaño de la letra, modo oscuro, recordatorios y tus datos, todo junto.', '👍 👎 Dime qué platos te gustan y cuáles no, y lo tendré en cuenta en tus próximos menús.', '🔔 Aviso en el móvil en cuanto tengas tu menú nuevo. Actívalo en ⚙️, Recordatorios.'],
    mejor: ['Todo se ajusta mejor a los móviles pequeños.', '💬 La ayuda está ahora arriba, para que no tape nada.'], arreglado: []},
  {v: '3.4', fecha: '30 de diciembre de 2026',
    nuevo: ['📏 Ya puedes poner tu altura, tanto al darte de alta como en tus datos.', {t: '👨‍👩‍👧 Quita a cualquier persona de la casa, no solo a la última.', plan: 'Organizacion'}, {t: '⚖️ Apunta el peso de hoy o de los 7 días anteriores.', plan: 'Nutricion'}],
    mejor: [{t: 'Si falta algún dato para calcular tus calorías, te lo digo.', plan: 'Nutricion'}],
    arreglado: [{t: 'Al cambiar tu peso en tus datos, tus calorías se actualizan.', plan: 'Nutricion'}, {t: 'El agua se guarda en cuartos de litro, sin redondear.', plan: 'Nutricion'}]},
  {v: '3.3', fecha: '30 de diciembre de 2026',
    nuevo: ['🔄 Toca «Sustituir» en cualquier comida, o toca un alimento, y elige entre 3 opciones según tus gustos. Se cambia al momento, con sus cantidades y la compra.', '🍽️ Muchos más platos entre los que elegir: más de 1.400.'],
    mejor: ['Los textos se adaptan: si el plan es solo para ti, te hablo a ti.', '💬 La ayuda, más corta y clara.'], arreglado: []},
  {v: '3.2', fecha: '29 de diciembre de 2026',
    nuevo: ['🔄 Botón «Sustituir»: cambia un alimento o el plato entero y las cantidades y la compra se ajustan solas.', '💬 Ayuda siempre a mano: toca tu problema y te digo cómo resolverlo.', '🌙 Modo oscuro.', '📣 Esta pantalla, para que sepas qué cambia en cada actualización.'],
    mejor: [], arreglado: []},
  {v: '3.0', fecha: '29 de diciembre de 2026',
    nuevo: ['🏋️ Gimnasio con rutinas, ejercicios con dibujos y registro de series, como servicio aparte.', '🏃 Muchas más actividades para apuntar, con las calorías según la intensidad.'], mejor: [], arreglado: []},
  {v: '2.2', fecha: '29 de diciembre de 2026',
    nuevo: ['💪 Apartado de entrenos con tu progreso de la semana.', '🔔 Recordatorios en el móvil.', '✏️ «Lo que no me gusta», en Observaciones.'],
    mejor: [{t: 'El diario se pliega para rellenarlo más rápido.', plan: 'Nutricion'}], arreglado: []},
  {v: '2.1', fecha: '29 de diciembre de 2026',
    nuevo: [{t: 'Tabla con los macros de toda la semana.', plan: 'Nutricion'}], mejor: ['Tu semana empieza el día que recibes tu menú.', 'El PIN se pide solo una vez por semana.'],
    arreglado: [{t: 'El menú ya no desaparece al cambiar de persona.', plan: 'Nutricion'}]}
];
function listaNovedades(n) {
  const plan = S.d ? S.d.tipo : '', suyas = l => (l || []).filter(x => !x.plan || x.plan === plan).map(x => x.t || x);
  const grupo = (titulo, l) => suyas(l).length ? `<h3>${titulo}</h3><ul>${suyas(l).map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '';
  return grupo('Nuevo', n.nuevo) + grupo('Mejorado', n.mejor) + grupo('Arreglado', n.arreglado);
}
function verNovedades(todas) {
  const l = window.NOVEDADES;
  const nuevas = todas ? l : l.slice(0, 1);
  guardado.poner('novedades', l[0].v); S.novedades = true;
  const v = ventana(`<p class="sello">✨ ${todas ? `Versión ${esc(l[0].v)}` : 'App actualizada'}</p><h2>${todas ? 'Novedades' : 'Hay novedades'}</h2>${nuevas.map(n => { const h = listaNovedades(n); return h ? `<section><p class="ver2">Versión ${esc(n.v)} <small>${esc(n.fecha)}</small></p>${h}</section>` : ''; }).join('')}<button class="boton" id="vale">Entendido</button>`, 'noved');
  v.querySelector('#vale').onclick = () => v.close();
}
// Al entrar: solo si hay versión nueva, y solo la última. El historial está en ⚙️ > Novedades
function avisarNovedades() {
  const l = window.NOVEDADES;
  if (!l || !l.length || !S.d || S.novedades) return;
  if (guardado.leer('novedades') !== l[0].v) return verNovedades(false);
}
