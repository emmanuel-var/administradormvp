/**
 * questions.js
 * Banco de reactivos de la Guía de Referencia III de la NOM-035-STPS-2018
 * "Cuestionario de identificación de los factores de riesgo psicosocial y
 *  evaluación del entorno organizacional" para centros de trabajo de más
 *  de 50 trabajadores (72 ítems).
 *
 * Fuente: Anexo "Guía de Referencia III" publicado en el Diario Oficial de
 * la Federación (DOF) el 23/10/2018, NOM-035-STPS-2018.
 *
 * Cada reactivo tiene una dirección de calificación conforme a la norma:
 *  - "normal"  -> Siempre=0, Casi siempre=1, Algunas veces=2, Casi nunca=3, Nunca=4
 *                 (se usa en reactivos que describen una condición FAVORABLE;
 *                  entre más frecuente ocurre, MENOR es el puntaje de riesgo)
 *  - "inversa" -> Siempre=4, Casi siempre=3, Algunas veces=2, Casi nunca=1, Nunca=0
 *                 (se usa en reactivos que describen una condición DE RIESGO;
 *                  entre más frecuente ocurre, MAYOR es el puntaje de riesgo)
 *
 * NOTA IMPORTANTE (transparencia técnica):
 * Este MVP captura fielmente el texto de los 72 reactivos, sus 5 opciones de
 * respuesta y el valor numérico 0-4 de cada respuesta conforme a la dirección
 * de calificación de cada ítem. El cálculo de "nivel de riesgo" por dominio,
 * categoría y total (Tablas 3, 4 y 5 de la Guía III, con sus puntos de corte
 * "Nulo/Bajo/Medio/Alto/Muy alto") NO se calcula automáticamente en esta
 * versión porque esos puntos de corte deben verificarse contra el documento
 * oficial vigente antes de usarse para tomar decisiones de cumplimiento. La
 * app exporta los valores crudos (0-4) por pregunta para que ese cálculo se
 * haga de forma centralizada y verificada (hoja de cálculo oficial STPS,
 * o backend) a partir de los datos ya capturados.
 */

const NOM035_SECTIONS = [
  {
    id: 'ambiente-trabajo',
    categoria: 'Ambiente de Trabajo',
    dominio: 'Condiciones en el ambiente de trabajo',
    preguntas: [1, 2, 3, 4, 5]
  },
  {
    id: 'carga-trabajo',
    categoria: 'Factores propios de la actividad',
    dominio: 'Carga de trabajo',
    preguntas: [6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16]
  },
  {
    id: 'jornada-trabajo',
    categoria: 'Organización del tiempo de trabajo',
    dominio: 'Jornada de trabajo',
    preguntas: [17, 18]
  },
  {
    id: 'interferencia-trabajo-familia',
    categoria: 'Organización del tiempo de trabajo',
    dominio: 'Interferencia en la relación trabajo-familia',
    preguntas: [19, 20, 21, 22]
  },
  {
    id: 'falta-control',
    categoria: 'Factores propios de la actividad',
    dominio: 'Falta de control sobre el trabajo',
    preguntas: [23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36]
  },
  {
    id: 'liderazgo',
    categoria: 'Liderazgo y relaciones en el trabajo',
    dominio: 'Liderazgo',
    preguntas: [37, 38, 39, 40, 41]
  },
  {
    id: 'relaciones-trabajo',
    categoria: 'Liderazgo y relaciones en el trabajo',
    dominio: 'Relaciones en el trabajo',
    preguntas: [42, 43, 44, 45, 46]
  },
  {
    id: 'reconocimiento',
    categoria: 'Entorno Organizacional',
    dominio: 'Reconocimiento del desempeño',
    preguntas: [47, 48, 49, 50, 51, 52, 53]
  },
  {
    id: 'pertenencia-estabilidad',
    categoria: 'Entorno Organizacional',
    dominio: 'Insuficiente sentido de pertenencia e inestabilidad',
    preguntas: [54, 55, 56, 57]
  },
  {
    id: 'violencia',
    categoria: 'Liderazgo y relaciones en el trabajo',
    dominio: 'Violencia',
    preguntas: [58, 59, 60, 61, 62, 63, 64]
  },
  {
    id: 'atencion-clientes',
    categoria: 'Secciones adicionales (condicionales)',
    dominio: 'Atención a clientes o usuarios',
    condicional: 'atiendeClientes',
    preguntas: [65, 66, 67, 68]
  },
  {
    id: 'personal-a-cargo',
    categoria: 'Secciones adicionales (condicionales)',
    dominio: 'Personal a su cargo',
    condicional: 'tienePersonalACargo',
    preguntas: [69, 70, 71, 72]
  }
];

