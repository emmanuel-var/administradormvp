/**
 * mock-data.js
 * Datos de ejemplo (INVENTADOS) para poblar el dashboard mientras
 * Firebase Firestore no está conectado (MVP). Usan exactamente el mismo
 * esquema JSON que produce la app del trabajador (ver
 * "pagina para el trabajador"), para que el día que actives Firebase no
 * tengas que cambiar ni una línea de `dashboard.js` o `scoring.js`.
 *
 * El generador usa un PRNG con semilla fija para que el dashboard se
 * vea igual en cada recarga (más fácil de revisar/demostrar).
 */

(function () {
  'use strict';

  // PRNG determinista (mulberry32) — no usa Math.random() para que la
  // demo sea reproducible.
  function crearPRNG(semilla) {
    let a = semilla >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const rand = crearPRNG(20260814);

  const DEPARTAMENTOS = ['Producción', 'Almacén', 'Administración', 'Ventas', 'Atención a Clientes', 'Logística', 'Recursos Humanos', 'Sistemas'];
  const PUESTOS = ['Operador', 'Supervisor', 'Analista', 'Auxiliar', 'Coordinador', 'Ejecutivo', 'Jefe de área', 'Técnico'];
  const NOMBRES = ['María', 'José', 'Ana', 'Luis', 'Guadalupe', 'Carlos', 'Fernanda', 'Ricardo', 'Alejandra', 'Miguel', null, null, null]; // null = "no proporcionado", como en la app real
  const APELLIDOS = ['García', 'Hernández', 'López', 'Martínez', 'Rodríguez', 'Pérez', 'Sánchez', 'Ramírez', 'Torres', 'Flores'];

  function elegir(lista) {
    return lista[Math.floor(rand() * lista.length)];
  }

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  // "Relato" del centro de trabajo simulado: algunos dominios cargan más
  // riesgo (carga de trabajo, jornada, interferencia trabajo-familia,
  // atención a clientes) y otros están relativamente sanos (ambiente
  // físico, relaciones y liderazgo) — así las gráficas y alertas del
  // dashboard muestran variación real en vez de un promedio plano.
  const OFFSET_RIESGO_POR_DOMINIO = {
    'ambiente-trabajo': -0.12,
    'carga-trabajo': 0.20,
    'jornada-trabajo': 0.18,
    'interferencia-trabajo-familia': 0.12,
    'falta-control': 0.05,
    'liderazgo': -0.10,
    'relaciones-trabajo': -0.16,
    'reconocimiento': 0.02,
    'pertenencia-estabilidad': -0.04,
    'violencia': -0.08,
    'atencion-clientes': 0.14,
    'personal-a-cargo': -0.02
  };

  function fechaAleatoria() {
    // últimos 45 días antes de "hoy" (fija, no usa Date.now para reproducibilidad)
    const base = new Date('2026-08-14T12:00:00Z').getTime();
    const dias = Math.floor(rand() * 45);
    const d = new Date(base - dias * 24 * 60 * 60 * 1000);
    return d.toISOString().slice(0, 10);
  }

  /**
   * Genera directamente un VALOR DE RIESGO 0-4 (ya en la misma escala que
   * usa `respuestas[].valor` en la app real: 0 = sin aporte de riesgo,
   * 4 = máximo aporte de riesgo), sesgado por un "perfil de riesgo" del
   * empleado simulado (0 = perfil sano, 1 = perfil con riesgo alto).
   *
   * Importante: NO vuelve a aplicar la dirección normal/inversa aquí,
   * porque `valor` ya está en escala de riesgo — la dirección del ítem
   * (ver questions.js) solo importa al traducir la opción de respuesta
   * ("Siempre".."Nunca") elegida por la persona a este número; una vez
   * que ya es un número de riesgo, todos los ítems se comparan igual.
   */
  function valorSesgado(perfilRiesgo) {
    const r = rand();
    if (r < perfilRiesgo) {
      return 3 + Math.round(rand()); // 3 o 4: aporta mucho riesgo
    }
    return Math.round(rand() * 0.9); // mayormente 0, a veces 1: aporta poco riesgo
  }

  function generarRegistro(index) {
    const tienePersonalACargo = rand() < 0.25;
    const atiendeClientes = rand() < 0.35;

    // Perfil de riesgo variado (una mezcla realista: mayoría Nulo/Bajo,
    // franja media, y una minoría en Alto/Muy alto), para que el
    // dashboard muestre variedad de niveles en vez de un solo extremo.
    const perfilRiesgo = rand() < 0.12 ? (0.6 + rand() * 0.3)   // ~12% riesgo muy alto
      : rand() < 0.30 ? (0.32 + rand() * 0.22)                   // ~26% riesgo medio/alto
      : (0.02 + rand() * 0.22);                                  // resto (~62%): riesgo nulo/bajo/medio-bajo

    const secciones = window.NOM035_SECTIONS.filter(function (s) {
      if (!s.condicional) return true;
      return !!{ tienePersonalACargo: tienePersonalACargo, atiendeClientes: atiendeClientes }[s.condicional];
    });

    const respuestas = [];
    secciones.forEach(function (seccion) {
      const offsetDominio = OFFSET_RIESGO_POR_DOMINIO[seccion.id] || 0;
      const perfilDominio = clamp(perfilRiesgo + offsetDominio, 0.02, 0.95);
      seccion.preguntas.forEach(function (id) {
        const pregunta = window.NOM035_QUESTIONS.find(function (q) { return q.id === id; });
        respuestas.push({
          pregunta: id,
          texto: pregunta.text,
          valor: valorSesgado(perfilDominio)
        });
      });
    });

    const nombre = elegir(NOMBRES);
    const nombreCompleto = nombre ? (nombre + ' ' + elegir(APELLIDOS)) : null;

    return {
      norma: 'NOM-035-STPS-2018',
      guia: 'Guía de Referencia III',
      empleado: {
        nombre: nombreCompleto,
        departamento: elegir(DEPARTAMENTOS),
        puesto: elegir(PUESTOS),
        fecha: fechaAleatoria(),
        tienePersonalACargo: tienePersonalACargo,
        atiendeClientes: atiendeClientes
      },
      respuestas: respuestas,
      totalPreguntasAplicables: respuestas.length,
      capturadoEn: new Date('2026-08-14T12:00:00Z').toISOString(),
      capturadoOffline: rand() < 0.1,
      _mock: true,
      _id: 'mock-' + index
    };
  }

  function generarDatosDeEjemplo(cantidad) {
    const registros = [];
    for (let i = 1; i <= cantidad; i++) {
      registros.push(generarRegistro(i));
    }
    return registros;
  }

  window.NOM035_MOCK_DATA = generarDatosDeEjemplo(32);
})();
