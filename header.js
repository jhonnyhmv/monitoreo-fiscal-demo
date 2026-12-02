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
  if (fecha) document.getElementById('bcb-fecha-corte').textContent = fecha[1];
});
