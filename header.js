// Cabecera institucional común a las tres páginas.
// No modifica ni sustituye los cálculos ni las series fiscales.
document.addEventListener('DOMContentLoaded', () => {
  // Busca la cabecera original de Quarto.
  const contenedor = document.querySelector('#quarto-header');
  if (!contenedor || document.querySelector('.bcb-encabezado')) return;

  // Construye una franja institucional independiente de la navegación.
  const cabecera = document.createElement('div');
  cabecera.className = 'bcb-encabezado';
  cabecera.innerHTML = `
    <div class="bcb-identidad">
      <div class="bcb-sello" aria-hidden="true">BCB</div>
      <div class="bcb-banco">BANCO<br>CENTRAL<br>DE BOLIVIA</div>
    </div>
    <div class="bcb-titulos">
      <div class="bcb-titulo">MONITOREO FISCAL</div>
      <!--<div class="bcb-subtitulo">Cuenta Única del Tesoro (CUT)</div>-->
    </div>
    <div class="bcb-unidad">
      Asesoria de Política Económica
    </div>
    <!--<div class="bcb-actualizacion">
      <span>Actualizado al</span>
      <strong id="bcb-fecha-corte">—</strong>
    </div>-->`;
  // Inserta la cabecera ANTES de la barra de navegación.
  contenedor.prepend(cabecera);

  // Lee la fecha de corte real de la tarjeta, nunca inventa fechas.
  const fechaTarjeta = document.querySelector('.cut-card-fecha');
  const fecha = fechaTarjeta?.textContent.match(/\b(\d{2}\/\d{2}\/\d{4})\b/);
  const destino = document.getElementById('bcb-fecha-corte');
  if (fecha && destino) destino.textContent = fecha[1];
});