// direction: 'normal' = Siempre 0..4 Nunca | 'inversa' = Siempre 4..0 Nunca
const NOM035_QUESTIONS = [
  { id: 1, direction: 'normal', text: 'El espacio donde trabajo me permite realizar mis actividades de manera segura e higiénica' },
  { id: 2, direction: 'inversa', text: 'Mi trabajo me exige hacer mucho esfuerzo físico' },
  { id: 3, direction: 'inversa', text: 'Me preocupa sufrir un accidente en mi trabajo' },
  { id: 4, direction: 'normal', text: 'Considero que en mi trabajo se aplican las normas de seguridad y salud en el trabajo' },
  { id: 5, direction: 'inversa', text: 'Considero que las actividades que realizo son peligrosas' },
  { id: 6, direction: 'inversa', text: 'Por la cantidad de trabajo que tengo debo quedarme tiempo adicional a mi turno' },
  { id: 7, direction: 'inversa', text: 'Por la cantidad de trabajo que tengo debo trabajar sin parar' },
  { id: 8, direction: 'inversa', text: 'Considero que es necesario mantener un ritmo de trabajo acelerado' },
  { id: 9, direction: 'inversa', text: 'Mi trabajo exige que esté muy concentrado' },
  { id: 10, direction: 'inversa', text: 'Mi trabajo requiere que memorice mucha información' },
  { id: 11, direction: 'inversa', text: 'En mi trabajo tengo que tomar decisiones difíciles muy rápido' },
  { id: 12, direction: 'inversa', text: 'Mi trabajo exige que atienda varios asuntos al mismo tiempo' },
  { id: 13, direction: 'inversa', text: 'En mi trabajo soy responsable de cosas de mucho valor' },
  { id: 14, direction: 'inversa', text: 'Respondo ante mi jefe por los resultados de toda mi área de trabajo' },
  { id: 15, direction: 'inversa', text: 'En el trabajo me dan órdenes contradictorias' },
  { id: 16, direction: 'inversa', text: 'Considero que en mi trabajo me piden hacer cosas innecesarias' },
  { id: 17, direction: 'inversa', text: 'Trabajo horas extras más de tres veces a la semana' },
  { id: 18, direction: 'inversa', text: 'Mi trabajo me exige laborar en días de descanso, festivos o fines de semana' },
  { id: 19, direction: 'inversa', text: 'Considero que el tiempo en el trabajo es mucho y perjudica mis actividades familiares o personales' },
  { id: 20, direction: 'inversa', text: 'Debo atender asuntos de trabajo cuando estoy en casa' },
  { id: 21, direction: 'inversa', text: 'Pienso en las actividades familiares o personales cuando estoy en mi trabajo' },
  { id: 22, direction: 'inversa', text: 'Pienso que mis responsabilidades familiares afectan mi trabajo' },
  { id: 23, direction: 'normal', text: 'Mi trabajo permite que desarrolle nuevas habilidades' },
  { id: 24, direction: 'normal', text: 'En mi trabajo puedo aspirar a un mejor puesto' },
  { id: 25, direction: 'normal', text: 'Durante mi jornada de trabajo puedo tomar pausas cuando las necesito' },
  { id: 26, direction: 'normal', text: 'Puedo decidir cuánto trabajo realizo durante la jornada laboral' },
  { id: 27, direction: 'normal', text: 'Puedo decidir la velocidad a la que realizo mis actividades en mi trabajo' },
  { id: 28, direction: 'normal', text: 'Puedo cambiar el orden de las actividades que realizo en mi trabajo' },
  { id: 29, direction: 'inversa', text: 'Los cambios que se presentan en mi trabajo dificultan mi labor' },
  { id: 30, direction: 'normal', text: 'Cuando se presentan cambios en mi trabajo se tienen en cuenta mis ideas o aportaciones' },
  { id: 31, direction: 'normal', text: 'Me informan con claridad cuáles son mis funciones' },
  { id: 32, direction: 'normal', text: 'Me explican claramente los resultados que debo obtener en mi trabajo' },
  { id: 33, direction: 'normal', text: 'Me explican claramente los objetivos de mi trabajo' },
  { id: 34, direction: 'normal', text: 'Me informan con quién puedo resolver problemas o asuntos de trabajo' },
  { id: 35, direction: 'normal', text: 'Me permiten asistir a capacitaciones relacionadas con mi trabajo' },
  { id: 36, direction: 'normal', text: 'Recibo capacitación útil para hacer mi trabajo' },
  { id: 37, direction: 'normal', text: 'Mi jefe ayuda a organizar mejor el trabajo' },
  { id: 38, direction: 'normal', text: 'Mi jefe tiene en cuenta mis puntos de vista y opiniones' },
  { id: 39, direction: 'normal', text: 'Mi jefe me comunica a tiempo la información relacionada con el trabajo' },
  { id: 40, direction: 'normal', text: 'La orientación que me da mi jefe me ayuda a realizar mejor mi trabajo' },
  { id: 41, direction: 'normal', text: 'Mi jefe ayuda a solucionar los problemas que se presentan en el trabajo' },
  { id: 42, direction: 'normal', text: 'Puedo confiar en mis compañeros de trabajo' },
  { id: 43, direction: 'normal', text: 'Entre compañeros solucionamos los problemas de trabajo de forma respetuosa' },
  { id: 44, direction: 'normal', text: 'En mi trabajo me hacen sentir parte del grupo' },
  { id: 45, direction: 'normal', text: 'Cuando tenemos que realizar trabajo de equipo los compañeros colaboran' },
  { id: 46, direction: 'normal', text: 'Mis compañeros de trabajo me ayudan cuando tengo dificultades' },
  { id: 47, direction: 'normal', text: 'Me informan sobre lo que hago bien en mi trabajo' },
  { id: 48, direction: 'normal', text: 'La forma como evalúan mi trabajo en mi centro de trabajo me ayuda a mejorar mi desempeño' },
  { id: 49, direction: 'normal', text: 'En mi centro de trabajo me pagan a tiempo mi salario' },
  { id: 50, direction: 'normal', text: 'El pago que recibo es el que merezco por el trabajo que realizo' },
  { id: 51, direction: 'normal', text: 'Si obtengo los resultados esperados en mi trabajo me recompensan o reconocen' },
  { id: 52, direction: 'normal', text: 'Las personas que hacen bien el trabajo pueden crecer laboralmente' },
  { id: 53, direction: 'normal', text: 'Considero que mi trabajo es estable' },
  { id: 54, direction: 'inversa', text: 'En mi trabajo existe continua rotación de personal' },
  { id: 55, direction: 'normal', text: 'Siento orgullo de laborar en este centro de trabajo' },
  { id: 56, direction: 'normal', text: 'Me siento comprometido con mi trabajo' },
  { id: 57, direction: 'normal', text: 'En mi trabajo puedo expresarme libremente sin interrupciones' },
  { id: 58, direction: 'inversa', text: 'Recibo críticas constantes a mi persona y/o trabajo' },
  { id: 59, direction: 'inversa', text: 'Recibo burlas, calumnias, difamaciones, humillaciones o ridiculizaciones' },
  { id: 60, direction: 'inversa', text: 'Se ignora mi presencia o se me excluye de las reuniones de trabajo y en la toma de decisiones' },
  { id: 61, direction: 'inversa', text: 'Se manipulan las situaciones de trabajo para hacerme parecer un mal trabajador' },
  { id: 62, direction: 'inversa', text: 'Se ignoran mis éxitos laborales y se atribuyen a otros trabajadores' },
  { id: 63, direction: 'inversa', text: 'Me bloquean o impiden las oportunidades que tengo para obtener ascenso o mejora en mi trabajo' },
  { id: 64, direction: 'inversa', text: 'He presenciado actos de violencia en mi centro de trabajo' },
  { id: 65, direction: 'inversa', text: 'Atiendo clientes o usuarios muy enojados' },
  { id: 66, direction: 'inversa', text: 'Mi trabajo me exige atender personas muy necesitadas de ayuda o enfermas' },
  { id: 67, direction: 'inversa', text: 'Para hacer mi trabajo debo demostrar sentimientos distintos a los míos' },
  { id: 68, direction: 'inversa', text: 'Mi trabajo me exige atender situaciones de violencia' },
  { id: 69, direction: 'inversa', text: 'Comunican tarde los asuntos de trabajo' },
  { id: 70, direction: 'inversa', text: 'Dificultan el logro de los resultados del trabajo' },
  { id: 71, direction: 'inversa', text: 'Cooperan poco cuando se necesita' },
  { id: 72, direction: 'inversa', text: 'Ignoran las sugerencias para mejorar su trabajo' }
];

const NOM035_OPTIONS = [
  { label: 'Siempre', normal: 0, inversa: 4 },
  { label: 'Casi siempre', normal: 1, inversa: 3 },
  { label: 'Algunas veces', normal: 2, inversa: 2 },
  { label: 'Casi nunca', normal: 3, inversa: 1 },
  { label: 'Nunca', normal: 4, inversa: 0 }
];

// Exponer en window para uso desde app.js (sin módulos, compatible GitHub Pages)
window.NOM035_SECTIONS = NOM035_SECTIONS;
window.NOM035_QUESTIONS = NOM035_QUESTIONS;
window.NOM035_OPTIONS = NOM035_OPTIONS;
