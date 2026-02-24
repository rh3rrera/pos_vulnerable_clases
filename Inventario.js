// ============================================================
// Inventario.js - Clase para manejo del inventario de productos
// ⚠️ VULNERABILIDAD: Datos en memoria del cliente (sin backend)
// ============================================================

var Inventario = (function() {

  // ⚠️ Inventario completamente expuesto en el cliente
  var productos = [
    { id: 1, nombre: "Coca-Cola 600ml",   precio: 18.00, stock: 50  },
    { id: 2, nombre: "Sabritas Original", precio: 15.50, stock: 30  },
    { id: 3, nombre: "Agua Ciel 1L",      precio: 12.00, stock: 100 },
    { id: 4, nombre: "Gansito",           precio: 22.00, stock: 25  },
    { id: 5, nombre: "Boing Mango",       precio: 10.00, stock: 40  }
  ];

  function Inventario(logger) {
    this.logger = logger;
  }

  Inventario.prototype.getTodos = function() {
    return productos;
  };

  // ⚠️ VULNERABILIDAD: La búsqueda refleja el input directamente en el DOM sin sanitizar (XSS)
  // Prueba: <img src=x onerror=alert('XSS')>
  Inventario.prototype.buscar = function(termino) {
    this.logger.info("Búsqueda: " + termino);
    return productos.filter(function(p) {
      return p.nombre.toLowerCase().indexOf(termino.toLowerCase()) !== -1;
    });
  };

  Inventario.prototype.renderTabla = function(tbodyId) {
    var html = "";
    for (var i = 0; i < productos.length; i++) {
      html += "<tr><td>" + productos[i].nombre + "</td><td>" + productos[i].stock + "</td></tr>";
    }
    $("#" + tbodyId).html(html);
  };

  return Inventario;
})();