// Submenús de Balance Fiscal SPNF. El orden de opciones es el orden visual.
function configurarSubmenusBCB() {
  const grupos = [
    {
      principal: "ingresos.html",
      opciones: ["ingresos-tributarios.html", "ingresos-hidrocarburos.html"]
    },
    {
      // Para añadir más opciones a Gastos, agregar su HTML a esta lista
      // y su correspondiente QMD en el menú de _quarto.yml.
      principal: "gastos.html",
      opciones: ["salario.html"]
    }
  ];

  const cabecera = document.querySelector("#quarto-header");
  if (!cabecera) return;
  // Normaliza enlaces .html/.qmd, parámetros y posibles rutas con barra final.
  const archivo = enlace => {
    try {
      return new URL(enlace.href, document.baseURI).pathname
        .replace(/\/+$/, "").split("/").pop().toLowerCase()
        .replace(/\.qmd$/, ".html");
    } catch { return ""; }
  };
  const etiquetas = {
    "balance-fiscal.html": "Balance Fiscal",
    "ingresos.html": "Ingresos",
    "ingresos-tributarios.html": "Ingresos tributarios",
    "ingresos-hidrocarburos.html": "Ingresos por hidrocarburos",
    "gastos.html": "Gastos",
    "salario.html": "Sueldos"
  };
  const normalizar = texto => texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .trim().replace(/\s+/g, " ").toLowerCase();
  const coincide = (enlace, nombre) => archivo(enlace) === nombre ||
    normalizar(enlace.textContent) === normalizar(etiquetas[nombre] || nombre);
  const balance = [...cabecera.querySelectorAll(".dropdown-menu a[href]")]
    .find(enlace => coincide(enlace, "balance-fiscal.html"));
  const menu = balance?.closest(".dropdown-menu");
  if (!menu) return;

  // Paleta común de la barra institucional y una sola columna por submenú.
  const estilos = document.createElement("style");
  estilos.textContent = `
    #quarto-header .navbar :is(.dropdown-menu, .bcb-submenu-panel) {
      min-width: 210px; padding: 6px; background: #fffdf9;
      border: 1px solid #e4d8c8; border-radius: 8px;
      box-shadow: 0 6px 18px rgba(57,37,22,.14);
    }
    #quarto-header .navbar .dropdown-item {
      padding: 8px 11px; border-radius: 5px; color: #3e2c1e;
      line-height: 1.35; white-space: normal;
    }
    #quarto-header .navbar .dropdown-item:is(:hover,:focus-visible,.active),
    #quarto-header .bcb-submenu-fila:has(button[aria-expanded="true"]) {
      background: #f2e8d8; color: #3e2c1e;
    }
    #quarto-header .bcb-submenu-fila {
      position: relative; display: flex; align-items: center; border-radius: 5px;
    }
    #quarto-header .bcb-submenu-fila > a { flex: 1; width: auto; }
    #quarto-header .bcb-submenu-flecha {
      flex: 0 0 34px; min-height: 34px; padding: 0; border: 0;
      background: transparent; color: #91682b; font-size: 23px; cursor: pointer;
    }
    #quarto-header .bcb-submenu-panel {
      position: absolute; top: 0; left: 100%; z-index: 1001; width: max-content;
      margin: 0; list-style: none; border-left: 3px solid #91682b;
    }
    #quarto-header .bcb-submenu-panel > li,
    #quarto-header .bcb-submenu-panel > li > a {
      display: block; width: 100%;
    }
    #quarto-header .bcb-submenu-panel[hidden] { display: none !important; }
    @media (max-width: 991.98px) {
      #quarto-header .bcb-submenu-fila { flex-wrap: wrap; }
      #quarto-header .bcb-submenu-panel {
        position: static; flex: 0 0 100%; min-width: 0;
        border: 0; box-shadow: none; padding-left: 14px;
      }
    }
  `;
  document.head.append(estilos);

  const enlaces = [...menu.querySelectorAll("a[href]")];
  // Buscar primero la URL; ante diferencias de navegación, usar el texto visible.
  const buscar = nombre => enlaces.find(enlace => archivo(enlace) === nombre)
    || enlaces.find(enlace => coincide(enlace, nombre));
  const cursor = window.matchMedia("(hover: hover) and (pointer: fine)");
  const cierres = [];

  for (const [indice, grupo] of grupos.entries()) {
    const principal = buscar(grupo.principal);
    const opciones = grupo.opciones.map(buscar).filter(Boolean);
    if (!principal || !opciones.length || principal.closest(".bcb-submenu-fila")) continue;

    const fila = document.createElement("div");
    fila.className = "bcb-submenu-fila";
    const panel = document.createElement("ul");
    panel.className = "bcb-submenu-panel";
    panel.id = `bcb-submenu-${indice}`;

    const flecha = document.createElement("button");
    flecha.type = "button";
    flecha.className = "bcb-submenu-flecha";
    flecha.textContent = "›";
    flecha.setAttribute("aria-label", "Opciones de " + principal.textContent.trim());
    flecha.setAttribute("aria-controls", panel.id);

    principal.replaceWith(fila);
    fila.append(principal, flecha, panel);
    // Reúne las opciones de cada grupo en un solo panel, una por fila.
    for (const enlace of opciones) {
      const anterior = enlace.closest("li");
      const item = document.createElement("li");
      item.append(enlace);
      panel.append(item);
      if (anterior && !anterior.children.length && !anterior.textContent.trim()) anterior.remove();
    }

    function mostrar(abierto) {
      panel.hidden = !abierto;
      flecha.setAttribute("aria-expanded", String(abierto));
    }
    function abrir() {
      cierres.forEach(cerrar => cerrar());
      mostrar(true);
    }
    mostrar(false);
    cierres.push(() => mostrar(false));
    flecha.addEventListener("click", evento => {
      evento.stopPropagation();
      if (panel.hidden) abrir();
      else mostrar(false);
    });
    fila.addEventListener("pointerenter", evento => {
      if (cursor.matches && evento.pointerType !== "touch") abrir();
    });
    fila.addEventListener("pointerleave", evento => {
      if (cursor.matches && evento.pointerType !== "touch" &&
          !fila.contains(document.activeElement)) mostrar(false);
    });
    fila.addEventListener("keydown", evento => {
      if (evento.key !== "Escape" || panel.hidden) return;
      evento.preventDefault();
      evento.stopPropagation();
      mostrar(false);
      flecha.focus();
    });
  }
  menu.closest(".dropdown")?.addEventListener("hidden.bs.dropdown", () => {
    cierres.forEach(cerrar => cerrar());
  });
}
// Ejecutar también si el documento ya cargó antes de este script.
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", configurarSubmenusBCB, { once:true });
} else {
  configurarSubmenusBCB();
}
