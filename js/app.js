/* ============================================
   PHYSICS ACADEMY — JavaScript Application
   ============================================ */

'use strict';

// ══════════════════════════════════════════
// THEME MANAGEMENT (Enforce Pure White Theme)
// ══════════════════════════════════════════
function initTheme() {
  document.documentElement.setAttribute('data-theme', 'light');
  localStorage.setItem('pa-theme', 'light');
  updateThemeIcon('light');
}

function toggleTheme() {
  // Pure white theme enforced throughout platform
  document.documentElement.setAttribute('data-theme', 'light');
  localStorage.setItem('pa-theme', 'light');
  updateThemeIcon('light');
}

function updateThemeIcon(theme) {
  const icon = document.getElementById('themeIcon');
  if (!icon) return;
  icon.setAttribute('data-lucide', 'sun');
  if (window.lucide) lucide.createIcons();
}

// ══════════════════════════════════════════
// LIVE RESOURCE STATUS MANAGEMENT
// ══════════════════════════════════════════
function getLiveStatus() {
  try {
    const saved = localStorage.getItem('physics_live_status');
    return saved ? JSON.parse(saved) : { exam: true, pdf: true, test: true, mock: true };
  } catch (e) {
    return { exam: true, pdf: true, test: true, mock: true };
  }
}

function setLiveStatus(key, isLive) {
  const status = getLiveStatus();
  status[key] = !!isLive;
  localStorage.setItem('physics_live_status', JSON.stringify(status));
  updateLiveBadges();
}

function updateLiveBadges() {
  const status = getLiveStatus();
  document.querySelectorAll('.live-pill[data-live]').forEach(pill => {
    const key = pill.getAttribute('data-live');
    if (key && status[key] === false) {
      pill.style.display = 'none';
    } else {
      pill.style.display = 'inline-flex';
    }
  });
}

// ══════════════════════════════════════════
// NAVBAR
// ══════════════════════════════════════════
function initNavbar() {
  const navbar = document.getElementById('navbar');
  if (!navbar) return;

  window.addEventListener('scroll', () => {
    if (window.scrollY > 60) {
      navbar.classList.add('scrolled');
      document.getElementById('backToTop')?.classList.add('visible');
    } else {
      navbar.classList.remove('scrolled');
      document.getElementById('backToTop')?.classList.remove('visible');
    }
  }, { passive: true });

  // Active link detection
  const links = document.querySelectorAll('.nav-link');
  const page = window.location.pathname.split('/').pop() || 'index.html';
  links.forEach(link => {
    if (link.getAttribute('href') === page || (page === '' && link.getAttribute('href') === 'index.html')) {
      link.classList.add('active');
    }
  });
}

function toggleMobileMenu() {
  const menu = document.getElementById('navMenu');
  const hamburger = document.getElementById('hamburger');
  if (!menu) return;
  const isOpen = menu.classList.toggle('open');
  hamburger?.classList.toggle('active', isOpen);
  document.body.style.overflow = isOpen ? 'hidden' : '';

  // Manage/create backdrop
  let backdrop = document.getElementById('navBackdrop');
  if (!backdrop) {
    backdrop = document.createElement('div');
    backdrop.id = 'navBackdrop';
    backdrop.className = 'nav-backdrop';
    backdrop.addEventListener('click', () => {
      menu.classList.remove('open');
      hamburger?.classList.remove('active');
      document.body.style.overflow = '';
      backdrop.classList.remove('open');
    });
    document.body.appendChild(backdrop);
  }
  backdrop.classList.toggle('open', isOpen);
}

// Mobile Examinations Dropdown toggle (click-based, not hover)
function initMobileDropdowns() {
  if (window.innerWidth > 1024) return;
  document.querySelectorAll('.nav-dropdown').forEach(dd => {
    const btn = dd.querySelector('.dropdown-btn');
    if (!btn) return;
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = dd.classList.toggle('open');
      // Close other open dropdowns
      document.querySelectorAll('.nav-dropdown.open').forEach(other => {
        if (other !== dd) other.classList.remove('open');
      });
    });
  });
}

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ══════════════════════════════════════════
// SEARCH
// ══════════════════════════════════════════
const searchData = [
  { title: 'CSIR NET Physics', type: 'Examination', url: 'exam-csir.html', icon: '🔬' },
  { title: 'TIFR Physics', type: 'Examination', url: 'exam-tifr.html', icon: '⚛️' },
  { title: 'JEST Physics', type: 'Examination', url: 'exam-jest.html', icon: '🌊' },
  { title: 'GATE Physics', type: 'Examination', url: 'exam-gate.html', icon: '🎓' },
  { title: 'IIT JAM Physics', type: 'Examination', url: 'exam-iitjam.html', icon: '🏛️' },
  { title: 'BARC Physics', type: 'Examination', url: 'exam-barc.html', icon: '⚡' },
  { title: 'CUET PG Physics', type: 'Examination', url: 'exam-cuet.html', icon: '📚' },
  { title: 'SET Physics', type: 'Examination', url: 'exam-set.html', icon: '🎯' },
  { title: 'Mathematical Physics', type: 'Subject', url: 'subject-mathematical-physics.html', icon: '∑' },
  { title: 'Quantum Mechanics', type: 'Subject', url: 'subject-quantum.html', icon: 'ψ' },
  { title: 'Classical Mechanics', type: 'Subject', url: 'subject-classical.html', icon: '⚙' },
  { title: 'Electromagnetic Theory', type: 'Subject', url: 'subject-emtheory.html', icon: '⚡' },
  { title: 'Thermodynamics', type: 'Subject', url: 'subject-thermo.html', icon: '🌡' },
  { title: 'Statistical Mechanics', type: 'Subject', url: 'subject-stat-mech.html', icon: '📊' },
  { title: 'Solid State Physics', type: 'Subject', url: 'subject-solid-state.html', icon: '💎' },
  { title: 'Nuclear Physics', type: 'Subject', url: 'subject-nuclear.html', icon: '☢' },
  { title: 'Optics', type: 'Subject', url: 'subject-optics.html', icon: '🔭' },
  { title: 'Online Examination', type: 'Resource', url: 'online-exam.html', icon: '🖥' },
  { title: 'PDF Books', type: 'Resource', url: 'pdf-books.html', icon: '📖' },
  { title: 'Test Series', type: 'Resource', url: 'test-series.html', icon: '📝' },
  { title: 'Mock Tests', type: 'Resource', url: 'mock-test.html', icon: '⏱' },
  { title: 'Lecture Series', type: 'Resource', url: 'lectures.html', icon: '🎥' },
  { title: 'Previous Year Questions', type: 'Resource', url: 'previous-years.html', icon: '📅' },
  { title: 'Practice Books', type: 'Resource', url: 'practice-books.html', icon: '✏' },
  { title: 'Dashboard', type: 'Account', url: 'dashboard.html', icon: '📊' },
  { title: 'Pricing', type: 'Info', url: 'pricing.html', icon: '💰' },
  { title: 'Contact Us', type: 'Support', url: 'contact.html', icon: '📬' },
  { title: 'YouTube — Physics Academy', type: 'Social', url: 'https://youtube.com/@physicsacademy3?si=gxmlrKy_Tz0CaRVq', icon: '▶' },
  { title: 'WhatsApp (+91 95440 02185)', type: 'Support', url: 'https://wa.me/919544002185?text=Hello%20Physics%20Academy%2C%20I%20would%20like%20to%20know%20more%20about%20Physics%20entrance%20examination%20preparation.', icon: '💬' },
];

