// Intenta recuperar el saldo guardado en localStorage, si no existe, usa 0
let saldo = parseFloat(localStorage.getItem('saldoGuardado')) || 0; 

// Nueva constante para la clave del historial de movimientos
const KEY_MOVIMIENTOS = 'historialMovimientos'; 

// 1. Variables Globales y Estado Inicial
const elementoSaldo = document.getElementById('saldo');
// Selecciona el único formulario en la página
const formularioDeposito = document.querySelector('form');

// Función para actualizar la vista del saldo en el HTML
function actualizarDisplay() {
    // Muestra el saldo
    elementoSaldo.textContent = saldo.toFixed(2); 
}

// Función para registrar un nuevo movimiento en localStorage
function registrarMovimiento(tipo, monto, nombreContacto = null) {
    // Carga el historial existente o inicializa un array vacío
    const historialString = localStorage.getItem(KEY_MOVIMIENTOS);
    const historial = historialString ? JSON.parse(historialString) : [];

    // Crea el objeto de movimiento
    const movimiento = {
        descripcion: tipo === 'deposito' ? 'Depósito' : `Transferencia a ${nombreContacto}`,
        cantidad: tipo === 'deposito' ? monto : -monto, // Los depósitos suman (positivo), las transferencias restan (negativo)
        fecha: new Date().toISOString()
    };

    // Añade el nuevo movimiento al principio (para que se muestre primero en la tabla)
    historial.unshift(movimiento);

    // Guarda el historial actualizado
    localStorage.setItem(KEY_MOVIMIENTOS, JSON.stringify(historial));
}

// 2. Función Principal para el Depósito
function realizarDeposito(event) {
    // 2.1 Prevenir la recarga de la página (comportamiento por defecto del formulario)
    event.preventDefault(); 

    // Obtener el valor ingresado en el campo de depósito
    const inputDeposito = document.getElementById('deposit');
    // Convertir el valor a un número flotante (decimal)
    const monto = parseFloat(inputDeposito.value);

    // 2.2 Validaciones
    // Verificar si el monto es un número válido y positivo
    if (isNaN(monto) || monto <= 0) {
        alert("Por favor, ingrese un monto válido y positivo para el depósito.");
        inputDeposito.value = ''; // Limpia el campo
        return; // Detiene la ejecución de la función
    }

    // 2.3 Sumar al Saldo
    saldo = saldo + monto;

    // Guarda el nuevo saldo en localStorage
    localStorage.setItem('saldoGuardado', saldo);
    
    // 2.4 REGISTRAR EL MOVIMIENTO
    registrarMovimiento('deposito', monto);

    // 2.5 Actualizar la Interfaz
    actualizarDisplay();

    // 2.6 Limpiar el campo de entrada después de la operación
    inputDeposito.value = '';

    alert(`Depósito realizado: $${monto.toFixed(2)}. Nuevo saldo: $${saldo.toFixed(2)}`);
}

// 3. Vincular la Función al Evento de Envío del Formulario
// Utilicé el evento 'submit' del formulario
formularioDeposito.addEventListener('submit', realizarDeposito);

// 4. Muestra el Saldo inicial al cargar la página
actualizarDisplay();