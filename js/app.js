/**
 * app.js
 * Arranque de la SPA: maneja el login, decide la fuente de datos
 * (Firestore si Firebase está habilitado y hay conexión; si no,
 * datos de ejemplo) y dispara el renderizado del dashboard.
 */

(function () {
  'use strict';

  function $(id) { return document.getElementById(id); }

  function mostrarLogin() {
    $('login-screen').hidden = false;
    $('dashboard-screen').hidden = true;
  }

  async function mostrarDashboard() {
    $('login-screen').hidden = true;
    $('dashboard-screen').hidden = false;

    var badge = $('data-source-badge');
    var registros;

    if (window.FIREBASE_ENABLED && navigator.onLine) {
      try {
        registros = await window.leerRespuestasDeFirestore();
        badge.textContent = 'Firebase conectado · ' + registros.length + ' registros';
        badge.classList.add('data-source-badge--live');
      } catch (err) {
        console.warn('No se pudieron leer datos de Firestore, se usan datos de ejemplo:', err);
        registros = window.NOM035_MOCK_DATA;
        badge.textContent = 'Datos de ejemplo (MVP) — error al leer Firestore';
      }
    } else {
      registros = window.NOM035_MOCK_DATA;
      badge.textContent = window.FIREBASE_ENABLED
        ? 'Datos de ejemplo (MVP) — sin conexión'
        : 'Datos de ejemplo (MVP)';
    }

    try {
      window.NOM035_DASHBOARD.render(registros);
    } catch (err) {
      // Si algo falla al dibujar (por ejemplo Chart.js no cargó), no
      // dejamos una pantalla en blanco sin explicación.
      console.error('Error al renderizar el dashboard:', err);
      var main = document.querySelector('.app-main--wide');
      if (main) {
        main.insertAdjacentHTML('afterbegin',
          '<div class="error-text">Ocurrió un error al cargar el dashboard (' + (err && err.message ? err.message : 'ver consola') + '). ' +
          'Revisa que la carpeta <code>vendor/</code> se haya copiado junto con los demás archivos.</div>');
      }
    }
  }

  function initLoginForm() {
    $('form-login').addEventListener('submit', async function (e) {
      e.preventDefault();
      var usuario = $('input-usuario').value;
      var password = $('input-password').value;
      var btn = $('btn-login');
      var errorEl = $('login-error');

      errorEl.hidden = true;
      btn.disabled = true;
      btn.textContent = 'Verificando…';

      try {
        var resultado = await window.NOM035_AUTH.intentarLogin(usuario, password);

        if (!resultado.ok) {
          errorEl.textContent = resultado.error || 'No se pudo iniciar sesión.';
          errorEl.hidden = false;
          return;
        }

        await mostrarDashboard();
      } catch (err) {
        // Cualquier falla inesperada (por ejemplo almacenamiento del
        // navegador bloqueado) se muestra en vez de dejar el botón
        // colgado en "Verificando…" sin explicación.
        console.error('Error inesperado al iniciar sesión:', err);
        errorEl.textContent = 'Ocurrió un error inesperado (' + (err && err.message ? err.message : 'ver consola del navegador') + '). Intenta de nuevo.';
        errorEl.hidden = false;
      } finally {
        btn.disabled = false;
        btn.textContent = 'Iniciar sesión';
      }
    });
  }

  function initLogout() {
    $('btn-logout').addEventListener('click', function () {
      window.NOM035_AUTH.cerrarSesion();
      $('form-login').reset();
      mostrarLogin();
    });
  }

  function init() {
    initLoginForm();
    initLogout();
    window.NOM035_DASHBOARD.initFiltros();

    if (window.NOM035_AUTH.sesionActiva()) {
      mostrarDashboard();
    } else {
      mostrarLogin();
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
