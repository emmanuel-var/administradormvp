/**
 * scoring.js
 * Motor de calificación de la Guía de Referencia III (NOM-035-STPS-2018):
 * suma de puntos por Dominio, por Categoría y Total, y clasificación en
 * los 5 niveles oficiales de riesgo (Nulo, Bajo, Medio, Alto, Muy alto).
 *
 * ------------------------------------------------------------------
 * NOTA DE TRANSPARENCIA TÉCNICA (léela antes de usar en producción)
 * ------------------------------------------------------------------
 * El único punto de corte del Total General que pudimos verificar contra
 * literatura académica que analiza específicamente este instrumento
 * (Guía III, 72 ítems, escala 0-4) es:
 *
 *    Nulo:      0  a 49
 *    Bajo:      50 a 74
 *    Medio:     75 a 98
 *    Alto:      99 a 139
 *    Muy alto:  140 en adelante      (máximo posible: 72 × 4 = 288)
 *
 * Las tablas oficiales (Tablas 3, 4 y 5 del anexo "Guía de Referencia
 * III" publicado en el DOF) definen puntos de corte INDEPENDIENTES para
 * cada dominio y cada categoría (no son una simple regla de tres sobre
 * el total). No fue posible extraer esos valores exactos de forma
 * verificable en esta sesión (están publicados como imágenes/tablas no
 * indexadas como texto).
 *
 * Para no inventar cifras oficiales sin poder verificarlas, esta app
 * clasifica el riesgo por Dominio y por Categoría usando una PROPORCIÓN
 * derivada de esos puntos de corte totales verificados (las mismas
 * fracciones del puntaje máximo posible: ~17.4%, ~26%, ~34.4%, ~48.6%),
 * aplicada al máximo posible de cada dominio/categoría. Esto da una
 * clasificación razonable y consistente para el MVP, pero **antes de
 * usar este dashboard para tomar decisiones de cumplimiento real**,
 * reemplaza `CORTES_PROPORCIONALES` de abajo con los valores exactos de
 * las Tablas 3, 4 y 5 del documento oficial vigente.
 * ------------------------------------------------------------------
 */

// Fracciones del máximo posible, derivadas de los puntos de corte totales
// verificados (49/288, 74/288, 98/288, 139/288).
const CORTES_PROPORCIONALES = {
  nulo: 49 / 288,
  bajo: 74 / 288,
  medio: 98 / 288,
  alto: 139 / 288
};

const NIVELES_RIESGO = ['Nulo', 'Bajo', 'Medio', 'Alto', 'Muy alto'];

const ACCIONES_POR_NIVEL = {
  'Nulo': 'El riesgo resulta despreciable, no se requieren medidas adicionales.',
  'Bajo': 'Es necesario una mayor difusión de la política de prevención de riesgos psicosociales y de programas para su atención.',
  'Medio': 'Se requiere revisar la política de prevención y programas de intervención, incluyendo acciones de prevención específicas y difusión.',
  'Alto': 'Se requiere realizar un análisis de cada categoría y dominio, y llevar a cabo acciones de intervención mediante un Programa de intervención (que puede incluir campañas de sensibilización, evaluaciones específicas y reforzamiento a la política).',
  'Muy alto': 'Se requiere realizar el análisis de cada categoría y dominio, así como evaluaciones específicas y llevar a cabo un Programa de intervención de forma inmediata.'
};

function clasificarNivelRiesgo(puntaje, maximoPosible) {
  if (!maximoPosible || maximoPosible <= 0) return 'Nulo';
  const frac = puntaje / maximoPosible;
  if (frac <= CORTES_PROPORCIONALES.nulo) return 'Nulo';
  if (frac <= CORTES_PROPORCIONALES.bajo) return 'Bajo';
  if (frac <= CORTES_PROPORCIONALES.medio) return 'Medio';
  if (frac <= CORTES_PROPORCIONALES.alto) return 'Alto';
  return 'Muy alto';
}

function requierePlanDeAccion(nivel) {
  return nivel === 'Alto' || nivel === 'Muy alto';
}

/**
 * Agrupa las secciones (dominios) de questions.js por categoría.
 */
