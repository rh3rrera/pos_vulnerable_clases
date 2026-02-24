// ============================================================
// Logger.js - Clase para el log del sistema
// ⚠️ VULNERABILIDAD: Log expuesto en producción con info sensible
// ============================================================

var Logger = (function() {

  function Logger(panelId) {
    this.panelId = panelId;
  }

  Logger.prototype.log = function(msg, tipo) {
    var color = tipo === "error" ? "red" : tipo === "warn" ? "yellow" : "#0f0";
    var timestamp = new Date().toLocaleTimeString();
    // ⚠️ Concatenación directa al DOM sin sanitizar
    $("#" + this.panelId).append(
      '<div style="color:' + color + '">[' + timestamp + '] ' + msg + '</div>'
    );
    var panel = document.getElementById(this.panelId);
    panel.scrollTop = panel.scrollHeight;
  };

  Logger.prototype.info  = function(msg) { this.log(msg, "info"); };
  Logger.prototype.warn  = function(msg) { this.log(msg, "warn"); };
  Logger.prototype.error = function(msg) { this.log(msg, "error"); };

  return Logger;
})();
