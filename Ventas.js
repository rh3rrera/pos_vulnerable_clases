// ============================================================
// Ventas.js - Clase para registro y historial de ventas
// ⚠️ VULNERABILIDADES:
//   - Historial sin cifrar en localStorage
//   - Datos de venta expuestos en el DOM en texto plano
//   - ID de venta predecible (Math.random)
// ============================================================

var Ventas = (function() {

  function Ventas(logger) {
    this.logger = logger;
  }

  // ⚠️ VULNERABILIDAD: ID de venta predecible con Math.random (no criptográfico)
  Ventas.prototype._generarId = function() {
    return Math.floor(Math.random() * 9999);
  };

  Ventas.prototype.registrar = function(carrito, cajero) {
    if (carrito.items.length === 0) {
      alert("El carrito está vacío!");
      return;
    }

    var total = carrito.getTotal().toFixed(2);

    var venta = {
      id:     this._generarId(),
      cajero: cajero,
      items:  carrito.items,
      total:  total,
      fecha:  new Date().toString()
    };

    // ⚠️ VULNERABILIDAD: historial completo sin cifrar en localStorage
    var historial = JSON.parse(localStorage.getItem("historial") || "[]");
    historial.push(venta);
    localStorage.setItem("historial", JSON.stringify(historial));

    // ⚠️ VULNERABILIDAD: venta expuesta en texto plano en el DOM
    $("#historial-ventas").append("<div>" + JSON.stringify(venta) + "</div>");

    this.logger.info("Venta finalizada: #" + venta.id + " Total: $" + total + " por " + cajero);

    alert("✅ VENTA COMPLETADA!\n\nTicket #" + venta.id + "\nTotal: $" + total + "\nCajero: " + cajero);

    carrito.limpiar();
  };

  Ventas.prototype.getHistorial = function() {
    return JSON.parse(localStorage.getItem("historial") || "[]");
  };

  return Ventas;
})();
