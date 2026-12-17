// Variables
let intentos = 6;
let palabra = '';
let juegoListo = false;
let juegoTerminado = false;
const button = document.getElementById("guess-button");
const input = document.getElementById("guess-input");
const grid = document.getElementById("grid");
const guesses = document.getElementById("guesses");
const intentosRestantes = document.getElementById("intentos-restantes");
const teclado = document.getElementById("teclado");
const diccionario = ['MANOS', 'TIGRE', 'SILLA', 'FUEGO', 'COCHE', 'PERRO', 'GATOS', 'MESAS', 'PATIO', 'LUNES', 'JUEGO', 'BEBES', 'RADIO', 'SOLAR', 'PULPO', 'CIELO', 'HOYOS', 'ROJOS', 'RELOJ'];
const COLORES = {
    verde: '#79b851',
    amarillo: '#f3c237',
    gris: '#a4aec4'
};
const RANGO_COLOR = { gris: 1, amarillo: 2, verde: 3 };
const FILAS_TECLADO = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];

function palabrasValidas(lista) {
    if (!Array.isArray(lista)) return [];
    const vistas = new Set();
    const limpias = [];
    for (const item of lista) {
        const palabraLimpia = String(item || '').toUpperCase();
        if (/^[A-Z]{5}$/.test(palabraLimpia) && !vistas.has(palabraLimpia)) {
            vistas.add(palabraLimpia);
            limpias.push(palabraLimpia);
        }
    }
    return limpias;
}

const listaPrincipal = palabrasValidas(typeof PALABRAS === 'undefined' ? [] : PALABRAS);
const listaRespaldo = palabrasValidas(diccionario);
const palabrasAceptadas = new Set(listaPrincipal.length ? listaPrincipal.concat(listaRespaldo) : listaRespaldo);

function elegirPalabra() {
    const fuente = listaPrincipal.length ? listaPrincipal : listaRespaldo;
    return fuente[Math.floor(Math.random() * fuente.length)];
}

function actualizarIntentos() {
    if (!juegoListo) {
        intentosRestantes.textContent = 'Preparando la palabra...';
        return;
    }
    if (juegoTerminado) return;
    const texto = intentos === 1 ? 'Te queda 1 intento' : 'Te quedan ' + intentos + ' intentos';
    intentosRestantes.textContent = texto;
}

function habilitarJuego(listo) {
    input.disabled = !listo || juegoTerminado;
    button.disabled = !listo;
    teclado.querySelectorAll('button').forEach(function(tecla) {
        tecla.disabled = !listo || juegoTerminado;
    });
}

// La lista propia es la fuente. La lista corta solo entra si la principal no carga.
function obtenerPalabra() {
    palabra = elegirPalabra();
    juegoListo = palabra.length === 5;
    habilitarJuego(juegoListo);
    actualizarIntentos();
    if (juegoListo) input.focus();
}

function normalizarEntrada(valor) {
    return String(valor || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 5);
}

input.addEventListener('input', function() {
    const limpio = normalizarEntrada(input.value);
    if (input.value !== limpio) input.value = limpio;
});

button.addEventListener("click", function() {
    if (juegoTerminado) {
        location.reload();
        return;
    }
    intentar();
});

input.addEventListener("keydown", function(event) {
    if (event.key === 'Enter') {
        event.preventDefault();
        intentar();
    }
});

function terminar(mensaje) {
    juegoTerminado = true;
    input.disabled = true;
    guesses.innerHTML = mensaje;
    button.disabled = false;
    button.textContent = "Nuevo Juego c:";
    intentosRestantes.textContent = '';
    habilitarJuego(false);
    button.disabled = false;
}

function errorCaracteres(mensaje) {
    guesses.textContent = mensaje;
}
function limpiarError() {
    guesses.textContent = "";
}

function validarIntento(intento) {
    return /^[A-Z]{5}$/.test(intento);
}

