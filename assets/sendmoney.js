document.addEventListener('DOMContentLoaded', () => {

    // --- CONSTANTES GLOBALES DE PERSISTENCIA ---
    const KEY_SALDO = 'saldoGuardado'; // CLAVE CORRECTA para sincronización con deposit.js y menu.html
    const KEY_MOVIMIENTOS = 'historialMovimientos'; // Nueva clave para el historial

    // 1. Elementos del DOM y variables clave
    const addContactBtn = document.getElementById('add-contact-btn');
    const tableBody = document.querySelector('#data-table tbody');
    const modalElement = document.getElementById('staticBackdrop');
    
    // Referencias para la funcionalidad de transferencia de dinero
    const balanceDisplay = document.getElementById('saldo');
    const transferModalElement = document.getElementById('transfer-modal');
    const transferContactInfo = document.getElementById('transfer-contact-info');
    const transferAmountInput = document.getElementById('transfer-amount');
    const sendMoneyBtn = document.getElementById('send-money-btn');
    
    // Botón que disparará el modal de transferencia
    const openTransferModalBtn = document.getElementById('open-transfer-modal-btn'); 
    
    let contacts = [];
    let currentSaldo = 0;
    let selectedContactIndex = null; 
    
    // --- FUNCIONES DE PERSISTENCIA ---

    
    // Función para registrar un nuevo movimiento en localStorage (DUPLICADA DE deposit.js)
    
    function registrarMovimiento(tipo, monto, nombreContacto = null) {
        const historialString = localStorage.getItem(KEY_MOVIMIENTOS);
        const historial = historialString ? JSON.parse(historialString) : [];

        const movimiento = {
            descripcion: tipo === 'deposito' ? 'Depósito' : `Transferencia a ${nombreContacto}`,
            cantidad: tipo === 'deposito' ? monto : -monto, // El monto enviado es negativo
            fecha: new Date().toISOString()
        };

        historial.unshift(movimiento);
        localStorage.setItem(KEY_MOVIMIENTOS, JSON.stringify(historial));
    }


    // Carga el saldo de Local Storage. Si no existe, usa 0.
    const loadSaldo = () => {
        // Uso de KEY_SALDO
        const storedSaldo = localStorage.getItem(KEY_SALDO);
        currentSaldo = storedSaldo ? parseFloat(storedSaldo) : 0;
        updateBalanceDisplay();
    };

    // Guarda el saldo actual en Local Storage usando la clave correcta.
    const saveSaldo = () => {
        // Uso de KEY_SALDO
        localStorage.setItem(KEY_SALDO, currentSaldo.toFixed(2));
        updateBalanceDisplay();
    };

    // Función para actualizar la vista del saldo en el HTML
    const updateBalanceDisplay = () => {
        if (balanceDisplay) {
            balanceDisplay.textContent = currentSaldo.toFixed(2);
        }
    };


    // --- FUNCIONES DE CONTACTOS  ---

    const saveContacts = (currentContacts) => {
        localStorage.setItem('contactList', JSON.stringify(currentContacts));
    };

    const addRowToTable = (contact, index) => {
        const newRow = tableBody.insertRow();
        newRow.setAttribute('data-contact-index', index); 
        
        let cellIndex = 0;
        
        newRow.insertCell(cellIndex++).textContent = index + 1; 
        newRow.insertCell(cellIndex++).textContent = contact.name;
        newRow.insertCell(cellIndex++).textContent = contact.acountnumber;
        newRow.insertCell(cellIndex++).textContent = contact.alias;
        newRow.insertCell(cellIndex++).textContent = contact.bankname;

        let actionCell = newRow.insertCell(cellIndex++);
        actionCell.innerHTML = `<input type="checkbox" class="contact-checkbox" data-index="${index}">`;
    };

    const loadContacts = () => {
        const storedContacts = localStorage.getItem('contactList');
        
        if (storedContacts) {
            contacts = JSON.parse(storedContacts);
            tableBody.innerHTML = '';
            
            contacts.forEach((contact, index) => {
                addRowToTable(contact, index);
            });
        }
    };
    
    // --- LÓGICA DE INICIALIZACIÓN ---
    loadSaldo();
    loadContacts();

    // --- LÓGICA DE CREACIÓN DE CONTACTO (omitiendo por brevedad) ---

    addContactBtn.addEventListener('click', () => {
        const name = document.getElementById('name').value.trim();
        const acountnumber = document.getElementById('acountnumber').value.trim();
        const alias = document.getElementById('alias').value.trim();
        const bankname = document.getElementById('bankname').value.trim();

        if (!name || !acountnumber || !alias || !bankname) {
            alert('Por favor, complete todos los campos.');
            return; 
        }

        const newContact = { name, acountnumber, alias, bankname };
        
        contacts.push(newContact);
        saveContacts(contacts);
        addRowToTable(newContact, contacts.length - 1); 
        
        document.getElementById('name').value = '';
        document.getElementById('acountnumber').value = '';
        document.getElementById('alias').value = '';
        document.getElementById('bankname').value = '';
        
        const bootstrapModal = bootstrap.Modal.getInstance(modalElement) || new bootstrap.Modal(modalElement);
        bootstrapModal.hide();
    });

    // --- LÓGICA DE SELECCIÓN DE CONTACTO (Checkbox) (omitiendo por brevedad) ---

    tableBody.addEventListener('change', (event) => {
        if (event.target.classList.contains('contact-checkbox')) {
            const currentCheckbox = event.target;
            
            document.querySelectorAll('.contact-checkbox').forEach(cb => {
                if (cb !== currentCheckbox) {
                    cb.checked = false;
                }
            });

            if (currentCheckbox.checked) {
                selectedContactIndex = parseInt(currentCheckbox.getAttribute('data-index'));
                openTransferModalBtn.disabled = false;
            } else {
                selectedContactIndex = null;
                openTransferModalBtn.disabled = true;
            }
        }
    });
    
    // --- LÓGICA DEL BOTÓN TRIGGER (Abre el Modal) (omitiendo por brevedad) ---
    
    openTransferModalBtn.addEventListener('click', () => {
        
        if (selectedContactIndex === null) {
            alert('Por favor, seleccione un contacto de la lista primero.');
            return;
        }

        const selectedContact = contacts[selectedContactIndex];
        
        transferContactInfo.innerHTML = `
            <p><strong>Destinatario:</strong> ${selectedContact.name}</p>
            <p><strong>CBU/Cuenta:</strong> ${selectedContact.acountnumber}</p>
            <p><strong>Banco:</strong> ${selectedContact.bankname}</p>
        `;
        
        transferAmountInput.value = '';
        sendMoneyBtn.setAttribute('data-target-index', selectedContactIndex);
        
        const transferModal = new bootstrap.Modal(transferModalElement);
        transferModal.show();
    });


    // --- LÓGICA DE ENVÍO DE DINERO ---

    sendMoneyBtn.addEventListener('click', () => {
        const amount = parseFloat(transferAmountInput.value);
        const targetIndex = parseInt(sendMoneyBtn.getAttribute('data-target-index'));
        const targetContact = contacts[targetIndex];

        // Validaciones
        if (isNaN(amount) || amount <= 0) {
            alert('Por favor, ingrese un monto válido y positivo.');
            return;
        }

        if (amount > currentSaldo) {
            alert(`Saldo insuficiente. Su saldo actual es $${currentSaldo.toFixed(2)}.`);
            return;
        }

        // Realizar la Resta y Actualizar Saldo
        currentSaldo -= amount;
        saveSaldo(); 
        
        // REGISTRAR EL MOVIMIENTO
        registrarMovimiento('transferencia', amount, targetContact.name);
        
        alert(`¡Transferencia de $${amount.toFixed(2)} enviada a ${targetContact.name} con éxito!`);

        // Limpiar y Cerrar Modal
        transferAmountInput.value = '';

        const transferModalInstance = bootstrap.Modal.getInstance(transferModalElement);
        if (transferModalInstance) {
            transferModalInstance.hide();
        }

        // Limpiar la selección después de la transferencia
        const checkedCheckbox = document.querySelector('.contact-checkbox:checked');
        if (checkedCheckbox) {
            checkedCheckbox.checked = false;
        }
        selectedContactIndex = null; 
        openTransferModalBtn.disabled = true;
    });
});