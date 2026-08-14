/**
 * dashboard.js
 * Renderiza KPIs, alertas, gráficas (Chart.js) y la tabla de resultados
 * individuales a partir de un arreglo de registros (mock o Firestore).
 */

(function () {
  'use strict';

  var chartCategorias = null;
  var chartDominios = null;

  var estado = {
    registros: [],
    agregado: null,
    filtroDepartamento: '',
    filtroNivel: ''
  };

  function $(id) { return document.getElementById(id); }

  function claseNivel(nivel) {
    return 'badge-nivel--' + nivel.toLowerCase().replace(/\s+/g, '-').replace('muy-alto', 'muy-alto');
  }

  function badgeNivelHtml(nivel) {
    return '<span class="badge-nivel ' + claseNivel(nivel) + '">' + nivel + '</span>';
  }

  function colorNivel(nivel) {
    var map = {
      'Nulo': getComputedStyle(document.documentElement).getPropertyValue('--nivel-nulo').trim(),
      'Bajo': getComputedStyle(document.documentElement).getPropertyValue('--nivel-bajo').trim(),
      'Medio': getComputedStyle(document.documentElement).getPropertyValue('--nivel-medio').trim(),
      'Alto': getComputedStyle(document.documentElement).getPropertyValue('--nivel-alto').trim(),
      'Muy alto': getComputedStyle(document.documentElement).getPropertyValue('--nivel-muy-alto').trim()
    };
    return map[nivel] || '#999';
  }

  // ---------------------------------------------------------------
  // KPIs
  // ---------------------------------------------------------------
  function renderKpis(agregado) {
    var pctAlto = agregado.totalPersonas
      ? Math.round((agregado.personasAltoOMuyAlto / agregado.totalPersonas) * 100)
      : 0;

    var categoriaMasAlta = agregado.categoriasGrupo.slice().sort(function (a, b) {
      return (b.puntajePromedio / (b.maximoPromedio || 1)) - (a.puntajePromedio / (a.maximoPromedio || 1));
    })[0];

    var tarjetas = [
      { label: 'Cuestionarios recibidos', value: agregado.totalPersonas, sub: 'Total de registros' },
      { label: 'Personas en riesgo Alto/Muy alto', value: pctAlto + '%', sub: agregado.personasAltoOMuyAlto + ' de ' + agregado.totalPersonas + ' personas' },
      { label: 'Nivel de riesgo grupal (total)', valueHtml: badgeNivelHtml(agregado.totalGrupo.nivel), sub: agregado.totalGrupo.requierePlan ? 'Requiere plan de acción' : 'Sin acción inmediata requerida' },
      { label: 'Categoría con mayor riesgo', value: categoriaMasAlta ? categoriaMasAlta.categoria : '—', sub: categoriaMasAlta ? categoriaMasAlta.nivel : '' }
    ];

    $('kpi-row').innerHTML = tarjetas.map(function (t) {
      return '<div class="kpi-card">' +
        '<div class="kpi-card__label">' + t.label + '</div>' +
        '<div class="kpi-card__value">' + (t.valueHtml || t.value) + '</div>' +
        '<div class="kpi-card__sub">' + (t.sub || '') + '</div>' +
        '</div>';
    }).join('');
  }

  // ---------------------------------------------------------------
  // Alertas
  // ---------------------------------------------------------------
  function renderAlertas(agregado) {
    var alertas = [];

    agregado.categoriasGrupo.forEach(function (c) {
      if (c.requierePlan) {
        alertas.push({
          nivel: c.nivel,
          titulo: 'Categoría: ' + c.categoria,
          desc: window.NOM035_SCORING.ACCIONES_POR_NIVEL[c.nivel]
        });
      }
    });

    agregado.dominiosGrupo.forEach(function (d) {
      if (d.requierePlan) {
        alertas.push({
          nivel: d.nivel,
          titulo: 'Dominio: ' + d.dominio + ' (' + d.categoria + ')',
          desc: window.NOM035_SCORING.ACCIONES_POR_NIVEL[d.nivel]
        });
      }
    });

    var lista = $('alerts-list');
    if (!alertas.length) {
      lista.innerHTML = '<p class="alerts-empty">No hay categorías ni dominios en riesgo Alto o Muy alto con los datos actuales.</p>';
      return;
    }

    alertas.sort(function (a, b) {
      return (a.nivel === 'Muy alto' ? 0 : 1) - (b.nivel === 'Muy alto' ? 0 : 1);
    });

    lista.innerHTML = alertas.map(function (a) {
      var claseExtra = a.nivel === 'Muy alto' ? ' alert-item--muy-alto' : '';
      return '<div class="alert-item' + claseExtra + '">' +
        '<div class="alert-item__body">' +
        '<div class="alert-item__title">' + a.titulo + ' ' + badgeNivelHtml(a.nivel) + '</div>' +
        '<div class="alert-item__desc">' + a.desc + '</div>' +
        '</div></div>';
    }).join('');
  }

  // ---------------------------------------------------------------
  // Gráficas (Chart.js)
  // ---------------------------------------------------------------
  function porcentaje(item) {
    return item.maximoPromedio ? Math.round((item.puntajePromedio / item.maximoPromedio) * 100) : 0;
  }

  function renderGraficaCategorias(agregado) {
    var ctx = $('chart-categorias').getContext('2d');
    var datos = agregado.categoriasGrupo;

    if (chartCategorias) chartCategorias.destroy();
    chartCategorias = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: datos.map(function (d) { return d.categoria; }),
        datasets: [{
          label: '% de riesgo promedio',
          data: datos.map(porcentaje),
          backgroundColor: datos.map(function (d) { return colorNivel(d.nivel); }),
          borderRadius: 6,
          maxBarThickness: 46
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          y: { beginAtZero: true, max: 100, ticks: { callback: function (v) { return v + '%'; } } },
          x: { ticks: { autoSkip: false, maxRotation: 40, minRotation: 0 } }
        }
      }
    });
  }

  function renderGraficaDominios(agregado) {
    var ctx = $('chart-dominios').getContext('2d');
    var datos = agregado.dominiosGrupo.slice().sort(function (a, b) { return porcentaje(b) - porcentaje(a); });

    if (chartDominios) chartDominios.destroy();
    chartDominios = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: datos.map(function (d) { return d.dominio; }),
        datasets: [{
          label: '% de riesgo promedio',
          data: datos.map(porcentaje),
          backgroundColor: datos.map(function (d) { return colorNivel(d.nivel); }),
          borderRadius: 6
        }]
      },
      options: {
        indexAxis: 'y',
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { beginAtZero: true, max: 100, ticks: { callback: function (v) { return v + '%'; } } }
        }
      }
    });
  }

  // ---------------------------------------------------------------
  // Tabla individual
  // ---------------------------------------------------------------
  function poblarFiltroDepartamentos(agregado) {
    var select = $('filtro-departamento');
    var actuales = new Set(Array.from(select.options).map(function (o) { return o.value; }));
    var departamentos = Array.from(new Set(agregado.desglosesIndividuales.map(function (d) { return d.empleado.departamento; }))).sort();

    departamentos.forEach(function (dep) {
      if (!actuales.has(dep)) {
        var opt = document.createElement('option');
        opt.value = dep;
        opt.textContent = dep;
        select.appendChild(opt);
      }
    });
  }

  function filasFiltradas(agregado) {
    return agregado.desglosesIndividuales.filter(function (d) {
      if (estado.filtroDepartamento && d.empleado.departamento !== estado.filtroDepartamento) return false;
      if (estado.filtroNivel && d.total.nivel !== estado.filtroNivel) return false;
      return true;
    });
  }

  function renderTabla(agregado) {
    var filas = filasFiltradas(agregado);
    var tbody = $('results-tbody');
    tbody.innerHTML = '';
    $('results-empty').hidden = filas.length > 0;

    filas.forEach(function (d, idx) {
      var tr = document.createElement('tr');
      tr.innerHTML =
        '<td><button class="row-toggle" type="button" aria-label="Ver detalle">+</button></td>' +
        '<td>' + (d.empleado.nombre || '(no proporcionado)') + '</td>' +
        '<td>' + d.empleado.departamento + '</td>' +
        '<td>' + d.empleado.puesto + '</td>' +
        '<td>' + d.empleado.fecha + '</td>' +
        '<td>' + d.total.puntaje + ' / ' + d.total.maximo + '</td>' +
        '<td>' + badgeNivelHtml(d.total.nivel) + '</td>';

      var detailTpl = document.getElementById('template-detalle-fila');
      var detailRow = detailTpl.content.firstElementChild.cloneNode(true);
      detailRow.hidden = true;
      var domainsWrap = detailRow.querySelector('.detail-panel__domains');
      domainsWrap.innerHTML = d.dominios.map(function (dom) {
        var pct = dom.maximo ? Math.round((dom.puntaje / dom.maximo) * 100) : 0;
        return '<div class="detail-domain">' +
          '<div class="detail-domain__name">' + dom.dominio + '</div>' +
          '<div class="detail-domain__meta"><span>' + pct + '% (' + dom.puntaje + '/' + dom.maximo + ')</span>' + badgeNivelHtml(dom.nivel) + '</div>' +
          '</div>';
      }).join('');

      tr.querySelector('.row-toggle').addEventListener('click', function () {
        detailRow.hidden = !detailRow.hidden;
        tr.querySelector('.row-toggle').textContent = detailRow.hidden ? '+' : '−';
      });

      tbody.appendChild(tr);
      tbody.appendChild(detailRow);
    });
  }

  // ---------------------------------------------------------------
  // Exportar JSON
  // ---------------------------------------------------------------
  function exportarJson() {
    var blob = new Blob([JSON.stringify(estado.registros, null, 2)], { type: 'application/json' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'nom035_respuestas.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  // ---------------------------------------------------------------
  // API pública
  // ---------------------------------------------------------------
  function render(registros) {
    estado.registros = registros;
    estado.agregado = window.NOM035_SCORING.calcularAgregadoGrupal(registros);

    renderKpis(estado.agregado);
    renderAlertas(estado.agregado);
    renderGraficaCategorias(estado.agregado);
    renderGraficaDominios(estado.agregado);
    poblarFiltroDepartamentos(estado.agregado);
    renderTabla(estado.agregado);
  }

  function initFiltros() {
    $('filtro-departamento').addEventListener('change', function (e) {
      estado.filtroDepartamento = e.target.value;
      renderTabla(estado.agregado);
    });
    $('filtro-nivel').addEventListener('change', function (e) {
      estado.filtroNivel = e.target.value;
      renderTabla(estado.agregado);
    });
    $('btn-exportar').addEventListener('click', exportarJson);
  }

  window.NOM035_DASHBOARD = {
    render: render,
    initFiltros: initFiltros
  };
})();
