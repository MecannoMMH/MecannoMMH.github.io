// ===== Configuración de moneda =====
const RATE_MXN_PER_USD = 19.0;          
const mxnToUsd = (mxn) => +(mxn / RATE_MXN_PER_USD).toFixed(2);
const usdToMxn = (usd) => +(usd * RATE_MXN_PER_USD).toFixed(2);

// ===== Productos =====
const products = {
  defendern: [
    { id: 'defender1', name: 'Amaze — Limpiador multiusos', mxn: 3132, img: 'defender1.png', desc: 'Limpieza y protección de todas las superficies por hasta 15 días. Rinde 10,000 metros cuadrados' },
    { id: 'defender2', name: 'Ceramic — Protección profunda', mxn: 3248, img: 'defender2.png', desc: 'Protección y brillo por hasta 3 meses. Rinde 1,000 metros cuadrados' },
    { id: 'defender3', name: 'Rain Off — Removedor de sarro', mxn: 1044, img: 'defender3.png', desc: 'Removedor de sarro y residuos minerales de cristales, acero y granito.' }
  ],
  tci: [
    { id: 'tci1', name: 'Charola teflón 11×11×0.5 in', usd: 90, img: 'tci1.png', base: 'Base sólida', desc: 'Antiadherente profesional, superficie extendida.' },
    { id: 'tci2', name: 'Charola teflón 11×5.5×0.5 in', usd: 76, img: 'tci2.png', base: 'Base sólida', desc: 'Formato compacto y versátil para múltiples aplicaciones.' },
    { id: 'tci3', name: 'Charola teflón 11.5×13.5×1 in', usd: 75, img: 'tci3.png', base: 'Base de malla', desc: 'Mayor capacidad y robustez, ideal para cargas pesadas.' }
  ],
  ecorrabit: []
};

// ===== Utilidades DOM =====
const q = (sel) => document.querySelector(sel);
const qq = (sel) => document.querySelectorAll(sel);

// Año en footer
document.getElementById('year').textContent = new Date().getFullYear();

// ===== Render de tarjetas =====
function cardHTML(p, priceLabel, baseType = null) {
  return `
  <div class="col-sm-6 col-lg-4">
    <div class="card card-product">
      <img src="${p.img}" class="card-img-top" alt="${p.name}">
      <div class="card-body">
        <h5 class="card-title">${p.name}</h5>
        <p class="card-text">${p.desc}</p>
        ${baseType ? `<p class="product-base-type">📦 ${baseType}</p>` : ''}
        <div class="product-price mt-auto">${priceLabel}</div>
      </div>
    </div>
  </div>`;
}

function renderGrids() {
  // DefenderN: MXN directo
  const defGrid = q('#grid-defendern');
  defGrid.innerHTML = products.defendern.map(p => 
    cardHTML(p, `MXN $${p.mxn.toLocaleString()}`)
  ).join('');

  // TCI: convertir USD→MXN
  const tciGrid = q('#grid-tci');
  tciGrid.innerHTML = products.tci.map(p => 
    cardHTML(p, `MXN $${usdToMxn(p.usd).toLocaleString()} (USD ${p.usd})`, p.base)
  ).join('');

  // Ecorrabit: vacío por ahora
  const ecoGrid = q('#grid-ecorrabit');
  ecoGrid.innerHTML = '';
}

renderGrids();

// ===== TABS FUNCTIONALITY =====
// Inicializar tabs manualmente
const tabButtons = qq('.nav-link-logo');
const tabPanes = qq('.tab-pane');

tabButtons.forEach(button => {
  button.addEventListener('click', function(e) {
    e.preventDefault();
    
    // Obtener el target
    const targetId = this.getAttribute('data-bs-target');
    const targetPane = q(targetId);
    
    if (!targetPane) {
      console.error('No se encontró el pane:', targetId);
      return;
    }
    
    // Remover active de todos los botones y panes
    tabButtons.forEach(btn => {
      btn.classList.remove('active');
      btn.setAttribute('aria-selected', 'false');
    });
    
    tabPanes.forEach(pane => {
      pane.classList.remove('show', 'active');
    });
    
    // Añadir active al botón y pane clickeado
    this.classList.add('active');
    this.setAttribute('aria-selected', 'true');
    targetPane.classList.add('show', 'active');
    
    console.log('Tab cambiado a:', targetId);
  });
});

// ===== Formulario → Google Sheets (Apps Script) =====
const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbwy9ZffxcZ7jFoQvzn_QONSPH2CIqgS4uCwCtxBJeTXx-cR0MJMoOz-iRf_OdAvnayDng/exec'; 

q('#contactForm').addEventListener('submit', async e => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(e.target).entries());
  const msgEl = q('#formMsg');
  msgEl.textContent = 'Enviando…';
  msgEl.className = 'text-muted fw-500';
  
  try {
    await fetch(APPS_SCRIPT_URL, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ timestamp: new Date().toISOString(), ...data })
    });
    msgEl.innerHTML = '<span class="text-success fw-500">✓ ¡Gracias! Recibimos tu mensaje. Nos contactaremos pronto.</span>';
    e.target.reset();
    setTimeout(() => msgEl.textContent = '', 5000);
  } catch (err) {
    msgEl.innerHTML = '<span class="text-danger fw-500">✗ Error al enviar. Intenta con WhatsApp.</span>';
  }
});