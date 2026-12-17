// Variables
let intentos = 6;
let palabra = '';
let juegoListo = false;
let juegoTerminado = false;
let comprobando = false;
let aceptadas = null;
let secretas = [];
const button = document.getElementById("guess-button");
const input = document.getElementById("guess-input");
const grid = document.getElementById("grid");
const guesses = document.getElementById("guesses");
const intentosRestantes = document.getElementById("intentos-restantes");
const teclado = document.getElementById("teclado");
const cartel = document.getElementById("cartel");
const cartelTitulo = document.getElementById("cartel-titulo");
const cartelDetalle = document.getElementById("cartel-detalle");
const cartelBoton = document.getElementById("cartel-boton");
const botonAyuda = document.getElementById("boton-ayuda");
const ayudaCartel = document.getElementById("ayuda");
const ayudaCaja = ayudaCartel.querySelector(".ayuda-caja");
const ayudaCuerpo = ayudaCartel.querySelector(".ayuda-cuerpo");
const ayudaCerrar = document.getElementById("ayuda-cerrar");
const MOVIMIENTO_SUAVE = window.matchMedia("(prefers-reduced-motion: reduce)");
let ayudaAbierta = false;
let ayudaCerrando = false;
const COLORES = {
    verde: '#79b851',
    amarillo: '#f3c237',
    gris: '#a4aec4'
};
const RANGO_COLOR = { gris: 1, amarillo: 2, verde: 3 };
const FILAS_TECLADO = ['QWERTYUIOP', 'ASDFGHJKLÑ', 'ZXCVBNM'];
const MENSAJE_LISTAS = 'No se pudieron cargar las palabras.';

// Las tildes pasan a la vocal base. La Ñ es letra propia y no se pliega a N.
// limón queda LIMON, niñez queda NIÑEZ.
function plegar(valor) {
    return String(valor || '')
        .replace(/ñ/gi, '\u0000')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/\u0000/g, 'Ñ')
        .toUpperCase()
        .replace(/[^A-ZÑ]/g, '');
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
    const bloqueado = !listo || juegoTerminado || comprobando;
    input.disabled = bloqueado;
    button.disabled = bloqueado;
    teclado.querySelectorAll('button').forEach(function(tecla) {
        tecla.disabled = bloqueado;
    });
}

// Mientras la palabra carga o la partida terminó, el foco no se mueve.
function enfocarIntento() {
    if (!juegoListo || juegoTerminado || comprobando || input.disabled) return;
    input.focus();
}

function leerLista(texto) {
    return String(texto || '')
        .split(/\r?\n/)
        .map(function(linea) { return linea.trim(); })
        .filter(function(linea) { return /^[A-ZÑ]{5}$/.test(linea); });
}

async function cargarListas() {
    if (aceptadas && secretas.length) return;
    const respuestas = await Promise.all([
        fetch('palabras.txt'),
        fetch('secretas.txt')
    ]);
    if (!respuestas[0].ok || !respuestas[1].ok) {
        throw new Error('listas');
    }
    const textos = await Promise.all([
        respuestas[0].text(),
        respuestas[1].text()
    ]);
    const palabras = leerLista(textos[0]);
    const posibles = leerLista(textos[1]);
    const conjunto = new Set(palabras);
    const jugables = posibles.filter(function(candidata) { return conjunto.has(candidata); });
    if (!conjunto.size || !jugables.length) {
        throw new Error('listas vacías');
    }
    aceptadas = conjunto;
    secretas = jugables;
}

async function obtenerPalabra() {
    juegoListo = false;
    palabra = '';
    button.textContent = '↵';
    habilitarJuego(false);
    actualizarIntentos();
    limpiarError();

    try {
        await cargarListas();
        const indice = Math.floor(Math.random() * secretas.length);
        palabra = secretas[indice];
        juegoListo = true;
        habilitarJuego(true);
        actualizarIntentos();
        input.focus();
    } catch (error) {
        juegoListo = false;
        intentosRestantes.textContent = '';
        errorCaracteres(MENSAJE_LISTAS);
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
    if (!juegoListo) {
        obtenerPalabra();
        return;
    }
    intentar();
});

cartelBoton.addEventListener("click", function() {
    empezarDeNuevo();
});

botonAyuda.addEventListener("click", function() {
    abrirAyuda();
});

ayudaCerrar.addEventListener("click", function() {
    cerrarAyuda();
});

ayudaCartel.addEventListener("click", function(event) {
    if (event.target === ayudaCartel) cerrarAyuda();
});

document.addEventListener("keydown", function(event) {
    if (!ayudaAbierta) return;
    if (event.key === "Escape") {
        event.preventDefault();
        cerrarAyuda();
        return;
    }
    if (event.key === "Tab") atraparFocoAyuda(event);
});

input.addEventListener("keydown", function(event) {
    if (event.key === 'Enter') {
        event.preventDefault();
        intentar();
    }
});

function mostrarCartel(gano) {
    cartelTitulo.textContent = gano ? '¡GANASTE!' : '¡PERDISTE!';
    if (gano) {
        cartelDetalle.textContent = '';
        cartelDetalle.hidden = true;
    } else {
        cartelDetalle.hidden = false;
        cartelDetalle.textContent = 'La palabra era ' + palabra;
    }
    cartel.hidden = false;
    cartelBoton.focus();
}

