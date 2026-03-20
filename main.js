import { JUGADORES } from './data/jugadores.js';

// --- ESTADO ---
let posiblesParaIA = [...JUGADORES];
let posiblesParaUsuario = [...JUGADORES]; // El usuario tiene su propio registro de sospechosos
let miJugadorSecretoIA = JUGADORES[Math.floor(Math.random() * JUGADORES.length)];
let tuJugadorElegido = null;
let turnoUsuario = true;
let juegoTerminado = false;

// --- ELEMENTOS DEL DOM ---
const historial = document.getElementById('historial-preguntas');
const tablero = document.getElementById('tablero');
const areaUsuario = document.getElementById('tu-turno');
const areaRespuesta = document.getElementById('respuesta-ia');
const pantallaSeleccion = document.getElementById('pantalla-seleccion');
const opcionesSeleccion = document.getElementById('opciones-seleccion');
const selectAdivinar = document.getElementById('select-adivinar');
const turnoDisplay = document.getElementById('turno-display');

// --- 1. INICIO Y FASE DE SELECCIÓN ---
function init() {
    JUGADORES.forEach(j => {
        const div = document.createElement('div');
        div.className = 'card-seleccion';
        div.innerText = j.nombre;
        div.onclick = () => seleccionarMiJugador(j);
        opcionesSeleccion.appendChild(div);

        const opt = document.createElement('option');
        opt.value = j.id;
        opt.innerText = j.nombre;
        selectAdivinar.appendChild(opt);
    });

    renderizarTablero();
    turnoDisplay.innerText = "Esperando selección...";
}

function seleccionarMiJugador(jugador) {
    tuJugadorElegido = jugador;
    pantallaSeleccion.style.display = 'none';
    agregarMensaje("Sistema", `Elegiste a **${jugador.nombre}**. ¡Suerte adivinando el mío!`);
    turnoDisplay.innerText = "Tu turno: Haz una pregunta";
}

// --- 2. TURNO DEL USUARIO (ATACAS TÚ) ---

document.getElementById('btn-preguntar').onclick = () => {
    if (juegoTerminado) return;
    const select = document.getElementById('select-pregunta');
    if (!select.value) return;

    const [attr, valor] = select.value.split(':');
    const valorBooleano = valor === 'true' ? true : (valor === 'false' ? false : valor);

    agregarMensaje("Tú", select.options[select.selectedIndex].text);

    // La IA responde sobre SU jugador secreto
    const respuestaIA = miJugadorSecretoIA[attr] === valorBooleano ? "SÍ" : "NO";

    setTimeout(() => {
        agregarMensaje("IA", respuestaIA);

        // ACTUALIZAR SOSPECHOSOS DEL USUARIO (TACHAR CARTAS)
        if (respuestaIA === "SÍ") {
            posiblesParaUsuario = posiblesParaUsuario.filter(j => j[attr] === valorBooleano);
        } else {
            posiblesParaUsuario = posiblesParaUsuario.filter(j => j[attr] !== valorBooleano);
        }

        renderizarTablero();
        cambiarTurno(false);
    }, 800);
};

document.getElementById('btn-adivinar').onclick = () => {
    if (juegoTerminado) return;
    const jugadorId = parseInt(selectAdivinar.value);
    if (!jugadorId) return;

    const nombreAdivinado = selectAdivinar.options[selectAdivinar.selectedIndex].text;
    agregarMensaje("Tú", `¡Me la juego! ¿Tu jugador es **${nombreAdivinado}**?`);

    if (jugadorId === miJugadorSecretoIA.id) {
        setTimeout(() => {
            agregarMensaje("IA", `¡Increíble! Sí, era ${miJugadorSecretoIA.nombre}. Me ganaste... hoy.`);
            finalizarJuego("¡VICTORIA!", "#10b981");
        }, 1000);
    } else {
        setTimeout(() => {
            agregarMensaje("IA", `¡FALSO! No es ${nombreAdivinado}. Sigues tú, pero después de mi turno...`);
            cambiarTurno(false); // Pierdes turno por errar
        }, 1000);
    }
};

// --- 3. TURNO DE LA IA (CEREBRO OPTIMIZADO) ---

function obtenerMejorPregunta() {
    const atributos = ['ganoMundial', 'balonDeOro', 'posicion', 'liga', 'pais', 'continente', 'estaRetirado', 'zurdo', 'peloLargo'];
    const preguntasPosibles = [];

    atributos.forEach(attr => {
        const valoresUnicos = [...new Set(posiblesParaIA.map(j => j[attr]))];
        valoresUnicos.forEach(valor => {
            const siLlevan = posiblesParaIA.filter(j => j[attr] === valor).length;
            const noLlevan = posiblesParaIA.length - siLlevan;
            const distanciaAEquilibrio = Math.abs(0.5 - (siLlevan / posiblesParaIA.length));
            if (siLlevan > 0 && noLlevan > 0) {
                preguntasPosibles.push({ attr, valor, distanciaAEquilibrio });
            }
        });
    });

    preguntasPosibles.sort((a, b) => a.distanciaAEquilibrio - b.distanciaAEquilibrio);
    return preguntasPosibles[0];
}

