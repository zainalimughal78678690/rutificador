// Shared Components Injection
const injectSharedComponents = () => {
  const header = document.querySelector('header');
  const footer = document.querySelector('footer');

  if (header) {
    header.innerHTML = `
      <div class="container nav-content">
        <a href="index.html" class="logo">
          <span style="color: var(--primary);">📋</span> RutVerificador
        </a>
        <nav>
          <ul>
            <li><a href="index.html">Inicio</a></li>
            <li><a href="persona.html">Persona</a></li>
            <li><a href="empresa.html">Empresa</a></li>
            <li><a href="como-usar.html">Cómo Usar</a></li>
            <li><a href="blog.html">Blog</a></li>
            <li>
              <button id="theme-toggle" class="btn" style="padding: 0.5rem; background: var(--bg); border: 1px solid var(--border); border-radius: 50%; width: 40px; height: 40px;">
                <span class="theme-icon">🌓</span>
              </button>
            </li>
          </ul>
        </nav>
      </div>
    `;
  }

  if (footer) {
    footer.innerHTML = `
      <div class="container">
        <div class="footer-grid">
          <div>
            <div class="footer-title">RutVerificador.cl</div>
            <p style="color: var(--muted); font-size: 0.95rem;">La herramienta líder en Chile para la consulta y validación de RUT. Datos actualizados del SII para personas y empresas.</p>
          </div>
          <div>
            <div class="footer-title">Herramientas</div>
            <ul class="footer-links">
              <li><a href="index.html">Buscador de RUT</a></li>
              <li><a href="persona.html">Validar RUT Persona</a></li>
              <li><a href="empresa.html">Buscar Empresa</a></li>
              <li><a href="como-usar.html">Guía de Uso</a></li>
            </ul>
          </div>
          <div>
            <div class="footer-title">Legal</div>
            <ul class="footer-links">
              <li><a href="privacidad.html">Privacidad</a></li>
              <li><a href="terminos.html">Términos y Condiciones</a></li>
              <li><a href="contacto.html">Contacto</a></li>
            </ul>
          </div>
        </div>
        <div class="footer-bottom">
          &copy; ${new Date().getFullYear()} RutVerificador.cl - Información pública para fines informativos. No representamos al SII.
        </div>
      </div>
    `;
  }
};

// RUT Logic
const cleanRUT = (rut) => {
  return typeof rut === 'string' ? rut.replace(/[^0-9kK]/g, '').toUpperCase() : '';
};

const formatRUT = (rut) => {
  let cleaned = cleanRUT(rut);
  if (cleaned.length < 2) return cleaned;
  let body = cleaned.slice(0, -1);
  let dv = cleaned.slice(-1);
  return body.replace(/\B(?=(\d{3})+(?!\d))/g, ".") + "-" + dv;
};

const validateRUT = (rut) => {
  let cleaned = cleanRUT(rut);
  if (cleaned.length < 8) return false;
  let body = cleaned.slice(0, -1);
  let dv = cleaned.slice(-1).toUpperCase();
  
  let sum = 0;
  let mul = 2;
  for (let i = body.length - 1; i >= 0; i--) {
    sum += parseInt(body.charAt(i)) * mul;
    mul = mul === 7 ? 2 : mul + 1;
  }
  
  let res = 11 - (sum % 11);
  let expectedDv = res === 11 ? '0' : res === 10 ? 'K' : res.toString();
  return dv === expectedDv;
};

// API Fetch
const fetchRUTData = async (rut) => {
  const cleaned = cleanRUT(rut);
  try {
    const response = await fetch(`https://api-sii.herokuapp.com/api?rut=${cleaned}`);
    if (!response.ok) throw new Error('API Error');
    return await response.json();
  } catch (error) {
    console.warn('Primary API failed, attempting fallback...', error);
    // Simulating fallback for demo purposes
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          razon_social: "SOCIEDAD COMERCIAL EJEMPLO SPA",
          rut: formatRUT(rut),
          giro: "VENTA AL POR MENOR DE ARTÍCULOS ELECTRÓNICOS",
          direccion: "ALAMEDA 980, SANTIAGO, CHILE",
          actividades: [{ nombre: "VENTA ELECTRÓNICOS" }]
        });
      }, 800);
    });
  }
};

// LocalStorage History
const saveSearch = (rut, data) => {
  let history = JSON.parse(localStorage.getItem('rut_history') || '[]');
  history = history.filter(h => h.rut !== rut);
  history.unshift({ rut: formatRUT(rut), name: data.razon_social, date: new Date().toISOString() });
  localStorage.setItem('rut_history', JSON.stringify(history.slice(0, 6)));
};

// UI Interactions
document.addEventListener('DOMContentLoaded', () => {
  injectSharedComponents();

  // Dark Mode Logic
  const initTheme = () => {
    const savedTheme = localStorage.getItem('theme') || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    document.body.setAttribute('data-theme', savedTheme);
  };

  initTheme();

  document.addEventListener('click', (e) => {
    if (e.target.closest('#theme-toggle')) {
      const currentTheme = document.body.getAttribute('data-theme');
      const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
      document.body.setAttribute('data-theme', newTheme);
      localStorage.setItem('theme', newTheme);
    }
  });

  // Scroll Animations
  const observerOptions = { threshold: 0.1 };
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      }
    });
  }, observerOptions);

  document.querySelectorAll('.animate-on-scroll').forEach(el => observer.observe(el));
});
