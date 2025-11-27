/* 
Script para cargar y renderizar el historial de movimientos
 en una tabla, utilizando JQuery para la manipulación del DOM.
 */

$(document).ready(function() {
  // Clave para el historial, (debe coincidir con deposit2.js y sendmoney4.js
  const KEY_MOVIMIENTOS = 'historialMovimientos'; 
  // Referencia al cuerpo de la tabla
  const $tableBody = $('#transactions-table tbody');

  
  // Carga el historial de movimientos de localStorage y renderiza la tabla.
   
  function loadAndRenderTransactions() {
    // 1. Cargar datos
    const historialString = localStorage.getItem(KEY_MOVIMIENTOS);
    // Usa una expresión concisa para parsear o usar un array vacío
    const historial = historialString ? JSON.parse(historialString) : [];

    // 2. Limpiar la tabla (JQuery: .empty())
    $tableBody.empty();

    
    // 3. Renderizar filas
    if (historial.length === 0) {
      // Si no hay movimientos, inserta un mensaje de "Aún no hay movimientos registrados"
      const emptyRowHtml = `
        <tr>
          <td colspan="2" class="text-center text-muted">Aún no hay movimientos registrados.</td>
        </tr>
      `;
      $tableBody.append(emptyRowHtml);  
        return;
    }

    // Iterar sobre el historial y crear las filas
    historial.forEach(movimiento => {
      const esDeposito = movimiento.cantidad >= 0;
      const signo = esDeposito ? '+' : '-';
      const colorClass = esDeposito ? 'text-success' : 'text-danger';
      const cantidadAbsoluta = Math.abs(movimiento.cantidad).toFixed(2);
      const fechaTooltip = `Fecha: ${new Date(movimiento.fecha).toLocaleString()}`;

      // Contenido de la celda de cantidad
      const cantidadHtml = `<span class="${colorClass}">${signo} $${cantidadAbsoluta}</span>`;
      
      //Crear la fila y añadir las celdas
      const $row = $('<tr></tr>');

      // Columna 1: Descripción (con tooltip de fecha)
      const $descripcionCell = $('<td></td>')
        .text(movimiento.descripcion)
        .attr('title', fechaTooltip); // JQuery: .attr() para establecer atributos

      // Columna 2: Cantidad (con formato de signo y color)
      const $cantidadCell = $('<td></td>')
        .html(cantidadHtml); // JQuery: .html() para insertar HTML

      // Añadir las celdas a la fila (JQuery: .append())
      $row.append($descripcionCell);
      $row.append($cantidadCell);
      
      // Añadir la fila al cuerpo de la tabla
      $tableBody.append($row);
      
    });
  }

  // Ejecutar al cargar la página
  loadAndRenderTransactions();
});