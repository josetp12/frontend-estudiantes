
const API_URL = 'http://localhost:8080/api/estudiantes';

const tabla = document.getElementById('tablaEstudiantes');
const form = document.getElementById('formEstudiante');
const mensaje = document.getElementById('mensaje');

const btnRegistrar = document.getElementById('btnRegistrar');
const btnActualizar = document.getElementById('btnActualizar');
const btnCancelar = document.getElementById('btnCancelar');

// =====================================
// 1. LISTAR ESTUDIANTES
// =====================================

async function listarEstudiantes() {
    try {
        const respuesta = await fetch(API_URL);

        if (!respuesta.ok) {
            throw new Error(`Error HTTP ${respuesta.status}`);
        }

        const estudiantes = await respuesta.json();

        mostrarEstudiantes(estudiantes);

    } catch (error) {
        console.error(error);

        mostrarMensaje(
            'No se pudo cargar la lista de estudiantes.',
            'danger'
        );
    }
}

// =====================================
// 2. MOSTRAR ESTUDIANTES EN LA TABLA
// =====================================

function mostrarEstudiantes(estudiantes) {
    tabla.replaceChildren();

    if (estudiantes.length === 0) {
        const fila = tabla.insertRow();
        const celda = fila.insertCell();

        celda.colSpan = 6;
        celda.className = 'text-center text-muted';
        celda.textContent = 'No hay estudiantes registrados.';

        return;
    }

    estudiantes.forEach(estudiante => {
        const fila = tabla.insertRow();

        // Orden correcto según tu index.html
        const datos = [
            estudiante.apellidos,
            estudiante.carrera,
            estudiante.correo,
            estudiante.dni,
            estudiante.nombres
        ];

        datos.forEach(valor => {
            const celda = fila.insertCell();
            celda.textContent = valor ?? '';
        });

        // Columna de acciones
        const acciones = fila.insertCell();

        const btnEditar = document.createElement('button');
        btnEditar.className = 'btn btn-sm btn-warning me-2';
        btnEditar.textContent = 'Editar';

        btnEditar.addEventListener('click', () => {
            cargarParaEditar(estudiante);
        });

        const btnEliminar = document.createElement('button');
        btnEliminar.className = 'btn btn-sm btn-danger';
        btnEliminar.textContent = 'Eliminar';

        btnEliminar.addEventListener('click', () => {
            eliminarEstudiante(estudiante.id);
        });

        acciones.append(btnEditar, btnEliminar);
    });
}

// =====================================
// 3. MOSTRAR MENSAJES
// =====================================

function mostrarMensaje(texto, tipo) {
    const alerta = document.createElement('div');

    alerta.className = `alert alert-${tipo}`;
    alerta.textContent = texto;

    mensaje.replaceChildren(alerta);

    setTimeout(() => {
        alerta.remove();
    }, 4000);
}

// =====================================
// 4. OBTENER DATOS DEL FORMULARIO
// =====================================

function obtenerDatosFormulario() {
    return {
        nombres: document.getElementById('nombres').value.trim(),
        apellidos: document.getElementById('apellidos').value.trim(),
        carrera: document.getElementById('carrera').value.trim(),
        correo: document.getElementById('correo').value.trim(),
        dni: document.getElementById('dni').value.trim()
    };
}

// =====================================
// 5. VALIDAR DATOS
// =====================================

function validar(estudiante) {
    if (
        !estudiante.nombres ||
        !estudiante.apellidos ||
        !estudiante.carrera ||
        !estudiante.correo ||
        !estudiante.dni
    ) {
        return 'Todos los campos son obligatorios.';
    }

    if (!/^[0-9]{8}$/.test(estudiante.dni)) {
        return 'El DNI debe tener exactamente 8 dígitos.';
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(estudiante.correo)) {
        return 'Ingresa un correo electrónico válido.';
    }

    return null;
}

// =====================================
// 6. REGISTRAR ESTUDIANTE
// =====================================

async function registrarEstudiante(evento) {
    evento.preventDefault();

    const estudiante = obtenerDatosFormulario();
    const error = validar(estudiante);

    if (error) {
        mostrarMensaje(error, 'warning');
        return;
    }

    try {
        const respuesta = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(estudiante)
        });

        if (!respuesta.ok) {
            throw new Error(`Error HTTP ${respuesta.status}`);
        }

        mostrarMensaje(
            'Estudiante registrado correctamente.',
            'success'
        );

        form.reset();

        await listarEstudiantes();

    } catch (error) {
        console.error(error);

        mostrarMensaje(
            'No se pudo registrar el estudiante. Verifica los datos y la conexión.',
            'danger'
        );
    }
}

form.addEventListener('submit', registrarEstudiante);

// =====================================
// 7. CARGAR DATOS PARA EDITAR
// =====================================

function cargarParaEditar(estudiante) {
    document.getElementById('idEstudiante').value = estudiante.id;

    document.getElementById('nombres').value = estudiante.nombres ?? '';
    document.getElementById('apellidos').value = estudiante.apellidos ?? '';
    document.getElementById('carrera').value = estudiante.carrera ?? '';
    document.getElementById('correo').value = estudiante.correo ?? '';
    document.getElementById('dni').value = estudiante.dni ?? '';

    btnRegistrar.classList.add('d-none');
    btnActualizar.classList.remove('d-none');
    btnCancelar.classList.remove('d-none');

    document.getElementById('nombres').focus();
}

// =====================================
// 8. CANCELAR EDICIÓN
// =====================================

function cancelarEdicion() {
    form.reset();

    document.getElementById('idEstudiante').value = '';

    btnRegistrar.classList.remove('d-none');
    btnActualizar.classList.add('d-none');
    btnCancelar.classList.add('d-none');
}

btnCancelar.addEventListener('click', cancelarEdicion);

// =====================================
// 9. ACTUALIZAR ESTUDIANTE
// =====================================

async function actualizarEstudiante() {
    const id = document.getElementById('idEstudiante').value;

    if (!id) {
        mostrarMensaje(
            'Selecciona un estudiante para actualizar.',
            'warning'
        );
        return;
    }

    const estudiante = obtenerDatosFormulario();
    const error = validar(estudiante);

    if (error) {
        mostrarMensaje(error, 'warning');
        return;
    }

    try {
        const respuesta = await fetch(`${API_URL}/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(estudiante)
        });

        if (!respuesta.ok) {
            throw new Error(`Error HTTP ${respuesta.status}`);
        }

        mostrarMensaje(
            'Estudiante actualizado correctamente.',
            'success'
        );

        cancelarEdicion();

        await listarEstudiantes();

    } catch (error) {
        console.error(error);

        mostrarMensaje(
            'No se pudo actualizar al estudiante.',
            'danger'
        );
    }
}

btnActualizar.addEventListener('click', actualizarEstudiante);

// =====================================
// 10. ELIMINAR ESTUDIANTE
// =====================================

async function eliminarEstudiante(id) {
    const confirmar = confirm(
        '¿Deseas eliminar a este estudiante?'
    );

    if (!confirmar) {
        return;
    }

    try {
        const respuesta = await fetch(`${API_URL}/${id}`, {
            method: 'DELETE'
        });

        if (!respuesta.ok) {
            throw new Error(`Error HTTP ${respuesta.status}`);
        }

        mostrarMensaje(
            'Estudiante eliminado correctamente.',
            'success'
        );

        await listarEstudiantes();

    } catch (error) {
        console.error(error);

        mostrarMensaje(
            'No se pudo eliminar al estudiante.',
            'danger'
        );
    }
}

// =====================================
// 11. CARGAR LISTA AL INICIAR
// =====================================

listarEstudiantes();