function toggleSearch() {
  const overlay = document.getElementById('searchOverlay');
  if (!overlay) return;
  overlay.classList.toggle('open');
  if (overlay.classList.contains('open')) {
    document.getElementById('searchInput')?.focus();
  }
}

function handleSearch(query) {
  const resultsEl = document.getElementById('searchResults');
  if (!resultsEl) return;
  if (!query.trim()) { resultsEl.innerHTML = ''; return; }

  const q = query.toLowerCase();
  const results = searchData.filter(d => d.title.toLowerCase().includes(q) || d.type.toLowerCase().includes(q)).slice(0, 8);

  if (results.length === 0) {
    resultsEl.innerHTML = `<div class="search-result-item">No results found for "${query}"</div>`;
    return;
  }

  resultsEl.innerHTML = results.map(r => `
    <a href="${r.url}" class="search-result-item" onclick="toggleSearch()">
      <span style="font-size:1.2rem">${r.icon}</span>
      <div>
        <div style="font-weight:600;color:var(--text-primary)">${r.title}</div>
        <div style="font-size:0.75rem;color:var(--text-muted)">${r.type}</div>
      </div>
    </a>
  `).join('');
}

// Close search on Escape
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    const overlay = document.getElementById('searchOverlay');
    if (overlay?.classList.contains('open')) toggleSearch();
    if (document.getElementById('navMenu')?.classList.contains('open')) toggleMobileMenu();
  }
});

// ══════════════════════════════════════════
// PARTICLE CANVAS
// ══════════════════════════════════════════
function initParticles() {
  const canvas = document.getElementById('particleCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let particles = [];
  let W, H;

  function resize() {
    W = canvas.width = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
  }

  resize();
  window.addEventListener('resize', resize, { passive: true });

  const colors = ['rgba(37,99,235,', 'rgba(124,58,237,', 'rgba(6,182,212,', 'rgba(236,72,153,', 'rgba(16,185,129,'];
  const equations = ['E=mc²', 'F=ma', 'Hψ=Eψ', 'ΔxΔp≥ℏ/2', '∇·B=0', 'PV=nRT', 'E=hf'];

  for (let i = 0; i < 60; i++) {
    particles.push({
      x: Math.random() * (W || 1200),
      y: Math.random() * (H || 800),
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      r: Math.random() * 2 + 0.5,
      color: colors[Math.floor(Math.random() * colors.length)],
      alpha: Math.random() * 0.5 + 0.2,
      text: Math.random() < 0.15 ? equations[Math.floor(Math.random() * equations.length)] : null,
      textAlpha: Math.random() * 0.3 + 0.1,
    });
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);

    // Draw connections
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 120) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(37,99,235,${0.08 * (1 - dist / 120)})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }

    // Draw particles
    particles.forEach(p => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.color + p.alpha + ')';
      ctx.fill();

      if (p.text) {
        ctx.font = '10px Georgia';
        ctx.fillStyle = `rgba(148,163,184,${p.textAlpha})`;
        ctx.fillText(p.text, p.x + 6, p.y - 6);
      }

      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0) p.x = W;
      if (p.x > W) p.x = 0;
      if (p.y < 0) p.y = H;
      if (p.y > H) p.y = 0;
    });

    requestAnimationFrame(draw);
  }

  draw();
}

