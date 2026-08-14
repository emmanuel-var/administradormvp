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

  // ------------------------------------------------------------------
  // Envoltura de sessionStorage con respaldo en memoria.
  // Algunos navegadores/configuraciones (por ejemplo abrir el archivo
  // con doble clic como file://, modo incógnito con almacenamiento
  // bloqueado, o políticas corporativas) pueden lanzar una excepción al
  // usar sessionStorage. Si eso pasa, seguimos funcionando dentro de la
  // misma sesión de la pestaña usando una variable en memoria, en vez de
  // dejar el login colgado sin explicación.
  // ------------------------------------------------------------------
  var memoria = {};
  var storageDisponible = true;
  try {
    sessionStorage.setItem('__nom035_test__', '1');
    sessionStorage.removeItem('__nom035_test__');
  } catch (e) {
    storageDisponible = false;
    console.warn('sessionStorage no está disponible; se usará memoria temporal (la sesión no persistirá si recargas la página).', e);
  }

  function storageSet(key, value) {
    if (storageDisponible) {
      try { sessionStorage.setItem(key, value); return; } catch (e) { storageDisponible = false; }
    }
    memoria[key] = value;
  }

  function storageGet(key) {
    if (storageDisponible) {
      try { return sessionStorage.getItem(key); } catch (e) { storageDisponible = false; }
    }
    return memoria[key] !== undefined ? memoria[key] : null;
  }

  function storageRemove(key) {
    if (storageDisponible) {
      try { sessionStorage.removeItem(key); return; } catch (e) { storageDisponible = false; }
    }
    delete memoria[key];
  }

  function sesionActiva() {
    return storageGet(SESSION_KEY) === '1';
  }

  function marcarSesionActiva(nombreUsuario) {
    storageSet(SESSION_KEY, '1');
    storageSet(SESSION_KEY + '_user', nombreUsuario || 'administrador');
  }

  function cerrarSesion() {
    storageRemove(SESSION_KEY);
    storageRemove(SESSION_KEY + '_user');
    if (window.FIREBASE_ENABLED) {
      window.cerrarSesionFirebase();
    }
  }

  function nombreUsuarioActual() {
    return storageGet(SESSION_KEY + '_user') || 'administrador';
  }

  /**
   * Intenta iniciar sesión. Usa Firebase Auth si está habilitado;
   * si no, cae al modo local de este MVP.
   * @returns {Promise<{ok:boolean, error?:string}>}
   */
  async function intentarLogin(usuario, password) {
    var usuarioLimpio = (usuario || '').trim();
    var passwordLimpio = (password || '').trim();

    if (window.FIREBASE_ENABLED) {
      try {
        // Con Firebase, el "usuario" pre-autorizado se identifica por
        // correo electrónico (lo que hayas dado de alta en la consola).
        var user = await window.iniciarSesionFirebase(usuarioLimpio, passwordLimpio);
        marcarSesionActiva(user.email || usuarioLimpio);
        return { ok: true };
      } catch (err) {
        console.error('Error al iniciar sesión con Firebase Auth:', err);
        return { ok: false, error: 'Correo o contraseña incorrectos.' };
      }
    }

    // Modo local MVP (usuario sin distinguir mayúsculas/minúsculas, para
    // que no falle por un acento o mayúscula accidental al escribirlo).
    if (usuarioLimpio.toLowerCase() === CREDENCIAL_LOCAL_MVP.usuario && passwordLimpio === CREDENCIAL_LOCAL_MVP.password) {
      marcarSesionActiva(usuarioLimpio);
      return { ok: true };
    }
    return { ok: false, error: 'Usuario o contraseña incorrectos. Usa "administrador" / "1234".' };
  }

  window.NOM035_AUTH = {
    sesionActiva: sesionActiva,
    cerrarSesion: cerrarSesion,
    intentarLogin: intentarLogin,
    nombreUsuarioActual: nombreUsuarioActual
  };
})();
