// NOVEDADES DE LA APP. En cada actualización se añade un bloque ARRIBA del todo, con un número de versión nuevo.
// nuevo = lo añadido, mejor = lo mejorado, arreglado = lo corregido. Escríbelo como se lo contarías a un cliente.
// Para que una línea salga solo en un plan: {t: 'texto', plan: 'Nutricion'} o {t: 'texto', plan: 'Organizacion'}
window.NOVEDADES = [
  {v: '3.2', fecha: '29 de diciembre de 2026',
    nuevo: ['🛡️ Alergias y «no me gusta» bloqueados: no salen en tu menú, ni en la compra, ni al sustituir. Al escribirlos ves qué queda bloqueado.', '🏷️ Aviso «mira la etiqueta» cuando un producto puede llevar trazas de tu alergia según la marca.', '🔄 Botón «Sustituir»: cambia un alimento o el plato entero y las cantidades y la compra se ajustan solas.', '💬 Ayuda siempre a mano, abajo a la derecha: toca tu problema y te digo cómo resolverlo.', '🌙 Modo oscuro: tócalo arriba, junto a la campana.', '📣 Esta pantalla, para que sepas qué cambia en cada actualización.'],
    mejor: ['🇪🇸 Valores de los alimentos de la base oficial española (AESAN).'], arreglado: []},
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
  const l = window.NOVEDADES, visto = guardado.leer('novedades'), corte = l.findIndex(n => n.v === visto);
  const nuevas = todas ? l : l.slice(0, corte > 0 ? corte : 1); // quien nunca las ha visto, solo la última
  guardado.poner('novedades', l[0].v); S.novedades = true;
  const v = ventana(`<p class="sello">✨ ${todas ? `Versión ${esc(l[0].v)}` : 'App actualizada'}</p><h2>${todas ? 'Novedades' : 'Hay novedades'}</h2>${nuevas.map(n => { const h = listaNovedades(n); return h ? `<section><p class="ver2">Versión ${esc(n.v)} <small>${esc(n.fecha)}</small></p>${h}</section>` : ''; }).join('')}<button class="boton" id="vale">Entendido</button>`, 'noved');
  v.querySelector('#vale').onclick = () => v.close();
}
// Al entrar: si hay versión nueva se abre la pantalla; si no, una línea dice que todo sigue igual
function avisarNovedades() {
  const l = window.NOVEDADES;
  if (!l || !l.length || !S.d || S.novedades) return;
  if (guardado.leer('novedades') !== l[0].v) return verNovedades(false);
  S.novedades = true; S.alDia = true;
  if (S.vista === 'menu' && $('#grande')) verMenu();
}
const lineaAlDia = () => S.alDia && window.NOVEDADES ? `<button class="aldia" id="aldia">✅ Sin actualizaciones desde tu última visita <u>Ver historial</u></button>` : '';