function agruparCategorias() {
  const categorias = {};
  window.NOM035_SECTIONS.forEach(function (seccion) {
    if (!categorias[seccion.categoria]) {
      categorias[seccion.categoria] = [];
    }
    categorias[seccion.categoria].push(seccion);
  });
  return categorias;
}

/**
 * Calcula el puntaje (suma) y el máximo posible de un conjunto de
 * preguntas (ids) a partir de un mapa { pregunta: valor } de un registro.
 */
function sumarPreguntas(respuestasPorId, idsPreguntas) {
  let puntaje = 0;
  let maximo = 0;
  let respondidas = 0;
  idsPreguntas.forEach(function (id) {
    maximo += 4;
    if (respuestasPorId[id] !== undefined && respuestasPorId[id] !== null) {
      puntaje += Number(respuestasPorId[id]);
      respondidas++;
    }
  });
  return { puntaje: puntaje, maximo: maximo, respondidas: respondidas, totalPreguntas: idsPreguntas.length };
}

/**
 * Convierte el array `respuestas` de un registro (tal como lo genera la
 * app del trabajador) en un mapa { preguntaId: valor } para facilitar
 * las sumas por dominio/categoría.
 */
function mapaRespuestas(registro) {
  const mapa = {};
  (registro.respuestas || []).forEach(function (r) {
    if (r && r.valor !== null && r.valor !== undefined) {
      mapa[r.pregunta] = r.valor;
    }
  });
  return mapa;
}

/**
 * Calcula el desglose completo (por dominio, por categoría y total) de
 * UN registro/respuesta individual.
 */
function calcularDesgloseIndividual(registro) {
  const mapa = mapaRespuestas(registro);

  const dominios = window.NOM035_SECTIONS.map(function (seccion) {
    const sub = sumarPreguntas(mapa, seccion.preguntas);
    const nivel = clasificarNivelRiesgo(sub.puntaje, sub.maximo);
    return {
      id: seccion.id,
      categoria: seccion.categoria,
      dominio: seccion.dominio,
      puntaje: sub.puntaje,
      maximo: sub.maximo,
      respondidas: sub.respondidas,
      totalPreguntas: sub.totalPreguntas,
      nivel: nivel,
      requierePlan: requierePlanDeAccion(nivel)
    };
  }).filter(function (d) { return d.respondidas > 0; }); // omite secciones condicionales no aplicables

  const categoriasAgrupadas = {};
  dominios.forEach(function (d) {
    if (!categoriasAgrupadas[d.categoria]) {
      categoriasAgrupadas[d.categoria] = { categoria: d.categoria, puntaje: 0, maximo: 0 };
    }
    categoriasAgrupadas[d.categoria].puntaje += d.puntaje;
    categoriasAgrupadas[d.categoria].maximo += d.maximo;
  });

  const categorias = Object.keys(categoriasAgrupadas).map(function (nombre) {
    const c = categoriasAgrupadas[nombre];
    const nivel = clasificarNivelRiesgo(c.puntaje, c.maximo);
    return {
      categoria: nombre,
      puntaje: c.puntaje,
      maximo: c.maximo,
      nivel: nivel,
      requierePlan: requierePlanDeAccion(nivel)
    };
  });

  const totalPuntaje = dominios.reduce(function (acc, d) { return acc + d.puntaje; }, 0);
  const totalMaximo = dominios.reduce(function (acc, d) { return acc + d.maximo; }, 0);
  const nivelTotal = clasificarNivelRiesgo(totalPuntaje, totalMaximo);

  return {
    empleado: registro.empleado || {},
    capturadoEn: registro.capturadoEn,
    capturadoOffline: !!registro.capturadoOffline,
    dominios: dominios,
    categorias: categorias,
    total: {
      puntaje: totalPuntaje,
      maximo: totalMaximo,
      nivel: nivelTotal,
      requierePlan: requierePlanDeAccion(nivelTotal)
    }
  };
}

/**
 * Agrega (promedia) el desglose de TODOS los registros para obtener una
 * vista grupal por dominio y por categoría.
 */
