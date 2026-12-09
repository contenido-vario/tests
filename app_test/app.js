const LEK_OPCIONES = ["A", "B", "C", "D"];

let todasLasPreguntas = [];
let preguntasActivas = [];
let indiceActual = 0;
let seleccionActual = null; // "A" | "B" | "C" | "D" | null

const elApp = document.getElementById("app");
const elFiltroTema = document.getElementById("filtroTema");
const elBtnBarajar = document.getElementById("btnBarajar");

function obtenerTextoOpcion(item, letra) {
  const mapa = {
    A: item.opcionA,
    B: item.opcionB,
    C: item.opcionC,
    D: item.opcionD,
  };
  return mapa[letra] ?? "";
}

function barajarArray(arr) {
  const copia = [...arr];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

function rellenarFiltroTemas(items) {
  const temas = [...new Set(items.map((p) => (p.tema || "").trim()).filter(Boolean))].sort();
  for (const tema of temas) {
    const opt = document.createElement("option");
    opt.value = tema;
    opt.textContent = tema;
    elFiltroTema.appendChild(opt);
  }
}

function aplicarFiltro(barajar = false) {
  const temaSeleccionado = elFiltroTema.value;
  let filtradas =
    temaSeleccionado === "__ALL__"
      ? [...todasLasPreguntas]
      : todasLasPreguntas.filter((p) => (p.tema || "").trim() === temaSeleccionado);

  if (barajar) {
    filtradas = barajarArray(filtradas);
  }

  preguntasActivas = filtradas;
  indiceActual = 0;
  seleccionActual = null;
  render();
}

function render() {
  if (!preguntasActivas.length) {
    elApp.innerHTML = `<div class="tarjeta">No hay preguntas para este filtro.</div>`;
    return;
  }

  const p = preguntasActivas[indiceActual];
  const respondida = seleccionActual !== null;
  const esAcierto = respondida && seleccionActual === p.correcta;

  const botonesHtml = LEK_OPCIONES.map((letra) => {
    const texto = obtenerTextoOpcion(p, letra);
    let clases = "opcion";
    if (respondida) {
      if (letra === p.correcta) clases += " correcta";
      else if (letra === seleccionActual) clases += " incorrecta";
    }
    return `
      <button type="button" class="${clases}" data-opcion="${letra}" ${respondida ? "disabled" : ""}>
        <strong>${letra}.</strong> ${escapeHtml(texto)}
      </button>
    `;
  }).join("");

  let feedbackHtml = "";
  if (respondida) {
    feedbackHtml = esAcierto
      ? `<div class="feedback" style="color:#15803d;">¡Correcto!</div>`
      : `<div class="feedback" style="color:#b91c1c;">Incorrecto. La respuesta correcta es la ${escapeHtml(p.correcta)}.</div>`;
  }

  elApp.innerHTML = `
    <div class="tarjeta">
      <div class="tema">${escapeHtml(p.tema || "Sin tema")} · Pregunta ${indiceActual + 1} de ${preguntasActivas.length}</div>
      <h4>${escapeHtml(p.pregunta)}</h4>
      <div class="opciones">${botonesHtml}</div>
      ${feedbackHtml}
      <div class="controles">
        <button type="button" id="btnAnterior" ${indiceActual === 0 ? "disabled" : ""}>← Anterior</button>
        <button type="button" id="btnSiguiente" ${indiceActual === preguntasActivas.length - 1 ? "disabled" : ""}>Siguiente →</button>
      </div>
    </div>
  `;

  elApp.querySelectorAll("button.opcion").forEach((btn) => {
    btn.addEventListener("click", () => {
      seleccionActual = btn.dataset.opcion;
      render();
    });
  });

  document.getElementById("btnAnterior")?.addEventListener("click", () => {
    if (indiceActual > 0) {
      indiceActual--;
      seleccionActual = null;
      render();
    }
  });

  document.getElementById("btnSiguiente")?.addEventListener("click", () => {
    if (indiceActual < preguntasActivas.length - 1) {
      indiceActual++;
      seleccionActual = null;
      render();
    }
  });
}

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

async function iniciar() {
  try {
    const res = await fetch("./preguntas.json");
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    todasLasPreguntas = Array.isArray(data) ? data : [];
    rellenarFiltroTemas(todasLasPreguntas);
    aplicarFiltro(false);
  } catch (err) {
    elApp.innerHTML = `<div class="tarjeta">Error cargando <code>preguntas.json</code>: ${escapeHtml(err.message)}</div>`;
  }
}

elFiltroTema.addEventListener("change", () => aplicarFiltro(false));
elBtnBarajar.addEventListener("click", () => aplicarFiltro(true));

iniciar();