function ocultarCartel() {
    cartel.hidden = true;
    cartelTitulo.textContent = '';
    cartelDetalle.textContent = '';
    cartelDetalle.hidden = true;
}

function limpiarTeclado() {
    teclado.querySelectorAll('.tecla').forEach(function(tecla) {
        tecla.classList.remove('verde', 'amarillo', 'gris');
        tecla.style.backgroundColor = '';
        delete tecla.dataset.estado;
    });
}

function empezarDeNuevo() {
    if (!juegoTerminado) return;
    ocultarCartel();
    juegoTerminado = false;
    intentos = 6;
    input.value = '';
    limpiarError();
    grid.innerHTML = '';
    limpiarTeclado();
    obtenerPalabra();
}

function terminar(gano) {
    juegoTerminado = true;
    input.value = '';
    intentosRestantes.textContent = '';
    habilitarJuego(false);
    mostrarCartel(gano);
}

function errorCaracteres(mensaje) {
    guesses.textContent = mensaje;
}
function limpiarError() {
    guesses.textContent = "";
}

function validarIntento(intento) {
    return /^[A-ZÑ]{5}$/.test(intento);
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

function focosAyuda() {
    return [ayudaCerrar];
}

function atraparFocoAyuda(event) {
    if (!ayudaCaja.contains(document.activeElement)) {
        event.preventDefault();
        ayudaCerrar.focus();
        return;
    }
    const focos = focosAyuda();
    const primero = focos[0];
    const ultimo = focos[focos.length - 1];
    if (document.activeElement === ayudaCaja) {
        event.preventDefault();
        ayudaCerrar.focus();
        return;
    }
    if (event.shiftKey && document.activeElement === primero) {
        event.preventDefault();
        ultimo.focus();
    } else if (!event.shiftKey && document.activeElement === ultimo) {
        event.preventDefault();
        primero.focus();
    }
}

function abrirAyuda() {
    if (ayudaAbierta || ayudaCerrando) return;
    ayudaAbierta = true;
    ayudaCartel.hidden = false;
    ayudaCartel.setAttribute("aria-hidden", "false");
    botonAyuda.setAttribute("aria-expanded", "true");
    ayudaCuerpo.scrollTop = 0;
    document.body.classList.add("ayuda-abierta");
    requestAnimationFrame(function() {
        requestAnimationFrame(function() {
            if (!ayudaAbierta) return;
            ayudaCartel.classList.add("abierto");
            ayudaCaja.focus({ preventScroll: true });
        });
    });
}

function terminarCierreAyuda() {
    ayudaCartel.classList.remove("abierto");
    ayudaCartel.hidden = true;
    ayudaCartel.setAttribute("aria-hidden", "true");
    botonAyuda.setAttribute("aria-expanded", "false");
    document.body.classList.remove("ayuda-abierta");
    ayudaCerrando = false;
    ayudaAbierta = false;
    if (!cartel.hidden) {
        cartelBoton.focus();
        return;
    }
    botonAyuda.focus();
}

function cerrarAyuda() {
    if (!ayudaAbierta || ayudaCerrando) return;
    ayudaCerrando = true;
    ayudaCartel.classList.remove("abierto");
    if (MOVIMIENTO_SUAVE.matches) {
        terminarCierreAyuda();
        return;
    }
    let listo = false;
    function acabar(event) {
        if (event && event.target !== ayudaCartel) return;
        if (listo) return;
        listo = true;
        ayudaCartel.removeEventListener("transitionend", acabar);
        terminarCierreAyuda();
    }
    ayudaCartel.addEventListener("transitionend", acabar);
    window.setTimeout(acabar, 320);
}

function intentar() {
    if (comprobando || juegoTerminado || ayudaAbierta) return;

    if (!juegoListo || palabra.length !== 5) {
        errorCaracteres("La palabra todavía no está lista");
        return;
    }

    limpiarError();
    const INTENTO = normalizarEntrada(input.value);
    input.value = INTENTO;

    if (INTENTO.length !== 5) {
        errorCaracteres("El intento debe tener 5 letras");
        enfocarIntento();
        return;
    }

    if (!validarIntento(INTENTO)) {
        errorCaracteres("El intento solo puede tener letras");
        enfocarIntento();
        return;
    }

    if (!aceptadas || !aceptadas.has(INTENTO)) {
        errorCaracteres("Esa palabra no está en el diccionario");
        input.value = '';
        enfocarIntento();
        return;
    }

    const resultado = evaluarIntento(INTENTO, palabra);
    pintarFila(INTENTO, resultado);
    actualizarTeclado(INTENTO, resultado);
    input.value = '';

    if (INTENTO === palabra) {
        terminar(true);
        return;
    }

    intentos--;
    actualizarIntentos();

    if (intentos === 0) {
        terminar(false);
        return;
    }

    enfocarIntento();
}

function agregarLetra(letra) {
    if (!juegoListo || juegoTerminado || comprobando || ayudaAbierta) return;
    input.value = normalizarEntrada(input.value + letra);
    input.focus();
}

function borrarLetra() {
    if (!juegoListo || juegoTerminado || comprobando || ayudaAbierta) return;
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

ayudaCartel.setAttribute("aria-hidden", "true");
crearTeclado();
obtenerPalabra();
