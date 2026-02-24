// ============================================================
// App.js - Controlador principal de la aplicación
// Instancia y conecta todas las clases
// ============================================================

var App = (function() {

  var logger    = new Logger("log-panel");
  var auth      = new Auth(logger);
  var inventario = new Inventario(logger);
  var carrito   = new Carrito(logger);
  var ventas    = new Ventas(logger);

  // ---------- Login ----------
  function login() {
    var usuario  = $("#usuario").val();
    var password = $("#password").val();

    auth.login(usuario, password,
      function(sesion) {
        $("#login-screen").hide();
        $("#pos-screen").show();

        // ⚠️ VULNERABILIDAD: innerHTML con datos del usuario sin sanitizar
        $("#info-usuario").html(
          "Usuario: <b>" + sesion.usuario + "</b><br>" +
          "Rol: "         + sesion.rol     + "<br>"    +
          "Salario: $"    + sesion.salario + "<br>"    +   // ⚠️ dato sensible visible
          "Sesión: "      + sesion.loginTime
        );

        inventario.renderTabla("tabla-inventario");
        logger.warn("Sistema POS listo para: " + sesion.usuario);
      },
      function(msg) {
        $("#login-error").text(msg);
      }
    );
  }

  // ---------- Agregar producto al carrito ----------
  function agregarProducto() {
    var nombre   = $("#nombre-producto").val();
    var precio   = parseFloat($("#precio-producto").val());
    var cantidad = parseInt($("#cantidad-producto").val());

    if (!nombre || isNaN(precio) || isNaN(cantidad)) {
      alert("Por favor llena todos los campos");
      return;
    }

    carrito.agregar(nombre, precio, cantidad);
  }

  // ---------- Buscar producto ----------
  // ⚠️ VULNERABILIDAD: resultado inyectado en innerHTML sin sanitizar (XSS reflejado)
  function buscarProducto() {
    var termino    = $("#busqueda").val();
    var resultados = inventario.buscar(termino);

    if (resultados.length === 0) {
      // ⚠️ Refleja el input del usuario directamente en el DOM
      $("#resultado-busqueda").html("No se encontró: <b>" + termino + "</b>");
    } else {
      var html = "<ul>";
      for (var i = 0; i < resultados.length; i++) {
        html += "<li style='cursor:pointer' onclick='App.seleccionarProducto(" + i + ")'>" +
                resultados[i].nombre + " - $" + resultados[i].precio +
                "</li>";
      }
      html += "</ul>";
      $("#resultado-busqueda").html(html);
    }
  }

  function seleccionarProducto(index) {
    var p = inventario.getTodos()[index];
    $("#nombre-producto").val(p.nombre);
    $("#precio-producto").val(p.precio);
  }

  // ---------- Descuento ----------
  function aplicarDescuento() {
    var expresion  = $("#descuento").val();
    var nuevoTotal = carrito.aplicarDescuento(expresion);
    $("#total").text(nuevoTotal.toFixed(2));
  }

  // ---------- Finalizar venta ----------
  function finalizarVenta() {
    var sesion = auth.getSesionGuardada();
    if (!sesion) { alert("No hay sesión activa"); return; }
    ventas.registrar(carrito, sesion.usuario);
  }

  // ---------- Init ----------
  function init() {
    var sesionGuardada = auth.getSesionGuardada();
    if (sesionGuardada) {
      // ⚠️ VULNERABILIDAD: auto-login sin validar con servidor
      logger.warn("Sesión restaurada automáticamente para: " + sesionGuardada.usuario);
    }
    logger.warn("Sistema POS iniciado - DEBUG MODE ACTIVO");
    logger.warn("⚠️ Versión jQuery: " + $.fn.jquery);
  }

  // Exponer métodos públicos
  return {
    logger,
    carrito,
    login,
    agregarProducto,
    buscarProducto,
    seleccionarProducto,
    aplicarDescuento,
    finalizarVenta,
    limpiarCarrito: function() { carrito.limpiar(); },
    init
  };

})();

$(document).ready(function() {
  App.init();
});
