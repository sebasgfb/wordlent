// Variables
let intentos = 6;
let palabra = '';
let juegoListo = false;
let juegoTerminado = false;
let comprobando = false;
const button = document.getElementById("guess-button");
const input = document.getElementById("guess-input");
const grid = document.getElementById("grid");
const guesses = document.getElementById("guesses");
const intentosRestantes = document.getElementById("intentos-restantes");
const teclado = document.getElementById("teclado");
const API = 'https://rae-api.com/api';
const COLORES = {
    verde: '#79b851',
    amarillo: '#f3c237',
    gris: '#a4aec4'
};
const RANGO_COLOR = { gris: 1, amarillo: 2, verde: 3 };
const FILAS_TECLADO = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];
const MENSAJE_API = 'No se pudo consultar la API. El intento no se tomó como válido.';

// Tildes y eñe pasan a la letra base: limón es LIMON, niño es NINO.
function plegar(valor) {
    return String(valor || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toUpperCase()
        .replace(/[^A-Z]/g, '');
}

function normalizarEntrada(valor) {
    return plegar(valor).slice(0, 5);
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
    input.disabled = !listo || juegoTerminado || comprobando;
    button.disabled = !listo || comprobando;
    teclado.querySelectorAll('button').forEach(function(tecla) {
        tecla.disabled = !listo || juegoTerminado || comprobando;
    });
}

// Mientras la palabra carga o la partida terminó, el foco no se mueve.
function enfocarIntento() {
    if (!juegoListo || juegoTerminado || comprobando || input.disabled) return;
    input.focus();
}

async function pedirJson(url) {
    const respuesta = await fetch(url);
    if (!respuesta.ok) {
        throw new Error('API ' + respuesta.status);
    }
    return respuesta.json();
}

// La ñ es letra propia en el diccionario. El tablero usa N, así que también
// se consultan las grafías con ñ de esa misma palabra plegada.
function variantesDeConsulta(plegada) {
    const posiciones = [];
    for (let i = 0; i < plegada.length; i++) {
        if (plegada[i] === 'N') posiciones.push(i);
    }
    const variantes = [];
    const total = 1 << posiciones.length;
    for (let mascara = 0; mascara < total; mascara++) {
        const letras = plegada.split('');
        for (let bit = 0; bit < posiciones.length; bit++) {
            if (mascara & (1 << bit)) letras[posiciones[bit]] = 'Ñ';
        }
        variantes.push(letras.join('').toLowerCase());
    }
    return variantes;
}

async function palabraReal(plegada) {
    const consultas = variantesDeConsulta(plegada);
    const url = API + '/lemario/exists?' + consultas.map(function(palabraConsulta) {
        return 'w=' + encodeURIComponent(palabraConsulta);
    }).join('&');
    const cuerpo = await pedirJson(url);
    if (!cuerpo || cuerpo.ok !== true || !Array.isArray(cuerpo.data)) {
        throw new Error('respuesta inválida');
    }
    return cuerpo.data.some(function(item) { return item && item.exists === true; });
}

async function obtenerPalabra() {
    juegoListo = false;
    palabra = '';
    button.textContent = '↵';
    habilitarJuego(false);
    actualizarIntentos();
    limpiarError();

    try {
        for (let intento = 0; intento < 8; intento++) {
            const cuerpo = await pedirJson(API + '/lemario/random?length=5&difficulty=easy');
            const cruda = cuerpo && cuerpo.ok && cuerpo.data ? cuerpo.data.word : '';
            const plegada = plegar(cruda);
            if (/^[A-Z]{5}$/.test(plegada)) {
                palabra = plegada;
                juegoListo = true;
                habilitarJuego(true);
                actualizarIntentos();
                input.focus();
                return;
            }
        }
        throw new Error('sin palabra jugable');
    } catch (error) {
        juegoListo = false;
        intentosRestantes.textContent = '';
        errorCaracteres('No se pudo obtener la palabra. La API no responde.');
        button.textContent = 'Reintentar';
        button.disabled = false;
        input.disabled = true;
        teclado.querySelectorAll('button').forEach(function(tecla) {
            tecla.disabled = true;
        });
    }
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
    if (!juegoListo) {
        obtenerPalabra();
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

async function intentar() {
    if (comprobando || juegoTerminado) return;

    if (!juegoListo || palabra.length !== 5) {
        errorCaracteres("La palabra todavía no está lista");
        return;
    }

    limpiarError();
    const INTENTO = normalizarEntrada(input.value);
    input.value = INTENTO;

    if (INTENTO.length !== 5) {
        errorCaracteres("El intento debe tener 5 letras :)");
        enfocarIntento();
        return;
    }

    if (!validarIntento(INTENTO)) {
        errorCaracteres("El intento solo puede tener letras :)");
        enfocarIntento();
        return;
    }

    comprobando = true;
    habilitarJuego(true);

    let existe = false;
    try {
        existe = await palabraReal(INTENTO);
    } catch (error) {
        comprobando = false;
        habilitarJuego(true);
        errorCaracteres(MENSAJE_API);
        enfocarIntento();
        return;
    }

    comprobando = false;
    habilitarJuego(true);

    if (!existe) {
        errorCaracteres("Esa palabra no está en el diccionario :)");
        input.value = '';
        enfocarIntento();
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
        return;
    }

    enfocarIntento();
}

function agregarLetra(letra) {
    if (!juegoListo || juegoTerminado || comprobando) return;
    input.value = normalizarEntrada(input.value + letra);
    input.focus();
}

function borrarLetra() {
    if (!juegoListo || juegoTerminado || comprobando) return;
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
            enter.addEventListener('click', function() { intentar(); });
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