// ══════════════════════════════════════════
// SUBJECTS GRID
// ══════════════════════════════════════════
const subjects = [
  { name: 'Mathematical Physics', icon: '∑', gradient: 'linear-gradient(135deg,#2563EB22,#7C3AED22)', iconBg: 'linear-gradient(135deg,#2563EB,#7C3AED)', url: 'subject-detail.html?subj=Mathematical+Physics' },
  { name: 'Classical Mechanics', icon: '⚙️', gradient: 'linear-gradient(135deg,#F9731622,#FBBF2422)', iconBg: 'linear-gradient(135deg,#F97316,#FBBF24)', url: 'subject-detail.html?subj=Classical+Mechanics' },
  { name: 'Quantum Mechanics', icon: '🌊', gradient: 'linear-gradient(135deg,#7C3AED22,#EC489922)', iconBg: 'linear-gradient(135deg,#7C3AED,#EC4899)', url: 'subject-detail.html?subj=Quantum+Mechanics' },
  { name: 'Electromagnetic Theory', icon: '⚡', gradient: 'linear-gradient(135deg,#06B6D422,#2563EB22)', iconBg: 'linear-gradient(135deg,#06B6D4,#2563EB)', url: 'subject-detail.html?subj=Electromagnetic+Theory' },
  { name: 'Thermodynamics', icon: '🌡️', gradient: 'linear-gradient(135deg,#EF444422,#F9731622)', iconBg: 'linear-gradient(135deg,#EF4444,#F97316)', url: 'subject-detail.html?subj=Thermodynamics' },
  { name: 'Statistical Mechanics', icon: '📊', gradient: 'linear-gradient(135deg,#10B98122,#06B6D422)', iconBg: 'linear-gradient(135deg,#10B981,#06B6D4)', url: 'subject-detail.html?subj=Statistical+Mechanics' },
  { name: 'Solid State Physics', icon: '💎', gradient: 'linear-gradient(135deg,#4F46E522,#2563EB22)', iconBg: 'linear-gradient(135deg,#4F46E5,#2563EB)', url: 'subject-detail.html?subj=Solid+State+Physics' },
  { name: 'Electronics', icon: '🔌', gradient: 'linear-gradient(135deg,#EC489922,#F9731622)', iconBg: 'linear-gradient(135deg,#EC4899,#F97316)', url: 'subject-detail.html?subj=Electronics' },
  { name: 'Atomic Physics', icon: '⚛️', gradient: 'linear-gradient(135deg,#06B6D422,#10B98122)', iconBg: 'linear-gradient(135deg,#06B6D4,#10B981)', url: 'subject-detail.html?subj=Atomic+Physics' },
  { name: 'Molecular Physics', icon: '🔬', gradient: 'linear-gradient(135deg,#2563EB22,#06B6D422)', iconBg: 'linear-gradient(135deg,#2563EB,#06B6D4)', url: 'subject-detail.html?subj=Molecular+Physics' },
  { name: 'Nuclear Physics', icon: '☢️', gradient: 'linear-gradient(135deg,#EF444422,#7C3AED22)', iconBg: 'linear-gradient(135deg,#EF4444,#7C3AED)', url: 'subject-detail.html?subj=Nuclear+Physics' },
  { name: 'Particle Physics', icon: '✨', gradient: 'linear-gradient(135deg,#7C3AED22,#2563EB22)', iconBg: 'linear-gradient(135deg,#7C3AED,#2563EB)', url: 'subject-detail.html?subj=Particle+Physics' },
  { name: 'Optics', icon: '🔭', gradient: 'linear-gradient(135deg,#FBBF2422,#F9731622)', iconBg: 'linear-gradient(135deg,#FBBF24,#F97316)', url: 'subject-detail.html?subj=Optics' },
  { name: 'Oscillations & Waves', icon: '〰️', gradient: 'linear-gradient(135deg,#06B6D422,#7C3AED22)', iconBg: 'linear-gradient(135deg,#06B6D4,#7C3AED)', url: 'subject-detail.html?subj=Oscillations+%26+Waves' },
  { name: 'Special Relativity', icon: '🌌', gradient: 'linear-gradient(135deg,#0B112022,#4F46E522)', iconBg: 'linear-gradient(135deg,#4F46E5,#7C3AED)', url: 'subject-detail.html?subj=Special+Relativity' },
  { name: 'Experimental Physics', icon: '🧪', gradient: 'linear-gradient(135deg,#10B98122,#FBBF2422)', iconBg: 'linear-gradient(135deg,#10B981,#FBBF24)', url: 'subject-detail.html?subj=Experimental+Physics' },
  { name: 'General Aptitude', icon: '🧠', gradient: 'linear-gradient(135deg,#EC489922,#2563EB22)', iconBg: 'linear-gradient(135deg,#EC4899,#2563EB)', url: 'subject-detail.html?subj=General+Aptitude' },
  { name: 'Digital & Analog Electronics', icon: '💻', gradient: 'linear-gradient(135deg,#F9731622,#2563EB22)', iconBg: 'linear-gradient(135deg,#F97316,#2563EB)', url: 'subject-detail.html?subj=Digital+%26+Analog+Electronics' },
];

function renderSubjects() {
  const grid = document.getElementById('subjectGrid');
  if (!grid) return;

  grid.innerHTML = subjects.map(s => `
    <a href="${s.url}" class="subject-card" style="--sc-gradient:${s.gradient}">
      <div class="sc-icon" style="background:${s.iconBg}">
        ${s.icon}
      </div>
      <h4>${s.name}</h4>
    </a>
  `).join('');
}