// Verde primero; el amarillo solo usa las letras que todavía no se contaron.
function evaluarIntento(intento, secreta) {
    const resultado = ['gris', 'gris', 'gris', 'gris', 'gris'];
    const restantes = {};

    for (let i = 0; i < 5; i++) {
        if (intento[i] === secreta[i]) {
            resultado[i] = 'verde';
        } else {
            restantes[secreta[i]] = (restantes[secreta[i]] || 0) + 1;
        }
    }

    for (let i = 0; i < 5; i++) {
        if (resultado[i] === 'verde') continue;
        const letra = intento[i];
        if (restantes[letra] > 0) {
            resultado[i] = 'amarillo';
            restantes[letra] -= 1;
        }
    }

    return resultado;
}

function pintarFila(intento, resultado) {
    const row = document.createElement('div');
    row.className = 'row';

    for (let i = 0; i < 5; i++) {
        const span = document.createElement('span');
        span.className = 'letter ' + resultado[i];
        span.textContent = intento[i];
        span.style.backgroundColor = COLORES[resultado[i]];
        row.appendChild(span);
    }

    grid.appendChild(row);
}

function actualizarTeclado(intento, resultado) {
    for (let i = 0; i < 5; i++) {
        const tecla = teclado.querySelector('[data-letra="' + intento[i] + '"]');
        if (!tecla) continue;
        const actual = tecla.dataset.estado || '';
        const nuevo = resultado[i];
        if (!actual || RANGO_COLOR[nuevo] > RANGO_COLOR[actual]) {
            tecla.dataset.estado = nuevo;
            tecla.classList.remove('verde', 'amarillo', 'gris');
            tecla.classList.add(nuevo);
            tecla.style.backgroundColor = COLORES[nuevo];
        }
    }
}

function intentar() {
    if (!juegoListo || juegoTerminado || palabra.length !== 5) {
        errorCaracteres("La palabra todavía no está lista");
        return;
    }

    limpiarError();
    const INTENTO = normalizarEntrada(input.value);
    input.value = INTENTO;

    if (INTENTO.length !== 5) {
        errorCaracteres("El intento debe tener 5 letras :)");
        return;
    }

    if (!validarIntento(INTENTO)) {
        errorCaracteres("El intento solo puede tener letras :)");
        input.value = '';
        return;
    }

    if (!palabrasAceptadas.has(INTENTO)) {
        errorCaracteres("Esa palabra no está en la lista :)");
        input.value = '';
        return;
    }

    const resultado = evaluarIntento(INTENTO, palabra);
    pintarFila(INTENTO, resultado);
    actualizarTeclado(INTENTO, resultado);
    input.value = '';

    if (INTENTO === palabra) {
        terminar("<p class='mensaje'>¡GANASTE! 😀</p>");
        return;
    }

    intentos--;
    actualizarIntentos();

    if (intentos === 0) {
        terminar("<p class='mensaje'>¡PERDISTE! 😖</p><p class='mensaje'>La palabra era " + palabra + "</p>");
    }
}

function agregarLetra(letra) {
    if (!juegoListo || juegoTerminado) return;
    input.value = normalizarEntrada(input.value + letra);
    input.focus();
}

function borrarLetra() {
    if (!juegoListo || juegoTerminado) return;
    input.value = input.value.slice(0, -1);
    input.focus();
}

function crearTeclado() {
    FILAS_TECLADO.forEach(function(fila, indice) {
        const row = document.createElement('div');
        row.className = 'fila-teclado';

        if (indice === 2) {
            const enter = document.createElement('button');
            enter.type = 'button';
            enter.className = 'tecla tecla-ancha';
            enter.textContent = 'OK';
            enter.disabled = true;
            enter.addEventListener('click', intentar);
            row.appendChild(enter);
        }

        fila.split('').forEach(function(letra) {
            const tecla = document.createElement('button');
            tecla.type = 'button';
            tecla.className = 'tecla';
            tecla.dataset.letra = letra;
            tecla.textContent = letra;
            tecla.disabled = true;
            tecla.addEventListener('click', function() { agregarLetra(letra); });
            row.appendChild(tecla);
        });

        if (indice === 2) {
            const borrar = document.createElement('button');
            borrar.type = 'button';
            borrar.className = 'tecla tecla-ancha';
            borrar.textContent = '←';
            borrar.setAttribute('aria-label', 'Borrar');
            borrar.disabled = true;
            borrar.addEventListener('click', borrarLetra);
            row.appendChild(borrar);
        }

        teclado.appendChild(row);
    });
}

crearTeclado();
obtenerPalabra();
