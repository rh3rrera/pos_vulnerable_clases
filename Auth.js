// ============================================================
// Auth.js - Clase para autenticación de usuarios
// ⚠️ VULNERABILIDADES:
//   - Credenciales hardcodeadas en el cliente
//   - Contraseñas hasheadas con MD5 (vulnerable a rainbow tables)
//   - Sesión guardada en localStorage sin cifrar
//   - Auto-login manipulable desde DevTools
// ============================================================

var Auth = (function() {

  // ⚠️ VULNERABILIDAD: Usuarios y hashes visibles en el código fuente
  var USUARIOS = {
    "admin":  { hash: "0192023a7bbd73250516f069df18b500", rol: "administrador", salario: 15000 },
    "cajero": { hash: "f0b592b8d8e35b3fd9027b3f18e74ad8", rol: "cajero",         salario: 8000  }
  };

  function Auth(logger) {
    this.logger = logger;
  }

  // ⚠️ VULNERABILIDAD: MD5 es rompible fácilmente con rainbow tables
  Auth.prototype.login = function(usuario, password, onSuccess, onError) {
    var hashIntento = CryptoJS.MD5(password).toString();

    this.logger.warn("Intento de login: usuario=" + usuario + " hash=" + hashIntento);

    if (USUARIOS[usuario] && USUARIOS[usuario].hash === hashIntento) {
      var sesion = {
        usuario: usuario,
        rol: USUARIOS[usuario].rol,
        salario: USUARIOS[usuario].salario,  // ⚠️ dato sensible en sesión
        loginTime: new Date().toString(),
        hashPassword: hashIntento             // ⚠️ guardando el hash en localStorage
      };

      // ⚠️ VULNERABILIDAD: localStorage sin cifrar — editable desde DevTools
      localStorage.setItem("sesion", JSON.stringify(sesion));
      this.logger.info("Login exitoso: " + usuario + " (" + USUARIOS[usuario].rol + ")");
      onSuccess(sesion);
    } else {
      this.logger.error("Login FALLIDO para usuario: " + usuario);
      onError("Usuario o contraseña incorrectos");
    }
  };

  // ⚠️ VULNERABILIDAD: Cualquiera puede editar localStorage y auto-loguearse como admin
  Auth.prototype.getSesionGuardada = function() {
    var raw = localStorage.getItem("sesion");
    return raw ? JSON.parse(raw) : null;
  };

  Auth.prototype.cerrarSesion = function() {
    localStorage.removeItem("sesion");
    this.logger.warn("Sesión cerrada");
  };

  return Auth;
})();