// ══════════════════════════════════════════
// FORMULAS DATA & RENDER
// ══════════════════════════════════════════
const formulaData = {
  qm: [
    { title: "Schrödinger Equation (Time-dependent)", formula: "i\\hbar\\frac{\\partial\\psi}{\\partial t} = \\hat{H}\\psi" },
    { title: "Schrödinger Equation (Time-independent)", formula: "\\hat{H}\\psi = E\\psi" },
    { title: "Heisenberg Uncertainty Principle", formula: "\\Delta x \\cdot \\Delta p \\geq \\frac{\\hbar}{2}" },
    { title: "de Broglie Wavelength", formula: "\\lambda = \\frac{h}{p} = \\frac{h}{mv}" },
    { title: "Energy of a Photon", formula: "E = h\\nu = \\frac{hc}{\\lambda}" },
    { title: "Bohr's Quantization of Angular Momentum", formula: "L = n\\hbar = \\frac{nh}{2\\pi}" },
    { title: "Hydrogen Atom Energy Levels", formula: "E_n = -\\frac{13.6\\text{ eV}}{n^2}" },
    { title: "Commutation Relation", formula: "[\\hat{x}, \\hat{p}] = i\\hbar" },
    { title: "Probability Current", formula: "\\mathbf{J} = \\frac{\\hbar}{2mi}(\\psi^*\\nabla\\psi - \\psi\\nabla\\psi^*)" },
  ],
  em: [
    { title: "Gauss's Law (Electric)", formula: "\\nabla \\cdot \\mathbf{E} = \\frac{\\rho}{\\varepsilon_0}" },
    { title: "Gauss's Law (Magnetic)", formula: "\\nabla \\cdot \\mathbf{B} = 0" },
    { title: "Faraday's Law", formula: "\\nabla \\times \\mathbf{E} = -\\frac{\\partial \\mathbf{B}}{\\partial t}" },
    { title: "Ampere-Maxwell Law", formula: "\\nabla \\times \\mathbf{B} = \\mu_0\\mathbf{J} + \\mu_0\\varepsilon_0\\frac{\\partial \\mathbf{E}}{\\partial t}" },
    { title: "Lorentz Force", formula: "\\mathbf{F} = q(\\mathbf{E} + \\mathbf{v} \\times \\mathbf{B})" },
    { title: "Coulomb's Law", formula: "\\mathbf{F} = \\frac{1}{4\\pi\\varepsilon_0}\\frac{q_1 q_2}{r^2}\\hat{r}" },
    { title: "Poynting Vector", formula: "\\mathbf{S} = \\frac{1}{\\mu_0}(\\mathbf{E} \\times \\mathbf{B})" },
    { title: "Energy Density of EM Field", formula: "u = \\frac{1}{2}\\left(\\varepsilon_0 E^2 + \\frac{B^2}{\\mu_0}\\right)" },
    { title: "Wave Equation", formula: "\\nabla^2\\mathbf{E} = \\mu_0\\varepsilon_0\\frac{\\partial^2\\mathbf{E}}{\\partial t^2}" },
  ],
  thermo: [
    { title: "First Law of Thermodynamics", formula: "dU = \\delta Q - \\delta W" },
    { title: "Entropy (Second Law)", formula: "dS \\geq \\frac{\\delta Q}{T}" },
    { title: "Ideal Gas Law", formula: "PV = nRT = Nk_BT" },
    { title: "Carnot Efficiency", formula: "\\eta = 1 - \\frac{T_C}{T_H}" },
    { title: "Clausius-Clapeyron Equation", formula: "\\frac{dP}{dT} = \\frac{L}{T\\Delta V}" },
    { title: "Gibbs Free Energy", formula: "G = H - TS = U + PV - TS" },
    { title: "Maxwell Relations", formula: "\\left(\\frac{\\partial T}{\\partial V}\\right)_S = -\\left(\\frac{\\partial P}{\\partial S}\\right)_V" },
    { title: "Heat Capacity", formula: "C_P - C_V = \\frac{TV\\alpha^2}{\\kappa_T}" },
    { title: "Equipartition Theorem", formula: "\\langle E \\rangle = \\frac{f}{2}k_BT" },
  ],
  cm: [
    { title: "Newton's Second Law", formula: "\\mathbf{F} = m\\mathbf{a} = m\\frac{d^2\\mathbf{r}}{dt^2}" },
    { title: "Euler-Lagrange Equation", formula: "\\frac{d}{dt}\\frac{\\partial L}{\\partial \\dot{q}} - \\frac{\\partial L}{\\partial q} = 0" },
    { title: "Hamilton's Equations", formula: "\\dot{q} = \\frac{\\partial H}{\\partial p},\\quad \\dot{p} = -\\frac{\\partial H}{\\partial q}" },
    { title: "Angular Momentum", formula: "\\mathbf{L} = \\mathbf{r} \\times \\mathbf{p},\\quad \\tau = \\frac{d\\mathbf{L}}{dt}" },
    { title: "Kepler's Third Law", formula: "T^2 = \\frac{4\\pi^2}{GM}a^3" },
    { title: "Moment of Inertia", formula: "I = \\sum m_i r_i^2 = \\int r^2\\,dm" },
    { title: "Poisson Brackets", formula: "\\{f,g\\} = \\sum_i\\left(\\frac{\\partial f}{\\partial q_i}\\frac{\\partial g}{\\partial p_i} - \\frac{\\partial f}{\\partial p_i}\\frac{\\partial g}{\\partial q_i}\\right)" },
    { title: "Conservation of Energy", formula: "E = T + V = \\frac{1}{2}mv^2 + V(\\mathbf{r}) = \\text{const}" },
    { title: "Noether's Theorem", formula: "\\frac{d}{dt}\\left(\\frac{\\partial L}{\\partial \\dot{q}}\\delta q\\right) = 0 \\implies \\text{conserved quantity}" },
  ],
  sr: [
    { title: "Mass-Energy Equivalence", formula: "E = mc^2,\\quad E^2 = (pc)^2 + (mc^2)^2" },
    { title: "Lorentz Factor", formula: "\\gamma = \\frac{1}{\\sqrt{1-v^2/c^2}}" },
    { title: "Time Dilation", formula: "\\Delta t = \\gamma \\Delta t_0 = \\frac{\\Delta t_0}{\\sqrt{1-v^2/c^2}}" },
    { title: "Length Contraction", formula: "L = \\frac{L_0}{\\gamma} = L_0\\sqrt{1-v^2/c^2}" },
    { title: "Relativistic Momentum", formula: "\\mathbf{p} = \\gamma m\\mathbf{v}" },
    { title: "Spacetime Interval", formula: "s^2 = c^2\\Delta t^2 - \\Delta x^2 - \\Delta y^2 - \\Delta z^2" },
    { title: "Velocity Addition", formula: "u' = \\frac{u - v}{1 - uv/c^2}" },
    { title: "Relativistic Kinetic Energy", formula: "K = (\\gamma - 1)mc^2" },
    { title: "Four-Momentum", formula: "p^\\mu = (E/c, \\mathbf{p}),\\quad p_\\mu p^\\mu = m^2c^2" },
  ],
};

function showFormulas(key) {
  document.querySelectorAll('.ftab').forEach(t => t.classList.remove('active'));
  document.querySelector(`.ftab[onclick="showFormulas('${key}')"]`)?.classList.add('active');

  const grid = document.getElementById('formulaGrid');
  if (!grid) return;

  const data = formulaData[key] || [];
  grid.innerHTML = data.map(f => `
    <div class="formula-card">
      <h4>${f.title}</h4>
      <div class="math-display">$$${f.formula}$$</div>
    </div>
  `).join('');

  // Render KaTeX
  if (window.renderMathInElement) {
    renderMathInElement(grid, {
      delimiters: [
        { left: '$$', right: '$$', display: true },
        { left: '$', right: '$', display: false },
      ],
      throwOnError: false
    });
  }
}

