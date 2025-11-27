/**
* Script de lógica para el formulario de inicio de sesión,
* adaptado para utilizar la sintaxis de JQuery.
*/

// Esperar a que el DOM esté completamente cargado (JQuery)
$(document).ready(function() {
  // Usar JQuery para seleccionar el formulario
  const $loginForm = $('#login-form');

  
  // 1. Verificar si el formulario existe (JQuery: .length)
  if ($loginForm === 0) {
    console.error('El formulario de login (#login-form) no fue encontrado.');
    return;
  }

  // 2. Agregar el event listener para la sumisión (JQuery: .on('submit', ...))
  $loginForm.on('submit', function(event) {
    // Prevenir el comportamiento predeterminado de envío del formulario
    event.preventDefault();

    // 3. Obtener los valores de los campos
    const username = $('#username').val();
    const password = $('#password').val();

    // 4. Verificar las credenciales
    if (username === 'admin@micorreo.cl' && password === '12345') {

      // Credenciales válidas, redirigir
      window.location.href = 'menu.html';
    } else {

      // Credenciales inválidas, mostrar mensaje de error
      appendAlert('¡Usuario o contraseña incorrectos!', 'danger');
    }

  });

});


// Función para mostrar la alerta usando JQuery
const appendAlert = (message, type) => {
  // Usar JQuery para obtener el contenedor de alertas
  const $alertPlaceholder = $('#liveAlertPlaceholder');
  if ($alertPlaceholder.length === 0) {
    console.error('El contenedor de alertas (#liveAlertPlaceholder) no fue encontrado.');
    return;
  }

  // Usar JQuery para crear el HTML de la alerta
  const wrapper = document.createElement('div');
  // Usamos las clases de Bootstrap para la alerta
  const wrapperHTML = `
    <div class="alert alert-${type} alert-dismissible fade show" role="alert">
      <div>${message}</div>
      <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
    </div>
  `;

  // Limpiar alertas anteriores antes de agregar una nueva
  $alertPlaceholder.empty().append(wrapperHTML);

};
