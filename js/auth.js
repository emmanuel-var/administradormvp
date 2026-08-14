/**
 * auth.js
 * ------------------------------------------------------------------
 * Autenticación del dashboard.
 *
 * ⚠️ IMPORTANTE — SOLO PARA ESTE MVP:
 * Mientras `window.FIREBASE_ENABLED` sea `false` (ver
 * js/firebase-config.js), el login usa una credencial LOCAL fija
 * (usuario "administrador" / contraseña "1234") definida abajo en
 * `CREDENCIAL_LOCAL_MVP`. Esto es solo para poder ver y probar el
 * dashboard de inmediato. NO ES SEGURO: cualquier persona que revise
 * el código fuente (js/auth.js) puede ver la contraseña. Antes de usar
 * esta app con datos reales de trabajadores, activa Firebase
 * Authentication siguiendo las instrucciones de js/firebase-config.js
 * — a partir de ahí, esta función usará `iniciarSesionFirebase()` en
 * vez de la credencial local, y la contraseña real nunca viajará ni se
 * guardará en el código fuente.
 * ------------------------------------------------------------------
 */

(function () {
  'use strict';

  var SESSION_KEY = 'nom035_admin_sesion_v1';

  // Credencial local de demostración — ELIMINAR al activar Firebase Auth.
  var CREDENCIAL_LOCAL_MVP = {
    usuario: 'administrador',
    password: '1234'
  };

  function sesionActiva() {
    return sessionStorage.getItem(SESSION_KEY) === '1';
  }

  function marcarSesionActiva(nombreUsuario) {
    sessionStorage.setItem(SESSION_KEY, '1');
    sessionStorage.setItem(SESSION_KEY + '_user', nombreUsuario || 'administrador');
  }

  function cerrarSesion() {
    sessionStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem(SESSION_KEY + '_user');
    if (window.FIREBASE_ENABLED) {
      window.cerrarSesionFirebase();
    }
  }

  function nombreUsuarioActual() {
    return sessionStorage.getItem(SESSION_KEY + '_user') || 'administrador';
  }

  /**
   * Intenta iniciar sesión. Usa Firebase Auth si está habilitado;
   * si no, cae al modo local de este MVP.
   * @returns {Promise<{ok:boolean, error?:string}>}
   */
  async function intentarLogin(usuario, password) {
    if (window.FIREBASE_ENABLED) {
      try {
        // Con Firebase, el "usuario" pre-autorizado se identifica por
        // correo electrónico (lo que hayas dado de alta en la consola).
        var user = await window.iniciarSesionFirebase(usuario, password);
        marcarSesionActiva(user.email || usuario);
        return { ok: true };
      } catch (err) {
        return { ok: false, error: 'Correo o contraseña incorrectos.' };
      }
    }

    // Modo local MVP
    if (usuario === CREDENCIAL_LOCAL_MVP.usuario && password === CREDENCIAL_LOCAL_MVP.password) {
      marcarSesionActiva(usuario);
      return { ok: true };
    }
    return { ok: false, error: 'Usuario o contraseña incorrectos.' };
  }

  window.NOM035_AUTH = {
    sesionActiva: sesionActiva,
    cerrarSesion: cerrarSesion,
    intentarLogin: intentarLogin,
    nombreUsuarioActual: nombreUsuarioActual
  };
})();