// ══════════════════════════════════════════
// BOOKS DEMO DATA
// ══════════════════════════════════════════
const booksDemo = [
  {
    title: 'Classical Mechanics – Complete Guide',
    exam: 'CSIR NET / GATE',
    subject: 'Classical Mechanics',
    cover: 'linear-gradient(135deg,#F97316,#FBBF24)',
    label: 'free',
    emoji: '⚙️',
  },
  {
    title: 'Quantum Mechanics – Theory & Problems',
    exam: 'CSIR NET / TIFR / JEST',
    subject: 'Quantum Mechanics',
    cover: 'linear-gradient(135deg,#7C3AED,#EC4899)',
    label: 'premium',
    emoji: '🌊',
  },
  {
    title: 'Electromagnetic Theory – Detailed Notes',
    exam: 'GATE / IIT JAM',
    subject: 'Electromagnetic Theory',
    cover: 'linear-gradient(135deg,#2563EB,#06B6D4)',
    label: 'free',
    emoji: '⚡',
  },
  {
    title: 'Statistical Mechanics – Comprehensive',
    exam: 'CSIR NET / TIFR',
    subject: 'Statistical Mechanics',
    cover: 'linear-gradient(135deg,#10B981,#06B6D4)',
    label: 'premium',
    emoji: '📊',
  },
  {
    title: 'Mathematical Physics – Formula Book',
    exam: 'All Examinations',
    subject: 'Mathematical Physics',
    cover: 'linear-gradient(135deg,#4F46E5,#2563EB)',
    label: 'free',
    emoji: '∑',
  },
  {
    title: 'Nuclear & Particle Physics',
    exam: 'CSIR NET / BARC',
    subject: 'Nuclear Physics',
    cover: 'linear-gradient(135deg,#EF4444,#7C3AED)',
    label: 'premium',
    emoji: '☢️',
  },
  {
    title: 'Thermodynamics & Statistical Mechanics',
    exam: 'GATE / IIT JAM',
    subject: 'Thermodynamics',
    cover: 'linear-gradient(135deg,#EF4444,#F97316)',
    label: 'free',
    emoji: '🌡️',
  },
  {
    title: 'Solid State Physics – Complete Study',
    exam: 'CSIR NET / BARC / GATE',
    subject: 'Solid State Physics',
    cover: 'linear-gradient(135deg,#2563EB,#4F46E5)',
    label: 'premium',
    emoji: '💎',
  },
];

function renderBooks() {
  const grid = document.getElementById('booksGrid');
  if (!grid) return;

  grid.innerHTML = booksDemo.map(b => `
    <div class="book-card">
      <div class="book-cover" style="background:${b.cover}20">
        <div class="book-cover-inner" style="background:${b.cover}">
          <span style="font-size:2rem">${b.emoji}</span>
          <span>${b.title.substring(0, 25)}…</span>
        </div>
        <div class="book-label ${b.label}">${b.label === 'free' ? 'FREE' : 'PREMIUM'}</div>
      </div>
      <div class="book-info">
        <h4>${b.title}</h4>
        <div class="book-meta">${b.exam} · ${b.subject}</div>
        <div class="book-actions">
          <a href="pdf-books.html" class="book-btn preview">Preview</a>
          <a href="pdf-books.html" class="book-btn read">Read</a>
        </div>
      </div>
    </div>
  `).join('');
}

// ══════════════════════════════════════════
// DAILY QUESTION
// ══════════════════════════════════════════
function initDailyQuestion() {
  const dateEl = document.getElementById('dailyDate');
  if (dateEl) {
    dateEl.textContent = new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  }
}

let dqSolutionVisible = false;
function toggleDQSolution() {
  dqSolutionVisible = !dqSolutionVisible;
  const sol = document.getElementById('dqSolution');
  const btn = document.getElementById('solBtnText');
  if (!sol) return;
  sol.style.display = dqSolutionVisible ? 'block' : 'none';
  if (btn) btn.textContent = dqSolutionVisible ? 'Hide Solution' : 'Show Solution';
  if (dqSolutionVisible) {
    if (typeof renderMath === 'function') {
      renderMath(sol);
    } else if (window.renderMathInElement) {
      renderMathInElement(sol, {
        delimiters: [
          { left: '$$', right: '$$', display: true },
          { left: '$', right: '$', display: false },
        ],
        throwOnError: false
      });
    }
  }
}

function selectDQOption(el, opt) {
  const correctAnswer = 'B';
  document.querySelectorAll('.dq-option').forEach(o => o.classList.remove('selected-wrong', 'correct'));
  if (opt === correctAnswer) {
    el.classList.add('correct');
    showToast('✅ Correct! Great job!', 'success');
  } else {
    el.classList.add('selected-wrong');
    document.querySelectorAll('.dq-option').forEach(o => {
      const optLabel = o.querySelector('.opt-label')?.textContent;
      if (optLabel === correctAnswer) o.classList.add('correct');
    });
    showToast('❌ Incorrect. See the correct answer highlighted.', 'error');
  }
}

function bookmarkQuestion(btn) {
  btn.style.background = 'rgba(251,191,36,0.25)';
  showToast('🔖 Question bookmarked!', 'info');
}

// ══════════════════════════════════════════
// FAQ
// ══════════════════════════════════════════
const faqData = [
  {
    q: 'What examinations does Physics Academy cover?',
    a: 'Physics Academy covers eight major Physics competitive examinations: CSIR NET Physics, TIFR Physics, JEST Physics, GATE Physics, IIT JAM Physics, BARC Physics, CUET PG Physics, and SET Physics. Each examination has dedicated study materials, previous year questions, test series and mock tests.'
  },
  {
    q: 'Are the study materials available for free?',
    a: 'Physics Academy provides both free and premium content. Free content includes selected PDF notes, formula books, sample tests and daily practice questions. Premium subscriptions unlock complete theory books, full test series, all mock tests, previous year question solutions and lecture series.'
  },
  {
    q: 'How is the online examination system structured?',
    a: 'The online examination system simulates the actual computer-based test environment. It includes a countdown timer, question navigation palette with colour-coded status (answered, unanswered, marked for review), MCQ/MSQ/NAT question types, automatic scoring, configurable negative marking and detailed performance analysis after submission.'
  },
  {
    q: 'Are the previous year questions verified and official?',
    a: 'Physics Academy clearly distinguishes between verified previous year questions, memory-based questions and original practice questions. Only authorized and legally available previous year materials are used. Each question is labelled with its source type. Always cross-verify with official question papers.'
  },
  {
    q: 'Can I access the platform on my mobile device?',
    a: 'Yes. Physics Academy is fully responsive and optimized for desktop computers, tablets and mobile phones. All features including online examinations, PDF reading, lecture viewing and dashboard analytics work seamlessly across all screen sizes.'
  },
  {
    q: 'Are examination dates and patterns officially confirmed?',
    a: 'Examination dates, patterns, eligibility criteria and fee details are configurable and must be verified from official sources such as CSIR, TIFR, IIT JAM, GATE organizing committee, BARC, NTA and respective State agencies. Physics Academy does not guarantee the accuracy of examination-specific administrative information.'
  },
  {
    q: 'What is the mathematical notation support?',
    a: 'All mathematical equations, integrals, matrices, vectors, Greek symbols, differential equations and physics formulas are rendered using KaTeX — a fast and accurate mathematics typesetting library. This ensures correct rendering on all devices and browsers.'
  },
  {
    q: 'How do I track my preparation progress?',
    a: 'The student dashboard provides comprehensive performance analytics including tests attempted, average score, accuracy percentage, subject-wise progress, study hours, questions solved and upcoming examination reminders. Interactive charts and progress rings help visualize your preparation journey.'
  },
];

