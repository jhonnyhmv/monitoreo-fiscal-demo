// Cabecera institucional y menús del sitio Monitoreo Fiscal.
(() => {
  "use strict";

  // 1. CONFIGURACIÓN DE LOS SUBMENÚS
  // Cada opción debe existir también como enlace en _quarto.yml.
  // Usa aquí el nombre del HTML que Quarto genera desde cada QMD.
  const grupos = [
    {
      titulo: "Ingresos SPNF",
      principal: "ingresos.html",
      opciones: [
        "ingresos-tributarios.html"
      ]
    }

    // Para activar Gastos en el futuro, agrega una coma después del
    // bloque anterior y coloca este bloque con tus páginas reales:
    // {
    //   titulo: "Gastos",
    //   principal: "gastos.html",
    //   opciones: ["gastos-corrientes.html", "gastos-de-capital.html"]
    // }
  ];

  // 2. ESTILO COMÚN PARA TODOS LOS DESPLEGABLES DE LA BARRA
  const estilos = `
    #quarto-header .navbar {
      --bcb-menu-fondo: #fffdf9;
      --bcb-menu-borde: #e4d8c8;
      --bcb-menu-texto: #3e2c1e;
      --bcb-menu-resaltado: #f2e8d8;
      --bcb-menu-ocre: #91682b;
      --bcb-menu-sombra: 0 6px 18px rgba(57, 37, 22, .14);
    }

    #quarto-header .navbar .dropdown-menu,
    #quarto-header .navbar .bcb-submenu-panel {
      min-width: 210px;
      padding: 6px;
      background: var(--bcb-menu-fondo);
      border: 1px solid var(--bcb-menu-borde);
      border-radius: 8px;
      box-shadow: var(--bcb-menu-sombra);
    }

    #quarto-header .navbar .dropdown-menu .dropdown-item {
      padding: 8px 11px;
      border-radius: 5px;
      color: var(--bcb-menu-texto);
      font-size: 14px;
      line-height: 1.35;
      white-space: normal;
    }

    #quarto-header .navbar .dropdown-menu .dropdown-item:is(
      :hover, :focus-visible, .active, [aria-current="page"]
    ) {
      background: var(--bcb-menu-resaltado);
      color: var(--bcb-menu-texto);
    }

    /* Fila con enlace a la izquierda y flecha discreta a la derecha. */
    #quarto-header .navbar .bcb-submenu-fila {
      position: relative;
      display: flex;
      align-items: center;
      width: 100%;
      border-radius: 5px;
    }

    #quarto-header .navbar .bcb-submenu-fila > a {
      flex: 1;
      width: auto;
    }

    #quarto-header .navbar .bcb-submenu-fila:has(
      > .bcb-submenu-flecha[aria-expanded="true"]
    ) {
      background: var(--bcb-menu-resaltado);
    }

    #quarto-header .navbar .bcb-submenu-flecha {
      flex: 0 0 36px;
      min-height: 36px;
      padding: 0;
      border: 0;
      border-radius: 4px;
      background: transparent;
      color: var(--bcb-menu-ocre);
      font-size: 23px;
      line-height: 1;
      cursor: pointer;
    }

    #quarto-header .navbar .bcb-submenu-flecha:focus-visible {
      outline: 2px solid var(--bcb-menu-ocre);
      outline-offset: -3px;
    }

    /* Panel lateral, pegado a la fila para que el cursor pueda cruzar. */
    #quarto-header .navbar .bcb-submenu-panel {
      position: absolute;
      top: 0;
      left: 100%;
      z-index: 1001;
      border-left: 3px solid var(--bcb-menu-ocre);
    }

    #quarto-header .navbar .bcb-submenu-panel[hidden] {
      display: none;
    }

    /* En pantallas estrechas, el submenú abre debajo de la fila. */
    @media (max-width: 991.98px) {
      #quarto-header .navbar .bcb-submenu-fila {
        flex-wrap: wrap;
      }

      #quarto-header .navbar .bcb-submenu-panel {
        position: static;
        flex: 0 0 100%;
        min-width: 0;
        padding-left: 14px;
        border: 0;
        box-shadow: none;
      }
    }
  `;

  // 3. CABECERA INSTITUCIONAL DEL BCB
  function agregarCabecera(contenedor) {
    if (contenedor.querySelector(".bcb-encabezado")) return;

    const cabecera = document.createElement("div");
    cabecera.className = "bcb-encabezado";
    cabecera.innerHTML = `
      <div class="bcb-identidad">
        <div class="bcb-sello" aria-hidden="true">BCB</div>
        <div class="bcb-banco">BANCO<br>CENTRAL<br>DE BOLIVIA</div>
      </div>
      <div class="bcb-titulos">
        <div class="bcb-titulo">MONITOREO FISCAL</div>
      </div>
      <div class="bcb-unidad">Asesoría de Política Económica</div>
    `;

    contenedor.prepend(cabecera);

    // Actualiza la fecha solo si el elemento está presente en la cabecera.
    const destino = contenedor.querySelector("#bcb-fecha-corte");
    const tarjeta = document.querySelector(".cut-card-fecha");
    const fecha = tarjeta?.textContent.match(/\b\d{2}\/\d{2}\/\d{4}\b/);

    if (destino && fecha) destino.textContent = fecha[0];
  }

  // 4. CREA LOS SUBMENÚS A PARTIR DE LOS ENLACES DE QUARTO
  function agregarSubmenus(contenedor) {
    const ruta = enlace => new URL(enlace.href).pathname;

    // Ubica Balance Fiscal sin depender del nombre visible del desplegable.
    const balance = [...contenedor.querySelectorAll(".dropdown-menu a[href]")]
      .find(enlace => ruta(enlace).endsWith("/balance-fiscal.html"));

    const menu = balance?.closest(".dropdown-menu");
    if (!menu || menu.dataset.submenusBcb === "listos") return;

    const buscar = archivo => [...menu.querySelectorAll("a[href]")]
      .find(enlace => ruta(enlace).endsWith("/" + archivo));

    const admiteCursor = window.matchMedia("(hover: hover) and (pointer: fine)");
    const cierres = [];

    for (const [indice, grupo] of grupos.entries()) {
      const principal = buscar(grupo.principal);
      const opciones = grupo.opciones.map(buscar).filter(Boolean);

      // Solo agrega una flecha cuando existe al menos una opción en el YAML.
      if (!principal || !opciones.length) continue;

      const fila = document.createElement("div");
      fila.className = "bcb-submenu-fila";

      const panel = document.createElement("div");
      panel.className = "bcb-submenu-panel";
      panel.id = `bcb-submenu-panel-${indice}`;

      const flecha = document.createElement("button");
      flecha.type = "button";
      flecha.className = "bcb-submenu-flecha";
      flecha.textContent = "›";
      flecha.setAttribute("aria-label", `Opciones de ${grupo.titulo}`);
      flecha.setAttribute("aria-controls", panel.id);

      principal.replaceWith(fila);
      fila.append(principal, flecha, panel);

      // Mueve los enlaces existentes y conserva las rutas de GitHub Pages.
      for (const enlace of opciones) {
        const contenedorAnterior = enlace.closest("li");
        panel.append(enlace);

        if (contenedorAnterior &&
            !contenedorAnterior.children.length &&
            !contenedorAnterior.textContent.trim()) {
          contenedorAnterior.remove();
        }
      }

      // 5. APERTURA CON CURSOR, CLIC, TOQUE O TECLADO
      let temporizador;

      function mostrar(visible) {
        clearTimeout(temporizador);
        panel.hidden = !visible;
        flecha.setAttribute("aria-expanded", String(visible));
      }

      function cerrar() {
        mostrar(false);
      }

      function abrir() {
        cierres.forEach(otro => {
          if (otro !== cerrar) otro();
        });
        mostrar(true);
      }

      cierres.push(cerrar);
      cerrar();

      fila.addEventListener("pointerenter", evento => {
        if (admiteCursor.matches && evento.pointerType !== "touch") abrir();
      });

      fila.addEventListener("pointerleave", evento => {
        if (!admiteCursor.matches || evento.pointerType === "touch") return;

        clearTimeout(temporizador);
        temporizador = setTimeout(() => {
          if (!fila.contains(document.activeElement)) cerrar();
        }, 250);
      });

      flecha.addEventListener("click", evento => {
        evento.stopPropagation();
        if (panel.hidden) abrir();
        else cerrar();
      });

      fila.addEventListener("keydown", evento => {
        if (evento.key === "Escape" && !panel.hidden) {
          evento.preventDefault();
          evento.stopPropagation();
          cerrar();
          flecha.focus();
        }
      });
    }

    menu.dataset.submenusBcb = "listos";

    // Cuando se cierra el menú principal, cierra los submenús abiertos.
    menu.closest(".dropdown")?.addEventListener("hidden.bs.dropdown", () => {
      cierres.forEach(cerrar => cerrar());
    });
  }

  // 6. INICIA CUANDO QUARTO YA CREÓ LA BARRA DE NAVEGACIÓN
  function iniciar() {
    const contenedor = document.querySelector("#quarto-header");
    if (!contenedor) return;

    agregarCabecera(contenedor);

    if (!document.getElementById("bcb-estilos-menu")) {
      const hoja = document.createElement("style");
      hoja.id = "bcb-estilos-menu";
      hoja.textContent = estilos;
      document.head.append(hoja);
    }

    agregarSubmenus(contenedor);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", iniciar, { once: true });
  } else {
    iniciar();
  }
})();