function calcularAgregadoGrupal(registros) {
  const desgloses = registros.map(calcularDesgloseIndividual);

  const dominiosAcum = {};
  const categoriasAcum = {};
  let totalPuntajeAcum = 0;
  let totalMaximoAcum = 0;
  let totalPersonas = desgloses.length;
  let personasAltoOMuyAlto = 0;

  desgloses.forEach(function (d) {
    d.dominios.forEach(function (dom) {
      if (!dominiosAcum[dom.id]) {
        dominiosAcum[dom.id] = { id: dom.id, categoria: dom.categoria, dominio: dom.dominio, puntaje: 0, maximo: 0, n: 0 };
      }
      dominiosAcum[dom.id].puntaje += dom.puntaje;
      dominiosAcum[dom.id].maximo += dom.maximo;
      dominiosAcum[dom.id].n += 1;
    });
    d.categorias.forEach(function (cat) {
      if (!categoriasAcum[cat.categoria]) {
        categoriasAcum[cat.categoria] = { categoria: cat.categoria, puntaje: 0, maximo: 0, n: 0 };
      }
      categoriasAcum[cat.categoria].puntaje += cat.puntaje;
      categoriasAcum[cat.categoria].maximo += cat.maximo;
      categoriasAcum[cat.categoria].n += 1;
    });
    totalPuntajeAcum += d.total.puntaje;
    totalMaximoAcum += d.total.maximo;
    if (requierePlanDeAccion(d.total.nivel)) personasAltoOMuyAlto++;
  });

  const dominiosGrupo = Object.keys(dominiosAcum).map(function (id) {
    const a = dominiosAcum[id];
    // Promedio por persona, expresado como % del máximo individual promedio,
    // para poder clasificar con el mismo criterio proporcional.
    const maximoPromedio = a.maximo / a.n;
    const puntajePromedio = a.puntaje / a.n;
    const nivel = clasificarNivelRiesgo(puntajePromedio, maximoPromedio);
    return {
      id: a.id,
      categoria: a.categoria,
      dominio: a.dominio,
      puntajePromedio: puntajePromedio,
      maximoPromedio: maximoPromedio,
      nivel: nivel,
      requierePlan: requierePlanDeAccion(nivel),
      n: a.n
    };
  });

  const categoriasGrupo = Object.keys(categoriasAcum).map(function (nombre) {
    const a = categoriasAcum[nombre];
    const maximoPromedio = a.maximo / a.n;
    const puntajePromedio = a.puntaje / a.n;
    const nivel = clasificarNivelRiesgo(puntajePromedio, maximoPromedio);
    return {
      categoria: nombre,
      puntajePromedio: puntajePromedio,
      maximoPromedio: maximoPromedio,
      nivel: nivel,
      requierePlan: requierePlanDeAccion(nivel),
      n: a.n
    };
  });

  const maximoPromedioTotal = totalPersonas ? totalMaximoAcum / totalPersonas : 0;
  const puntajePromedioTotal = totalPersonas ? totalPuntajeAcum / totalPersonas : 0;
  const nivelTotalGrupo = clasificarNivelRiesgo(puntajePromedioTotal, maximoPromedioTotal);

  return {
    desglosesIndividuales: desgloses,
    dominiosGrupo: dominiosGrupo,
    categoriasGrupo: categoriasGrupo,
    totalPersonas: totalPersonas,
    personasAltoOMuyAlto: personasAltoOMuyAlto,
    totalGrupo: {
      puntajePromedio: puntajePromedioTotal,
      maximoPromedio: maximoPromedioTotal,
      nivel: nivelTotalGrupo,
      requierePlan: requierePlanDeAccion(nivelTotalGrupo)
    }
  };
}

window.NOM035_SCORING = {
  NIVELES_RIESGO: NIVELES_RIESGO,
  ACCIONES_POR_NIVEL: ACCIONES_POR_NIVEL,
  clasificarNivelRiesgo: clasificarNivelRiesgo,
  requierePlanDeAccion: requierePlanDeAccion,
  calcularDesgloseIndividual: calcularDesgloseIndividual,
  calcularAgregadoGrupal: calcularAgregadoGrupal
};