function renderFAQ() {
  const list = document.getElementById('faqList');
  if (!list) return;

  list.innerHTML = faqData.map((f, i) => `
    <div class="faq-item" id="faq${i}">
      <button class="faq-q" onclick="toggleFAQ(${i})">
        ${f.q}
        <span class="faq-chevron">▾</span>
      </button>
      <div class="faq-a">${f.a}</div>
    </div>
  `).join('');
}

function toggleFAQ(index) {
  const item = document.getElementById(`faq${index}`);
  if (!item) return;
  const isOpen = item.classList.toggle('open');
  // Close others
  document.querySelectorAll('.faq-item').forEach((el, i) => {
    if (i !== index) el.classList.remove('open');
  });
}

// ══════════════════════════════════════════
// NEWSLETTER
// ══════════════════════════════════════════
function handleNewsletter(e) {
  e.preventDefault();
  const input = e.target.querySelector('input[type="email"]');
  if (!input?.value) return;
  showToast(`✅ Subscribed! Thank you for joining Physics Academy.`, 'success');
  input.value = '';
}

// ══════════════════════════════════════════
// TOAST NOTIFICATIONS
// ══════════════════════════════════════════
function showToast(message, type = 'info') {
  let container = document.querySelector('.toast-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container';
    document.body.appendChild(container);
  }

  const icons = { success: '✅', error: '❌', info: 'ℹ️' };
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span>${icons[type] || 'ℹ️'}</span> <span>${message}</span>`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(16px)';
    toast.style.transition = 'all 0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

// ══════════════════════════════════════════
// INTERSECTION OBSERVER (Scroll animations)
// ══════════════════════════════════════════
function initScrollAnimations() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll('.why-card, .exam-card, .resource-card, .subject-card, .book-card, .formula-card, .notif-card').forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(24px)';
    el.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
    observer.observe(el);
  });
}

// ══════════════════════════════════════════
// RESPONSIVE VERTICAL MATHEMATICAL FORMATTING SYSTEM
// ══════════════════════════════════════════
function formatVerticalDerivations(root) {
  const container = root || document.body;
  if (!container) return;
  const isMobile = window.innerWidth <= 768;

  const mathBoxes = container.querySelectorAll('.math-display');
  mathBoxes.forEach(box => {
    if (!box.dataset.rawMath) {
      const txt = box.textContent.trim();
      if (txt.startsWith('$$') && txt.endsWith('$$')) {
        box.dataset.rawMath = txt;
      }
    }

    if (!box.dataset.rawMath) return;
    const raw = box.dataset.rawMath;

    if (isMobile) {
      let inner = raw.slice(2, -2).trim();
      if (!inner.includes('\\begin{aligned}') && 
          !inner.includes('\\begin{align}') && 
          !inner.includes('\\begin{split}') && 
          !inner.includes('\\begin{gather}') && 
          !inner.includes('\\begin{matrix}')) {
        
        let braceDepth = 0;
        let parenDepth = 0;
        let equalsIndices = [];
        for (let i = 0; i < inner.length; i++) {
          const ch = inner[i];
          if (ch === '{') braceDepth++;
          else if (ch === '}') braceDepth--;
          else if (ch === '(') parenDepth++;
          else if (ch === ')') parenDepth--;
          else if (braceDepth === 0 && parenDepth === 0 && ch === '=') {
            const prev = i > 0 ? inner[i - 1] : '';
            const next = i < inner.length - 1 ? inner[i + 1] : '';
            if (prev !== '\\' && prev !== '<' && prev !== '>' && prev !== '!' && next !== '=') {
              equalsIndices.push(i);
            }
          }
        }

        if ((equalsIndices.length >= 2) || (equalsIndices.length >= 1 && inner.length > 55)) {
          let parts = [];
          let last = 0;
          for (let idx of equalsIndices) {
            parts.push(inner.substring(last, idx).trim());
            last = idx + 1;
          }
          parts.push(inner.substring(last).trim());

          if (parts.length >= 2) {
            let aligned = '\\begin{aligned}\n' + parts[0] + ' &= ' + parts[1];
            for (let k = 2; k < parts.length; k++) {
              aligned += ' \\\\[6pt]\n&= ' + parts[k];
            }
            aligned += '\n\\end{aligned}';
            box.textContent = '$$' + aligned + '$$';
          }
        }
      }
    } else {
      if (box.dataset.rawMath) {
        box.textContent = box.dataset.rawMath;
      }
    }
  });
}

function renderMath(target) {
  if (!window.renderMathInElement) return;
  const container = target || document.body;
  formatVerticalDerivations(container);
  renderMathInElement(container, {
    delimiters: [
      { left: '$$', right: '$$', display: true },
      { left: '$', right: '$', display: false },
      { left: '\\(', right: '\\)', display: false },
      { left: '\\[', right: '\\]', display: true },
    ],
    throwOnError: false,
    output: 'html',
  });
}
window.renderMath = renderMath;
window.formatVerticalDerivations = formatVerticalDerivations;

// ══════════════════════════════════════════
// EXAM TIMER (for online-exam.html)
// ══════════════════════════════════════════
let examInterval = null;
let examTotalSeconds = 0;

function startExamTimer(totalMinutes, remainingSecondsOverride) {
  window.__examAutoSubmitted = false;
  examTotalSeconds = (typeof remainingSecondsOverride === 'number' && Number.isFinite(remainingSecondsOverride))
    ? Math.max(0, Math.floor(remainingSecondsOverride))
    : Math.round(totalMinutes * 60);
  const timerEl = document.getElementById('examTimer');
  if (!timerEl) return;

  const updateDisplay = () => {
    const sec = Math.max(0, examTotalSeconds);
    const h = Math.floor(sec / 3600).toString().padStart(2, '0');
    const m = Math.floor((sec % 3600) / 60).toString().padStart(2, '0');
    const s = (sec % 60).toString().padStart(2, '0');
    timerEl.textContent = `${h}:${m}:${s}`;
    timerEl.classList.toggle('warning', sec <= 300);
  };

  clearInterval(examInterval);
  updateDisplay();
  if (examTotalSeconds <= 0) {
    autoSubmitExam(true);
    return;
  }

  examInterval = setInterval(() => {
    examTotalSeconds--;
    if (examTotalSeconds <= 0) {
      clearInterval(examInterval);
      examTotalSeconds = 0;
      updateDisplay();
      autoSubmitExam();
      return;
    }
    updateDisplay();
  }, 1000);
}

function autoSubmitExam(immediate = false) {
  if (window.__examAutoSubmitted) return;
  window.__examAutoSubmitted = true;
  showToast('⏱ Time expired! Your examination has been submitted automatically.', 'info');
  const triggerSubmit = () => {
    if (typeof finishAndShowResult === 'function') {
      finishAndShowResult();
    } else {
      window.location.href = 'online-exam.html';
    }
  };
  if (immediate) triggerSubmit();
  else setTimeout(triggerSubmit, 1800);
}

// ══════════════════════════════════════════
// EXAM QUESTION SYSTEM
// ══════════════════════════════════════════
let currentQuestion = 0;
let examAnswers = {};
let questionStatus = {}; // 'answered', 'unanswered', 'marked', 'not-visited'

function selectOption(optionIndex) {
  examAnswers[currentQuestion] = optionIndex;
  questionStatus[currentQuestion] = 'answered';
  document.querySelectorAll('.option-btn').forEach((btn, i) => {
    btn.classList.toggle('selected', i === optionIndex);
  });
  updatePalette();
}

function saveAndNext() {
  if (examAnswers[currentQuestion] === undefined) {
    questionStatus[currentQuestion] = 'unanswered';
  }
  navigateQuestion(currentQuestion + 1);
}

function markForReview() {
  questionStatus[currentQuestion] = examAnswers[currentQuestion] !== undefined ? 'marked-answered' : 'marked';
  updatePalette();
  navigateQuestion(currentQuestion + 1);
}

function clearResponse() {
  delete examAnswers[currentQuestion];
  questionStatus[currentQuestion] = 'unanswered';
  document.querySelectorAll('.option-btn').forEach(btn => btn.classList.remove('selected'));
  updatePalette();
}

function navigateQuestion(index) {
  if (index < 0) return;
  const paletteButtons = document.querySelectorAll('.palette-btn');
  if (index >= paletteButtons.length) return;

  if (questionStatus[currentQuestion] === undefined) {
    questionStatus[currentQuestion] = 'unanswered';
  }
  currentQuestion = index;
  if (questionStatus[currentQuestion] === undefined) {
    questionStatus[currentQuestion] = 'not-visited';
  }

  updatePalette();
  loadQuestion(index);
}

function updatePalette() {
  document.querySelectorAll('.palette-btn').forEach((btn, i) => {
    btn.className = 'palette-btn';
    const st = questionStatus[i];
    if (st === 'answered') btn.classList.add('pans');
    else if (st === 'marked') btn.classList.add('prev-btn');
    else if (st === 'unanswered') btn.classList.add('punans');
    else btn.classList.add('pnv');
    if (i === currentQuestion) btn.classList.add('pcurrent');
  });
}

function loadQuestion(index) {
  // Update question number display
  const qnoEl = document.querySelector('.q-badge.qno');
  if (qnoEl) qnoEl.textContent = `Q. ${index + 1}`;

  // Reset option selection
  document.querySelectorAll('.option-btn').forEach((btn, i) => {
    btn.classList.toggle('selected', examAnswers[index] === i);
  });
}

// ══════════════════════════════════════════
// DASHBOARD CHARTS (Simple SVG-based)
// ══════════════════════════════════════════
function renderProgressBar(selector, percent, color) {
  const bar = document.querySelector(selector);
  if (!bar) return;
  bar.style.width = `${percent}%`;
  bar.style.background = color;
}

// ══════════════════════════════════════════
// SIDEBAR TOGGLE (Dashboard)
// ══════════════════════════════════════════
function toggleSidebar() {
  const sidebar = document.querySelector('.dashboard-sidebar');
  sidebar?.classList.toggle('collapsed');
}

// ══════════════════════════════════════════
// AUTH FORM VALIDATION
// ══════════════════════════════════════════
function validateLoginForm(e) {
  e.preventDefault();
  const email = document.getElementById('loginEmail')?.value;
  const password = document.getElementById('loginPassword')?.value;

  if (!email || !password) {
    showToast('Please fill in all fields.', 'error');
    return;
  }

  if (!email.includes('@')) {
    showToast('Please enter a valid email address.', 'error');
    return;
  }

  // Simulate login
  showToast('🔐 Signing you in…', 'info');
  setTimeout(() => {
    localStorage.setItem('pa-user', JSON.stringify({ email, name: 'Physics Student', role: 'student' }));
    window.location.href = 'dashboard.html';
  }, 1500);
}

function validateRegisterForm(e) {
  e.preventDefault();
  const name = document.getElementById('regName')?.value;
  const email = document.getElementById('regEmail')?.value;
  const pass = document.getElementById('regPass')?.value;
  const confirm = document.getElementById('regConfirm')?.value;

  if (!name || !email || !pass || !confirm) {
    showToast('Please fill in all fields.', 'error');
    return;
  }

  if (pass !== confirm) {
    showToast('Passwords do not match.', 'error');
    return;
  }

  if (pass.length < 8) {
    showToast('Password must be at least 8 characters.', 'error');
    return;
  }

  showToast('📧 Verification email sent! Please check your inbox.', 'success');
  setTimeout(() => window.location.href = 'login.html', 2500);
}

// Check auth for protected pages
function checkAuth() {
  const protectedPages = ['dashboard.html', 'admin.html'];
  const page = window.location.pathname.split('/').pop();
  if (protectedPages.includes(page)) {
    const user = localStorage.getItem('pa-user');
    if (!user) window.location.href = 'login.html';
  }
}

// ══════════════════════════════════════════
// OFFICIAL FOOTER SOCIAL & CONTACT LINKS
// ══════════════════════════════════════════
function initFooterSocials() {
  const waUrl = 'https://wa.me/919544002185?text=Hello%20Physics%20Academy%2C%20I%20would%20like%20to%20know%20more%20about%20Physics%20entrance%20examination%20preparation.';
  const ytUrl = 'https://youtube.com/@physicsacademy3?si=gxmlrKy_Tz0CaRVq';
  const mailUrl = 'mailto:physicsacademy222@gmail.com';

  document.querySelectorAll('.footer-brand').forEach(brand => {
    if (!brand.querySelector('.footer-social')) {
      const social = document.createElement('div');
      social.className = 'footer-social';
      social.innerHTML = `
        <a href="${ytUrl}" target="_blank" rel="noopener noreferrer" aria-label="YouTube - Physics Academy" title="Subscribe on YouTube" class="social-btn yt">
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
            <path fill="#FF0000" d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814z"/>
            <path fill="#FFFFFF" d="M9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
          </svg>
        </a>
        <a href="${waUrl}" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp +91 95440 02185" title="Chat on WhatsApp" class="social-btn wa">
          <svg viewBox="0 0 32 32" width="20" height="20" aria-hidden="true">
            <path fill="#25D366" d="M16.004 2.667C8.64 2.667 2.667 8.64 2.667 16c0 2.352.616 4.648 1.787 6.667L2.667 29.333l6.832-1.792A13.28 13.28 0 0 0 16.004 29.333C23.367 29.333 29.333 23.36 29.333 16S23.367 2.667 16.004 2.667z"/>
            <path fill="#FFFFFF" d="M23.22 20.684c-.305.86-1.773 1.644-2.455 1.747-.63.095-1.428.135-2.303-.144-.531-.169-1.213-.395-2.087-.772-3.671-1.585-6.068-5.28-6.251-5.524-.183-.244-1.491-1.984-1.491-3.785 0-1.8.943-2.685 1.277-3.052.335-.367.731-.459.974-.459.244 0 .487.002.7.013.224.011.525-.085.822.628.305.732 1.036 2.533 1.127 2.716.091.183.152.397.03.641-.122.244-.183.397-.366.61-.183.214-.385.477-.55.64-.183.183-.374.382-.16.748.213.366.948 1.564 2.036 2.534 1.399 1.247 2.578 1.633 2.944 1.816.366.183.579.153.792-.091.214-.244.914-1.068 1.158-1.434.244-.366.487-.305.822-.183.335.122 2.132 1.006 2.498 1.189.366.183.61.275.701.427.091.153.091.886-.214 1.747z"/>
          </svg>
        </a>
        <a href="${mailUrl}" aria-label="Email physicsacademy222@gmail.com" title="Email Us" class="social-btn gmail">
          <svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true">
            <path fill="#4285F4" d="M2 7.2V18.2A1.8 1.8 0 0 0 3.8 20H6.5V10.6L2 7.2Z"/>
            <path fill="#34A853" d="M17.5 10.6V20h2.7a1.8 1.8 0 0 0 1.8-1.8V7.2l-4.5 3.4Z"/>
            <path fill="#EA4335" d="M6.5 10.6 12 14.75 17.5 10.6V6.2L12 10.35 6.5 6.2v4.4Z"/>
            <path fill="#C5221F" d="M2 7.2 6.5 10.6V6.2L4.95 5.03A1.85 1.85 0 0 0 2 6.51V7.2Z"/>
            <path fill="#FBBC05" d="M17.5 10.6 22 7.2v-.69a1.85 1.85 0 0 0-2.95-1.48L17.5 6.2v4.4Z"/>
          </svg>
        </a>
      `;
      brand.appendChild(social);
    }
    if (!brand.querySelector('.footer-contact-mini')) {
      const mini = document.createElement('div');
      mini.className = 'footer-contact-mini';
      mini.innerHTML = `
        <a href="${waUrl}" target="_blank" rel="noopener noreferrer">WhatsApp: +91 95440 02185</a>
        <a href="${mailUrl}">Email: physicsacademy222@gmail.com</a>
      `;
      brand.appendChild(mini);
    }
  });
}

// ══════════════════════════════════════════
// MAIN INIT
// ══════════════════════════════════════════
document.addEventListener('DOMContentLoaded', () => {
  // Core
  initTheme();
  initNavbar();
  initFooterSocials();
  updateLiveBadges();
  initMobileDropdowns();

  // Re-init mobile dropdowns on resize
  window.addEventListener('resize', () => {
    if (window.innerWidth > 1024) {
      // Close mobile menu if screen is widened
      const menu = document.getElementById('navMenu');
      const hamburger = document.getElementById('hamburger');
      const backdrop = document.getElementById('navBackdrop');
      if (menu?.classList.contains('open')) {
        menu.classList.remove('open');
        hamburger?.classList.remove('active');
        document.body.style.overflow = '';
        backdrop?.classList.remove('open');
      }
      // Reset dropdown states
      document.querySelectorAll('.nav-dropdown.open').forEach(dd => dd.classList.remove('open'));
    } else {
      initMobileDropdowns();
    }
  }, { passive: true });

  // Page-specific
  if (document.getElementById('particleCanvas')) initParticles();
  if (document.getElementById('subjectGrid')) renderSubjects();
  if (document.getElementById('formulaGrid')) { renderFormulas(); showFormulas('qm'); }
  if (document.getElementById('booksGrid')) renderBooks();
  if (document.getElementById('faqList')) renderFAQ();
  if (document.getElementById('dailyDate')) initDailyQuestion();

  // Init Lucide icons
  if (window.lucide) lucide.createIcons();

  // Scroll animations
  setTimeout(initScrollAnimations, 100);

  // Auth
  checkAuth();

  // KaTeX (after a small delay to ensure DOM is ready)
  document.addEventListener('katex:ready', renderMath);
  window.addEventListener('load', () => {
    if (window.renderMathInElement) renderMath();
  });
});

// Polyfill renderFormulas alias
function renderFormulas() {
  // initial call handled by showFormulas('qm')
}