function turnoIA() {
    if (juegoTerminado) return;

    // Si solo queda uno, la IA intenta adivinar formalmente
    if (posiblesParaIA.length === 1) {
        const candidato = posiblesParaIA[0];
        agregarMensaje("IA", `¿Tu jugador es **${candidato.nombre}**?`);
        document.getElementById('pregunta-de-ia').innerText = `¿Tu jugador es ${candidato.nombre}?`;
        window.preguntaIAActual = { tipo: 'adivinanza', jugador: candidato };
        areaUsuario.style.display = 'none';
        areaRespuesta.style.display = 'block';
        return;
    }

    const mejor = obtenerMejorPregunta();
    if (!mejor) {
        // Si no puede diferenciar, arriesga con uno de los que quedan
        const candidato = posiblesParaIA[Math.floor(Math.random() * posiblesParaIA.length)];
        agregarMensaje("IA", `Arriesgo... ¿Es **${candidato.nombre}**?`);
        document.getElementById('pregunta-de-ia').innerText = `¿Tu jugador es ${candidato.nombre}?`;
        window.preguntaIAActual = { tipo: 'adivinanza', jugador: candidato };
        areaUsuario.style.display = 'none';
        areaRespuesta.style.display = 'block';
        return;
    }

    window.preguntaIAActual = { tipo: 'pregunta', attr: mejor.attr, valor: mejor.valor };

    const nombresAtributos = {
        ganoMundial: "¿Ganó el Mundial?",
        balonDeOro: "¿Ganó el Balón de Oro?",
        posicion: "¿Es",
        liga: "¿Juega en la liga de",
        pais: "¿Es de",
        continente: "¿Es de",
        estaRetirado: "¿Está retirado?",
        zurdo: "¿Es zurdo?",
        peloLargo: "¿Tiene el pelo largo?"
    };

    let textoPregunta = `${nombresAtributos[mejor.attr]} ${mejor.valor}?`;
    if (['ganoMundial', 'balonDeOro', 'estaRetirado', 'zurdo', 'peloLargo'].includes(mejor.attr)) {
        textoPregunta = nombresAtributos[mejor.attr];
    }

    document.getElementById('pregunta-de-ia').innerText = textoPregunta;
    areaUsuario.style.display = 'none';
    areaRespuesta.style.display = 'block';
    turnoDisplay.innerText = "⚡ IA está analizando...";
}

// --- 4. RESPUESTAS DEL USUARIO ---

function procesarRespuestaIA(respuesta) {
    const data = window.preguntaIAActual;

    if (data.tipo === 'adivinanza') {
        if (respuesta === 'Sí') {
            agregarMensaje("Tú", "SÍ");
            agregarMensaje("IA", "¡TOMÁ! Sabía que era él. Victoria para las máquinas.");
            finalizarJuego("DERROTA", "#ef4444");
        } else {
            agregarMensaje("Tú", "NO");
            agregarMensaje("IA", "Rayos... mis cálculos fallaron. Sigues tú.");
            // Si falló, eliminamos ese jugador de los posibles
            posiblesParaIA = posiblesParaIA.filter(j => j.id !== data.jugador.id);
            cambiarTurno(true);
        }
    } else {
        const { attr, valor } = data;
        if (respuesta === 'Sí') {
            posiblesParaIA = posiblesParaIA.filter(j => j[attr] === valor);
        } else {
            posiblesParaIA = posiblesParaIA.filter(j => j[attr] !== valor);
        }
        agregarMensaje("Tú", respuesta);
        cambiarTurno(true);
    }
}

document.getElementById('btn-ia-si').onclick = () => procesarRespuestaIA('Sí');
document.getElementById('btn-ia-no').onclick = () => procesarRespuestaIA('No');

// --- UTILIDADES ---

function cambiarTurno(esUsuario) {
    if (juegoTerminado) return;
    if (!esUsuario) {
        areaUsuario.style.display = 'none';
        turnoDisplay.innerText = "IA pensando...";
        setTimeout(turnoIA, 1500);
    } else {
        areaRespuesta.style.display = 'none';
        areaUsuario.style.display = 'block';
        turnoDisplay.innerText = "Tu turno: Haz una pregunta";
    }
}

function renderizarTablero() {
    tablero.innerHTML = '';
    JUGADORES.forEach(j => {
        const descartado = !posiblesParaUsuario.find(p => p.id === j.id);
        const card = document.createElement('div');
        card.className = `card ${descartado ? 'descartado' : ''}`;
        card.innerText = j.nombre;
        tablero.appendChild(card);
    });
}

function agregarMensaje(autor, texto) {
    const p = document.createElement('p');
    p.innerHTML = `<strong>${autor}:</strong> ${texto}`;
    historial.appendChild(p);
    historial.scrollTop = historial.scrollHeight;
}

function finalizarJuego(resultado, color) {
    juegoTerminado = true;
    turnoDisplay.innerText = `FIN DEL DUELO: ${resultado}`;
    turnoDisplay.style.color = color;
    areaUsuario.style.display = 'none';
    areaRespuesta.style.display = 'none';

    // Evitar duplicados del botón reiniciar
    if (document.getElementById('btn-reiniciar')) return;

    const replayBtn = document.createElement('button');
    replayBtn.id = "btn-reiniciar";
    replayBtn.innerText = "REINICIAR PARTIDA";
    replayBtn.style.marginTop = "20px";
    replayBtn.onclick = () => location.reload();
    document.getElementById('controles').appendChild(replayBtn);
}

init();