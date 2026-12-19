/**
 * Physics Academy — Full-Length Mock Test Series 2026-2027 Shared Platform Module
 * Completely isolated from Test Series (pa_ts_*) and Online Exam papers.
 * Manages 5 official FREE INR Mock Test packages (5 × 10 = 50 Full-Length Mock Tests),
 * section-specific attempt caps, server-verified enrollments, MCQ/MSQ/NAT evaluation,
 * and dynamic student metrics computed strictly from real submitted attempts.
 */
(function (global) {
  'use strict';

  const STORAGE_KEYS = {
    packages: 'pa_mt_packages_v1',
    slots: 'pa_mt_slots_v1',
    questions: 'pa_mt_questions_v1',
    keys: 'pa_mt_keys_v1',
    enrollments: 'pa_mt_enrollments_v1',
    payments: 'pa_mt_payments_v1',
    attempts: 'pa_mt_attempts_v1',
    liveAttemptPrefix: 'pa_mt_live_'
  };

  const JAM_PKG_SLUG = 'iit-jam-physics-mock-2027';
  const jamMemoryState = {
    manifestLoaded: false,
    manifestPromise: null,
    slotsMeta: {},
    questionsBySlot: {},
    slotPromises: {}
  };

  function isJamMockSlot(slotId) {
    return String(slotId || '').startsWith(JAM_PKG_SLUG + '__');
  }

  // Purge any previously cached IIT JAM questions or keys from localStorage
  function scrubLegacyJamStorage() {
    try {
      [STORAGE_KEYS.questions, STORAGE_KEYS.keys].forEach((k) => {
        const raw = localStorage.getItem(k);
        if (!raw) return;
        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== 'object') return;
        let touched = false;
        Object.keys(parsed).forEach((slotKey) => {
          if (isJamMockSlot(slotKey)) {
            delete parsed[slotKey];
            touched = true;
          }
        });
        if (touched) localStorage.setItem(k, JSON.stringify(parsed));
      });
    } catch (e) {}
  }

  const COMMON_MOCK_FEATURES = [
    'Full-Length Examination Simulation',
    'Real CBT-Based Examination Experience',
    'High-Quality Original Questions',
    'Previous-Year Examination Pattern-Based Questions',
    'Comprehensive Syllabus Practice',
    'Detailed Mathematical Solutions',
    'Conceptual Explanations',
    'Examination-Oriented Difficulty',
    'Actual Examination-Style Question Navigation',
    'Section-Wise Examination Rules',
    'Real-Time Countdown Timer',
    'Positive and Negative Marking',
    'Instant Results',
    'Detailed Answer Review',
    'Overall Performance Analysis',
    'Subject-Wise Performance Analysis',
    'Topic-Wise Performance Analysis',
    'Accuracy Analysis',
    'Speed Analysis',
    'Time Management Analysis',
    'Strong and Weak Topic Identification',
    'Examination Strategy Improvement',
    'Previous Attempt History',
    'Reattempt Facility',
    'Progress Tracking (Mobile, Tablet & Desktop)'
  ];

  const DEFAULT_MOCK_PACKAGES = [
    {
      slug: 'csir-net-physics-mock-dec-2026',
      title: 'CSIR NET Physics December 2026',
      subtitle: 'Physical Sciences – Full-Length Mock Test Series',
      examination: 'CSIR-UGC NET',
      examFilter: 'CSIR NET Physics',
      subject: 'Physical Sciences',
      session: 'December 2026',
      totalTests: 10,
      priceInr: 69,
      mode: 'Online CBT',
      sectionsLabel: 'Part A, Part B and Part C',
      coverage: 'Complete Physical Sciences syllabus',
      difficulty: 'Actual examination-oriented',
      questionPattern: 'CSIR NET examination pattern',
      questionTypes: 'MCQ (Part A, Part B & Part C)',
      validity: 'Until the December 2026 examination, subject to administrator configuration',
      isAptitudePackage: false,
      combinedTestSeriesSlug: null,
      themeKey: 'navy-royal-gold',
      posterGradient: 'linear-gradient(135deg, #0F172A 0%, #1D4ED8 60%, #B45309 100%)',
      accentColor: '#1D4ED8',
      goldColor: '#F59E0B',
      badgeBg: 'rgba(245, 158, 11, 0.2)',
      equationPreview: '$\\hat{H}\\psi=E\\psi$',
      defaultDurationMin: 180,
      defaultPositiveMarks: 3.5,
      defaultNegativeMarks: 0.875,
      defaultSections: [
        { name: 'Part A', maxAttemptableQuestions: 15, positiveMarks: 2, negativeMarks: 0.5 },
        { name: 'Part B', maxAttemptableQuestions: 20, positiveMarks: 3.5, negativeMarks: 0.875 },
        { name: 'Part C', maxAttemptableQuestions: 20, positiveMarks: 5, negativeMarks: 1.25 }
      ],
      features: [
        '10 Full-Length Mock Tests',
        'Comprehensive Physical Sciences Practice',
        'Real CBT-Based Examination Simulation',
        'Detailed Solutions with Conceptual Explanations',
        'Complete Syllabus Coverage',
        'Section-Wise Performance Analysis',
        'Mathematical Problem-Solving Practice',
        'Examination Time Management',
        'JRF and Assistant Professor Examination Preparation'
      ],
      syllabus: [
        { unit: 'Part A – General Aptitude', details: 'Numerical ability, quantitative reasoning, probability, combinatorics, geometry, graphical analysis and scientific reasoning (configurable attempt limit e.g. 15 of 20).' },
        { unit: 'Part B & C – Mathematical Physics & Classical Mechanics', details: 'Matrices $\\det(A-\\lambda I)=0$, Fourier/Laplace transforms, complex residues, Euler-Lagrange $\\frac{d}{dt}\\left(\\frac{\\partial L}{\\partial\\dot{q}_i}\\right)-\\frac{\\partial L}{\\partial q_i}=0$, Hamiltonians, canonical transformations & special relativity.' },
        { unit: 'Part B & C – Quantum Mechanics & Electromagnetism', details: 'Schrödinger equation $\\hat{H}\\psi=E\\psi$, particle in a box $E_n=\\frac{n^2\\pi^2\\hbar^2}{2mL^2}$, $[\\hat{x},\\hat{p}_x]=i\\hbar$, $\\langle\\psi|\\hat{A}|\\psi\\rangle$, Maxwell equations $\\nabla\\cdot\\mathbf{E}=\\frac{\\rho}{\\varepsilon_0}$, radiation & boundary value problems.' },
        { unit: 'Part B & C – Statistical, Solid State, Nuclear, Atomic & Electronics', details: 'Partition function $Z=\\sum_i e^{-\\beta E_i}$, Bose/Fermi gases, crystal diffraction, semiconductors, op-amps, LS coupling & shell model.' }
      ]
    },
    {
      slug: 'csir-net-ga-mock-dec-2026',
      title: 'CSIR NET General Aptitude December 2026',
      subtitle: '25 Part A Mock Tests (All 25 Live)',
      examination: 'CSIR-UGC NET',
      examFilter: 'CSIR NET General Aptitude',
      subject: 'General Aptitude (Part A)',
      session: 'December 2026',
      totalTests: 25,
      priceInr: 69,
      mode: 'Online CBT',
      sectionsLabel: 'Part A – General Aptitude',
      coverage: 'Complete General Aptitude Part A syllabus',
      difficulty: 'Actual examination-oriented',
      questionPattern: 'CSIR NET Part A examination simulation (Attempt all 20 questions)',
      questionTypes: 'Single-correct MCQ (20 Questions · 40 Marks)',
      validity: 'Until the December 2026 examination, subject to administrator configuration',
      isAptitudePackage: true,
      combinedTestSeriesSlug: null,
      themeKey: 'cyan-teal-white',
      posterGradient: 'linear-gradient(135deg, #0E7490 0%, #0D9488 68%, #14B8A6 100%)',
      accentColor: '#0891B2',
      goldColor: '#FFFFFF',
      badgeBg: 'rgba(255, 255, 255, 0.22)',
      equationPreview: '$P(A|B)=\\frac{P(A\\cap B)}{P(B)}$',
      defaultDurationMin: 30,
      defaultPositiveMarks: 2,
      defaultNegativeMarks: 0.5,
      defaultSections: [
        { name: 'Part A – General Aptitude', maxAttemptableQuestions: 20, positiveMarks: 2, negativeMarks: 0.5 }
      ],
      features: [
        '25 Complete Part A Mock Tests (All 25 Live)',
        'Numerical Ability',
        'Quantitative Aptitude',
        'Logical and Analytical Reasoning',
        'Data Interpretation',
        'Graphical Analysis',
        'Scientific Reasoning',
        'Detailed Stepwise Solutions',
        'Speed and Accuracy Improvement',
        'Real-Time Performance Analysis'
      ],
      syllabus: [
        { unit: 'Numerical Ability & Quantitative Aptitude', details: 'Number systems, percentages, averages, ratios, logarithms, progressions $\\sum_{k=1}^n k^p$, speed-distance-time and work-rate models.' },
        { unit: 'Logical, Analytical & Scientific Reasoning', details: 'Series completion, deductive arrangements, experimental graph interpretation, scaling laws and order-of-magnitude estimation.' },
        { unit: 'Probability, Combinatorics & Mensuration', details: 'Permutations $n!/(n-r)!$, combinations $\\binom{n}{r}$, probability distributions, areas, volumes and geometric similarity.' }
      ]
    },
    {
      slug: 'tifr-physics-mock-2027',
      title: 'TIFR Physics 2027',
      subtitle: '10 Full-Length Mock Tests (All 10 Live)',
      examination: 'TIFR GS Physics',
      examFilter: 'TIFR Physics',
      subject: 'Physics',
      session: '2027',
      totalTests: 10,
      priceInr: 69,
      mode: 'Online CBT Simulation',
      sectionsLabel: 'Section A (25 Qs: +3/−1) & Section B (15 Qs: +5/0)',
      coverage: 'Complete relevant TIFR Physics syllabus',
      difficulty: 'Conceptual and Advanced',
      questionPattern: 'TIFR GS conceptual & analytical pattern',
      questionTypes: 'Single-correct MCQ (40 Questions · 150 Marks)',
      validity: 'Until the TIFR GS 2027 examination, subject to administrator configuration',
      isAptitudePackage: false,
      combinedTestSeriesSlug: null,
      themeKey: 'indigo-violet-deep',
      posterGradient: 'linear-gradient(135deg, #1E1B4B 0%, #3730A3 52%, #7C3AED 100%)',
      accentColor: '#4338CA',
      goldColor: '#C4B5FD',
      badgeBg: 'rgba(196, 181, 253, 0.22)',
      equationPreview: '$[\\hat{x},\\hat{p}_x]=i\\hbar$',
      defaultDurationMin: 180,
      defaultPositiveMarks: 3,
      defaultNegativeMarks: 1,
      defaultSections: [
        { name: 'Section A', maxAttemptableQuestions: 0, positiveMarks: 3, negativeMarks: 1 },
        { name: 'Section B', maxAttemptableQuestions: 0, positiveMarks: 5, negativeMarks: 0 }
      ],
      features: [
        '10 Full-Length Mock Tests',
        'Advanced Conceptual Physics Questions',
        'Mathematical Problem-Solving',
        'Previous-Year Pattern-Based Original Questions',
        'Comprehensive Physics Practice',
        'Real Examination Simulation',
        'Detailed Mathematical Solutions',
        'Conceptual Explanations',
        'Accuracy and Time Management Analysis'
      ],
      syllabus: [
        { unit: 'Classical, Continuum & General Physics', details: 'Lagrangian/Hamiltonian dynamics, small oscillations, non-inertial frames, fluid mechanics, dimensional analysis & physical limits.' },
        { unit: 'Quantum & Mathematical Physics', details: 'Bra-ket formalism $\\langle\\psi|\\hat{A}|\\psi\\rangle$, commutators $[\\hat{x},\\hat{p}_x]=i\\hbar$, stationary states $E_n=\\frac{n^2\\pi^2\\hbar^2}{2mL^2}$, perturbation, contour integration & asymptotic behavior.' },
        { unit: 'Electromagnetism, Statistical & Experimental Physics', details: 'Boundary value electrostatics, $\\nabla\\cdot\\mathbf{E}=\\frac{\\rho}{\\varepsilon_0}$, EM wave propagation, partition functions $Z=\\sum_i e^{-\\beta E_i}$, optics, instrumentation & error analysis.' }
      ]
    },
    {
      slug: 'jest-physics-mock-2027',
      title: 'JEST Physics 2027',
      subtitle: '10 Full-Length Mock Tests',
      examination: 'JEST Physics',
      examFilter: 'JEST Physics',
      subject: 'Physics',
      session: '2027',
      totalTests: 10,
      priceInr: 69,
      mode: 'Online CBT Simulation',
      sectionsLabel: 'Section A (1-Mark MCQ), Section B (3-Mark MCQ) & Section C (3-Mark NAT)',
      coverage: 'Complete JEST Physics syllabus',
      difficulty: 'Conceptual and Advanced',
      questionPattern: 'JEST Physics MCQ & NAT pattern',
      questionTypes: 'MCQ & Numerical Answer Type (50 Questions · 100 Marks)',
      validity: 'Until the JEST 2027 examination, subject to administrator configuration',
      isAptitudePackage: false,
      combinedTestSeriesSlug: null,
      themeKey: 'teal-emerald-deep',
      posterGradient: 'linear-gradient(135deg, #064E3B 0%, #047857 52%, #10B981 100%)',
      accentColor: '#059669',
      goldColor: '#A7F3D0',
      badgeBg: 'rgba(167, 243, 208, 0.22)',
      equationPreview: '$\\hat{H}|\\psi\\rangle=E|\\psi\\rangle$',
      defaultDurationMin: 180,
      defaultPositiveMarks: 1,
      defaultNegativeMarks: 0.3333,
      defaultSections: [
        { name: 'Section A', maxAttemptableQuestions: 0, positiveMarks: 1, negativeMarks: 0.3333 },
        { name: 'Section B', maxAttemptableQuestions: 0, positiveMarks: 3, negativeMarks: 1 },
        { name: 'Section C', maxAttemptableQuestions: 0, positiveMarks: 3, negativeMarks: 0 }
      ],
      features: [
        '10 Full-Length Mock Tests',
        'Advanced Conceptual & Analytical Physics Questions',
        'JEST Previous-Year Pattern-Based Original Questions',
        'Real Examination CBT Simulation',
        'Detailed Mathematical Solutions',
        'Accuracy and Time Management Analysis'
      ],
      syllabus: [
        { unit: 'Mathematical Methods & Classical Mechanics', details: 'Vector calculus, differential equations, complex analysis, matrices, Lagrangian & Hamiltonian dynamics, central force motion & small oscillations.' },
        { unit: 'Quantum Mechanics & Electromagnetism', details: 'Schrödinger equation, angular momentum, perturbation theory, electrostatics, magnetostatics, Maxwell equations & electromagnetic waves.' },
        { unit: 'Thermodynamics, Statistical, Electronics & Modern Physics', details: 'Laws of thermodynamics, ensembles, partition functions, semiconductor devices, op-amps, atomic, nuclear & condensed matter physics.' }
      ]
    },
    {
      slug: 'gate-ga-mock-2027',
      title: 'GATE General Aptitude 2027',
      subtitle: 'Full-Length General Aptitude Mock Test Series',
      examination: 'GATE',
      examFilter: 'GATE General Aptitude',
      subject: 'General Aptitude',
      session: '2027',
      totalTests: 20,
      priceInr: 69,
      mode: 'Online CBT',
      sectionsLabel: '1-Mark & 2-Mark General Aptitude Sections',
      coverage: 'Complete GATE General Aptitude syllabus',
      difficulty: 'Actual examination-oriented',
      questionPattern: 'GATE 1-mark & 2-mark pattern',
      questionTypes: 'MCQ (1-Mark & 2-Mark)',
      validity: 'Until the GATE 2027 examination, subject to administrator configuration',
      isAptitudePackage: true,
      combinedTestSeriesSlug: null,
      themeKey: 'amber-orange-navy',
      posterGradient: 'linear-gradient(135deg, #0F172A 0%, #C2410C 55%, #F59E0B 100%)',
      accentColor: '#EA580C',
      goldColor: '#FDE68A',
      badgeBg: 'rgba(251, 191, 36, 0.22)',
      equationPreview: '$\\sigma=\\sqrt{\\frac{1}{N}\\sum(x_i-\\bar{x})^2}$',
      defaultDurationMin: 25,
      defaultPositiveMarks: 1,
      defaultNegativeMarks: 0.3333,
      defaultSections: [
        { name: 'GA Section 1 (1-Mark)', maxAttemptableQuestions: 0, positiveMarks: 1, negativeMarks: 0.3333 },
        { name: 'GA Section 2 (2-Mark)', maxAttemptableQuestions: 0, positiveMarks: 2, negativeMarks: 0.6667 }
      ],
      features: [
        '20 GATE General Aptitude Mock Tests (All 20 Live)',
        'Verbal Aptitude',
        'Quantitative Aptitude',
        'Analytical Aptitude',
        'Spatial Aptitude',
        'Logical Reasoning',
        'Data Interpretation',
        'Detailed Mathematical Solutions',
        'Examination-Oriented Questions',
        'Speed and Accuracy Analysis'
      ],
      syllabus: [
        { unit: 'Verbal & Analytical Aptitude', details: 'English grammar, contextual vocabulary, comprehension, deductive/inductive reasoning and numerical analogies.' },
        { unit: 'Quantitative Aptitude & Data Interpretation', details: 'Percentages, exponents, series, geometry, probability, statistics and tabular/graphical plot interpretation.' },
        { unit: 'Spatial Aptitude', details: 'Paper folding, paper cutting, mirroring, rotations and 2D/3D shape transformation reasoning.' }
      ]
    },
    {
      slug: 'iit-jam-physics-mock-2027',
      title: 'IIT JAM Physics 2027',
      subtitle: 'Full-Length Physics Mock Test Series',
      examination: 'IIT JAM',
      examFilter: 'IIT JAM Physics',
      subject: 'Physics',
      session: '2027',
      totalTests: 10,
      priceInr: 69,
      mode: 'Online CBT',
      sectionsLabel: 'Section A (MCQ), Section B (MSQ) & Section C (NAT)',
      coverage: 'Complete relevant IIT JAM Physics syllabus',
      difficulty: 'Actual examination-oriented',
      questionPattern: 'IIT JAM 3-section MCQ / MSQ / NAT pattern',
      questionTypes: 'MCQ, MSQ and NAT',
      validity: 'Until the IIT JAM 2027 examination, subject to administrator configuration',
      isAptitudePackage: false,
      combinedTestSeriesSlug: null,
      themeKey: 'emerald-teal-blue',
      posterGradient: 'linear-gradient(135deg, #065F46 0%, #0D9488 50%, #1D4ED8 100%)',
      accentColor: '#059669',
      goldColor: '#A7F3D0',
      badgeBg: 'rgba(167, 243, 208, 0.22)',
      equationPreview: '$\\nabla\\cdot\\mathbf{E}=\\frac{\\rho}{\\varepsilon_0}$',
      defaultDurationMin: 180,
      defaultPositiveMarks: 1,
      defaultNegativeMarks: 0.3333,
      defaultSections: [
        { name: 'Section A – MCQ', maxAttemptableQuestions: 0, positiveMarks: 2, negativeMarks: 0.6667 },
        { name: 'Section B – MSQ', maxAttemptableQuestions: 0, positiveMarks: 2, negativeMarks: 0 },
        { name: 'Section C – NAT', maxAttemptableQuestions: 0, positiveMarks: 2, negativeMarks: 0 }
      ],
      features: [
        '10 Full-Length Mock Tests',
        'Complete Physics Syllabus Coverage',
        'MCQ, MSQ and NAT Questions',
        'Real CBT Examination Simulation',
        'Detailed Mathematical Solutions',
        'Concept-Based Explanations',
        'Previous-Year Pattern-Based Original Questions',
        'Section-Wise Performance Analysis',
        'Examination Strategy Improvement'
      ],
      syllabus: [
        { unit: 'Mathematical Methods & Mechanics', details: 'Vector calculus, Jacobians, differential equations, matrices, central force orbits, rigid body rotation, elasticity & fluids.' },
        { unit: 'Oscillations, Waves, Optics & Electricity', details: 'SHM, resonance, interference, diffraction, polarization, electrostatics $\\nabla\\cdot\\mathbf{E}=\\frac{\\rho}{\\varepsilon_0}$, magnetostatics & AC circuits.' },
        { unit: 'Thermodynamics, Modern Physics & Electronics', details: 'Carnot engine, Maxwell relations, quantum mechanics $E_n=\\frac{n^2\\pi^2\\hbar^2}{2mL^2}$, crystal structure, diodes, BJT, op-amps & logic gates.' }
      ]
    }
  ];

  // Reuse safe helpers from TestSeriesManager with graceful standalone fallback
  function base() {
    return global.TestSeriesManager || {};
  }

  function escapeHtml(str) {
    return base().escapeHtml ? base().escapeHtml(str) : String(str == null ? '' : str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function sanitizeAssetUrl(url) {
    return base().sanitizeAssetUrl ? base().sanitizeAssetUrl(url) : '';
  }

  function formatMathHtml(text) {
    return base().formatMathHtml ? base().formatMathHtml(text) : escapeHtml(text);
  }

  function renderMathInContainer(el) {
    if (base().renderMathInContainer) base().renderMathInContainer(el);
    else if (typeof global.renderMath === 'function') global.renderMath(el || document.body);
  }

  function readJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return parsed !== null && parsed !== undefined ? parsed : fallback;
    } catch (e) { return fallback; }
  }

  function writeJson(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); return true; } catch (e) { return false; }
  }

  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  function slotTitleFor(pkg, slotNum) {
    const pad = String(slotNum).padStart(2, '0');
    if (pkg.slug === 'gate-ga-mock-2027') return `GATE GA Mock Test ${pad}`;
    return pkg.isAptitudePackage ? `General Aptitude Mock Test ${pad}` : `Full-Length Mock Test ${pad}`;
  }

  function createDefaultMockSlots(pkg) {
    const out = [];
    const total = Number(pkg.totalTests || 10);
    for (let i = 1; i <= total; i++) {
      const pad = String(i).padStart(2, '0');
      out.push({
        id: `${pkg.slug}__mock-${pad}`,
        packageSlug: pkg.slug,
        slotNumber: i,
        title: slotTitleFor(pkg, i),
        sections: clone(pkg.defaultSections || [{ name: 'Physics', maxAttemptableQuestions: 0, positiveMarks: 4, negativeMarks: 1 }]),
        durationMinutes: pkg.defaultDurationMin || 180,
        maxMarks: 0,
        positiveMarks: pkg.defaultPositiveMarks !== undefined ? pkg.defaultPositiveMarks : 3.5,
        negativeMarks: pkg.defaultNegativeMarks !== undefined ? pkg.defaultNegativeMarks : 0.875,
        difficulty: pkg.difficulty || 'Actual examination-oriented',
        attemptLimit: 3,
        status: 'coming_soon', // 'coming_soon' | 'scheduled' | 'draft' | 'published'
        scheduledAt: '',
        publishedAt: '',
        instructions: '',
        updatedAt: null
      });
    }
    return out;
  }

  function loadPackages() {
    const stored = readJson(STORAGE_KEYS.packages, null);
    if (!Array.isArray(stored) || stored.length === 0) {
      const seeded = clone(DEFAULT_MOCK_PACKAGES);
      writeJson(STORAGE_KEYS.packages, seeded);
      return seeded;
    }
    const map = {};
    DEFAULT_MOCK_PACKAGES.forEach((p) => { map[p.slug] = clone(p); });
    stored.forEach((p) => {
      if (p && p.slug) {
        const def = map[p.slug];
        const merged = Object.assign({}, def || {}, p);
        if (def) {
          // Always preserve authoritative server-aligned pricing from DEFAULT_MOCK_PACKAGES
          merged.priceInr = def.priceInr;
        }
        if (def && Number(def.totalTests || 0) > Number(p.totalTests || 0)) {
          merged.totalTests = def.totalTests;
          merged.subtitle = def.subtitle;
          merged.questionPattern = def.questionPattern;
          merged.questionTypes = def.questionTypes;
          merged.defaultSections = clone(def.defaultSections);
          merged.features = clone(def.features);
        }
        map[p.slug] = merged;
      }
    });
    return Object.values(map);
  }

  function savePackage(pkgUpdate) {
    if (!pkgUpdate || !pkgUpdate.slug) return null;
    const list = loadPackages();
    const idx = list.findIndex((p) => p.slug === pkgUpdate.slug);
    const merged = idx >= 0
      ? Object.assign({}, list[idx], pkgUpdate)
      : Object.assign({
          subtitle: 'Full-Length Mock Test Series',
          totalTests: 10,
          priceInr: 69,
          mode: 'Online CBT',
          isAptitudePackage: false,
          combinedTestSeriesSlug: null,
          themeKey: 'navy-royal-gold',
          posterGradient: 'linear-gradient(135deg, #0F172A, #1D4ED8, #B45309)',
          accentColor: '#1D4ED8',
          goldColor: '#F59E0B',
          badgeBg: 'rgba(245,158,11,0.2)',
          equationPreview: '$\\hat{H}\\psi=E\\psi$',
          features: [],
          syllabus: []
        }, pkgUpdate);
    if (idx >= 0) list[idx] = merged;
    else list.push(merged);
    writeJson(STORAGE_KEYS.packages, list);
    getSlotsForPackage(merged.slug);
    return merged;
  }

  function getPackageBySlug(slug) {
    return loadPackages().find((p) => p.slug === slug) || null;
  }

  function loadAllSlots() {
    const pkgs = loadPackages();
    const stored = readJson(STORAGE_KEYS.slots, {});
    let dirty = false;
    pkgs.forEach((pkg) => {
      if (!Array.isArray(stored[pkg.slug]) || stored[pkg.slug].length === 0) {
        stored[pkg.slug] = createDefaultMockSlots(pkg);
        dirty = true;
      } else {
        const existingMap = {};
        stored[pkg.slug].forEach((s) => { existingMap[Number(s.slotNumber)] = s; });
        const normalized = [];
        for (let i = 1; i <= Number(pkg.totalTests || 10); i++) {
          const pad = String(i).padStart(2, '0');
          normalized.push(existingMap[i] || {
            id: `${pkg.slug}__mock-${pad}`,
            packageSlug: pkg.slug,
            slotNumber: i,
            title: slotTitleFor(pkg, i),
            sections: clone(pkg.defaultSections || []),
            durationMinutes: pkg.defaultDurationMin || 180,
            maxMarks: 0,
            positiveMarks: pkg.defaultPositiveMarks !== undefined ? pkg.defaultPositiveMarks : 3.5,
            negativeMarks: pkg.defaultNegativeMarks !== undefined ? pkg.defaultNegativeMarks : 0.875,
            difficulty: pkg.difficulty || 'Actual examination-oriented',
            attemptLimit: 3,
            status: 'coming_soon',
            scheduledAt: '',
            publishedAt: '',
            instructions: ''
          });
        }
        if (normalized.length !== stored[pkg.slug].length) dirty = true;
        stored[pkg.slug] = normalized;
      }
    });
    if (dirty) writeJson(STORAGE_KEYS.slots, stored);
    seedPreloadedMockTests(stored);
    applyJamManifestToSlots(stored);
    return stored;
  }

  function applyJamManifestToSlots(slotsMap) {
    const jamSlots = slotsMap[JAM_PKG_SLUG];
    if (!Array.isArray(jamSlots) || jamSlots.length === 0) return false;
    let updated = false;
    for (let i = 0; i < jamSlots.length; i++) {
      const s = jamSlots[i];
      const meta = jamMemoryState.slotsMeta[s.id];
      const targetTitle = meta ? meta.title : `Mock Test ${String(s.slotNumber || i + 1).padStart(2, '0')}`;
      const targetDur = meta ? Number(meta.durationMinutes || 180) : 180;
      const targetMax = meta ? Number(meta.maxMarks || 100) : 100;
      const targetSecs = meta && Array.isArray(meta.sections) ? clone(meta.sections) : [
        { name: 'Section A – MCQ', questionCount: 30, attemptLimit: 30, maxMarks: 50 },
        { name: 'Section B – MSQ', questionCount: 10, attemptLimit: 10, maxMarks: 20 },
        { name: 'Section C – NAT', questionCount: 20, attemptLimit: 20, maxMarks: 30 }
      ];
      if (s.status !== 'published' || Number(s.maxMarks) !== targetMax || Number(s.durationMinutes) !== targetDur || s.title !== targetTitle || !s.file) {
        jamSlots[i] = Object.assign({}, s, {
          title: targetTitle,
          durationMinutes: targetDur,
          maxMarks: targetMax,
          positiveMarks: meta && meta.positiveMarks !== undefined ? meta.positiveMarks : 1,
          negativeMarks: meta && meta.negativeMarks !== undefined ? meta.negativeMarks : 0.3333,
          sections: targetSecs,
          status: (meta && meta.status) || 'published',
          publishedAt: (meta && meta.publishedAt) || s.publishedAt || '2026-12-08',
          questionCount: meta ? Number(meta.questionCount || 60) : 60,
          file: (meta && meta.file) || `data/iit-jam-physics-mock-${String(s.slotNumber || i + 1).padStart(2, '0')}.json`
        });
        updated = true;
      }
    }
    if (updated) writeJson(STORAGE_KEYS.slots, slotsMap);
    return updated;
  }

  async function ensureJamMockTestsLoaded() {
    if (jamMemoryState.manifestLoaded) return jamMemoryState.slotsMeta;
    if (jamMemoryState.manifestPromise) return jamMemoryState.manifestPromise;
    jamMemoryState.manifestPromise = (async () => {
      try {
        const res = await fetch('data/iit-jam-physics-mock-2027.json', { cache: 'no-store' });
        if (!res.ok) throw new Error('Failed to load IIT JAM manifest');
        const doc = await res.json();
        const tests = Array.isArray(doc && doc.tests) ? doc.tests : [];
        tests.forEach((t) => {
          if (t && t.slotId) jamMemoryState.slotsMeta[t.slotId] = t;
        });
        jamMemoryState.manifestLoaded = true;
        const stored = readJson(STORAGE_KEYS.slots, {});
        if (stored[JAM_PKG_SLUG]) applyJamManifestToSlots(stored);
      } catch (e) {
        console.warn('Could not load IIT JAM manifest JSON:', e);
      } finally {
        jamMemoryState.manifestPromise = null;
      }
      return jamMemoryState.slotsMeta;
    })();
    return jamMemoryState.manifestPromise;
  }

  async function ensureSlotLoaded(slotId) {
    if (!isJamMockSlot(slotId)) return getStudentMockQuestions(slotId);
    if (Array.isArray(jamMemoryState.questionsBySlot[slotId]) && jamMemoryState.questionsBySlot[slotId].length > 0) {
      return getStudentMockQuestions(slotId);
    }
    if (jamMemoryState.slotPromises[slotId]) return jamMemoryState.slotPromises[slotId];
    jamMemoryState.slotPromises[slotId] = (async () => {
      await ensureJamMockTestsLoaded();
      const meta = jamMemoryState.slotsMeta[slotId];
      const match = String(slotId).match(/mock-(\d+)$/);
      const pad = match ? match[1].padStart(2, '0') : '01';
      const fileUrl = (meta && meta.file) ? meta.file : `data/iit-jam-physics-mock-${pad}.json`;
      const res = await fetch(fileUrl, { cache: 'no-store' });
      if (!res.ok) throw new Error(`Failed to fetch mock test JSON (${res.status})`);
      const doc = await res.json();
      const qs = Array.isArray(doc && doc.questions) ? doc.questions.map(stripKeyFields) : [];
      jamMemoryState.questionsBySlot[slotId] = qs;
      return getStudentMockQuestions(slotId);
    })();
    try {
      return await jamMemoryState.slotPromises[slotId];
    } finally {
      delete jamMemoryState.slotPromises[slotId];
    }
  }

  const MT_ADMIN_EDITED_KEY = 'pa_mt_admin_edited_slots_v1';
  const mtMemorySeed = {
    built: false,
    questions: {},
    keys: {},
    slots: {}
  };

  function getMtAdminEditedSet() {
    const arr = readJson(MT_ADMIN_EDITED_KEY, []);
    return new Set(Array.isArray(arr) ? arr : []);
  }

  function markMtSlotAdminEdited(slotId) {
    if (!slotId) return;
    const set = getMtAdminEditedSet();
    set.add(slotId);
    writeJson(MT_ADMIN_EDITED_KEY, Array.from(set));
  }

  function buildMtMemorySeed() {
    const datasets = [
      { data: global.GATE_GA_MOCK_TESTS_DATA, pkgSlug: 'gate-ga-mock-2027', defaultDur: 25, defaultMax: 15, defaultPos: 1, defaultNeg: 0.3333 },
      { data: global.CSIR_GA_MOCK_TESTS_DATA, pkgSlug: 'csir-net-ga-mock-dec-2026', defaultDur: 30, defaultMax: 40, defaultPos: 2, defaultNeg: 0.5 },
      { data: global.CSIR_PHYSICS_MOCK_TESTS_DATA, pkgSlug: 'csir-net-physics-mock-dec-2026', defaultDur: 180, defaultMax: 200, defaultPos: 2, defaultNeg: 0.5 },
      { data: global.TIFR_PHYSICS_MOCK_TESTS_DATA, pkgSlug: 'tifr-physics-mock-2027', defaultDur: 180, defaultMax: 150, defaultPos: 3, defaultNeg: 1 },
      { data: global.JEST_PHYSICS_MOCK_TESTS_DATA, pkgSlug: 'jest-physics-mock-2027', defaultDur: 180, defaultMax: 100, defaultPos: 1, defaultNeg: 0.3333 }
    ];
    let count = 0;
    datasets.forEach((ds) => {
      const pre = ds.data;
      if (!pre || typeof pre !== 'object') return;
      Object.keys(pre).forEach((slotId) => {
        const def = pre[slotId];
        if (!def || !Array.isArray(def.questions) || def.questions.length === 0) return;
        const qArr = [];
        const kObj = {};
        def.questions.forEach((item) => {
          const qNum = item.number !== undefined ? item.number : item.questionNumber;
          const qId = `${slotId}__q${qNum}`;
          const rawPos = item.marks !== undefined ? item.marks : (item.positiveMarks !== undefined ? item.positiveMarks : 1);
          const rawNeg = item.negMarks !== undefined ? item.negMarks : (item.negativeMarks !== undefined ? item.negativeMarks : 0);
          const posNum = Number(rawPos);
          const negNum = typeof rawNeg === 'string' && rawNeg.includes('/') ? (Number(rawNeg.split('/')[0]) / Number(rawNeg.split('/')[1])) : Number(rawNeg);
          const safePos = Number.isFinite(posNum) ? posNum : 0;
          const safeNeg = Number.isFinite(negNum) ? negNum : 0;
          qArr.push({
            id: qId,
            number: qNum,
            section: item.section,
            part: item.section,
            subj: item.subject || 'Physics',
            topic: item.topic || 'Physics',
            type: item.type || 'MCQ',
            difficulty: item.difficulty || 'Moderate',
            marks: safePos,
            negMarks: safeNeg,
            marksDisplay: `+${safePos.toFixed(2)} / -${safeNeg.toFixed(2)}`,
            question: item.question || item.questionText || '',
            options: item.options,
            inputUnitLabel: '',
            questionDiagramUrl: ''
          });
          kObj[qId] = {
            correctIndex: item.correctIndex !== undefined ? item.correctIndex : (typeof item.correctOption === 'string' ? ['A','B','C','D'].indexOf(item.correctOption.toUpperCase()) : -1),
            conceptualExplanation: item.conceptualExplanation || '',
            relevantFormulas: item.relevantFormulas || '',
            stepwiseSolution: item.stepwiseSolution || '',
            solutionDiagramUrl: ''
          };
        });
        mtMemorySeed.questions[slotId] = qArr;
        mtMemorySeed.keys[slotId] = kObj;
        mtMemorySeed.slots[slotId] = {
          pkgSlug: ds.pkgSlug,
          title: def.title,
          durationMinutes: def.durationMinutes || ds.defaultDur,
          maxMarks: def.maxMarks || ds.defaultMax,
          positiveMarks: def.positiveMarks !== undefined ? def.positiveMarks : ds.defaultPos,
          negativeMarks: def.negativeMarks !== undefined ? def.negativeMarks : ds.defaultNeg,
          sections: def.sections,
          status: def.status || 'published',
          publishedAt: def.publishedAt || '2026-12-02'
        };
        count++;
      });
    });
    if (count > 0) mtMemorySeed.built = true;
  }

  function loadAllMtQuestionsMerged() {
    if (!mtMemorySeed.built) buildMtMemorySeed();
    const local = readJson(STORAGE_KEYS.questions, {});
    return Object.assign({}, mtMemorySeed.questions, local);
  }

  function loadAllMtKeysMerged() {
    if (!mtMemorySeed.built) buildMtMemorySeed();
    const local = readJson(STORAGE_KEYS.keys, {});
    return Object.assign({}, mtMemorySeed.keys, local);
  }

  function seedPreloadedMockTests(slotsMap) {
    if (!mtMemorySeed.built) buildMtMemorySeed();
    const adminEdited = getMtAdminEditedSet();
    let changedSlots = false;

    Object.keys(mtMemorySeed.slots).forEach((slotId) => {
      if (adminEdited.has(slotId)) return;
      const meta = mtMemorySeed.slots[slotId];
      const slotList = slotsMap[meta.pkgSlug] || [];
      const sIdx = slotList.findIndex((s) => s.id === slotId);
      if (sIdx >= 0) {
        const cur = slotList[sIdx];
        if (cur.status !== meta.status || cur.maxMarks !== meta.maxMarks || cur.title !== (meta.title || cur.title)) {
          slotList[sIdx] = Object.assign({}, cur, {
            title: meta.title || cur.title,
            durationMinutes: meta.durationMinutes,
            maxMarks: meta.maxMarks,
            positiveMarks: meta.positiveMarks,
            negativeMarks: meta.negativeMarks,
            sections: meta.sections || cur.sections,
            status: meta.status,
            publishedAt: meta.publishedAt
          });
          changedSlots = true;
        }
      }
    });

    // Free redundant built-in mock test blobs from localStorage (preserves purchases, attempts, & admin edits)
    const MT_SEED_VER = '2026-12-19-mt-v2';
    if (mtMemorySeed.built && localStorage.getItem('pa_mt_seed_version') !== MT_SEED_VER) {
      const rawQ = readJson(STORAGE_KEYS.questions, {});
      const rawK = readJson(STORAGE_KEYS.keys, {});
      let pruned = false;
      Object.keys(mtMemorySeed.questions).forEach((slotId) => {
        if (adminEdited.has(slotId)) return;
        if (Object.prototype.hasOwnProperty.call(rawQ, slotId)) { delete rawQ[slotId]; pruned = true; }
        if (Object.prototype.hasOwnProperty.call(rawK, slotId)) { delete rawK[slotId]; pruned = true; }
      });
      if (pruned) {
        writeJson(STORAGE_KEYS.questions, rawQ);
        writeJson(STORAGE_KEYS.keys, rawK);
      }
      try { localStorage.setItem('pa_mt_seed_version', MT_SEED_VER); } catch (e) {}
    }

    if (changedSlots) writeJson(STORAGE_KEYS.slots, slotsMap);
  }

  function getSlotsForPackage(slug) {
    return clone(loadAllSlots()[slug] || []);
  }

  function getSlotById(slotId) {
    if (!slotId) return null;
    const all = loadAllSlots();
    for (const slug of Object.keys(all)) {
      const hit = (all[slug] || []).find((s) => s.id === slotId);
      if (hit) return clone(hit);
    }
    return null;
  }

  function saveSlotConfig(slotId, patch) {
    const all = loadAllSlots();
    for (const slug of Object.keys(all)) {
      const idx = all[slug].findIndex((s) => s.id === slotId);
      if (idx >= 0) {
        const prev = all[slug][idx];
        const nextStatus = patch.status || prev.status;
        const pubAt = nextStatus === 'published'
          ? (patch.publishedAt || prev.publishedAt || new Date().toLocaleDateString('en-IN'))
          : (patch.publishedAt !== undefined ? patch.publishedAt : prev.publishedAt);
        all[slug][idx] = Object.assign({}, prev, patch, {
          publishedAt: pubAt,
          updatedAt: new Date().toISOString()
        });
        writeJson(STORAGE_KEYS.slots, all);
        return all[slug][idx];
      }
    }
    return null;
  }

  function getSlotQuestionCount(slotId) {
    if (isJamMockSlot(slotId)) {
      if (Array.isArray(jamMemoryState.questionsBySlot[slotId]) && jamMemoryState.questionsBySlot[slotId].length > 0) {
        return jamMemoryState.questionsBySlot[slotId].length;
      }
      const meta = jamMemoryState.slotsMeta[slotId];
      return meta ? Number(meta.questionCount || 60) : 60;
    }
    const qMap = loadAllMtQuestionsMerged();
    return Array.isArray(qMap[slotId]) ? qMap[slotId].length : 0;
  }

  // Computes authoritative maxMarks respects section attempt caps!
  function getSlotComputedMaxMarks(slot) {
    if (!slot) return 0;
    if (Number(slot.maxMarks) > 0) return Number(slot.maxMarks);
    const qMap = loadAllMtQuestionsMerged();
    const qs = Array.isArray(qMap[slot.id]) ? qMap[slot.id] : [];
    if (!qs.length) return 0;

    // Group questions by section to honor maxAttemptableQuestions caps if present
    const bySec = {};
    qs.forEach((q) => {
      const sName = q.section || q.part || 'Physics';
      if (!bySec[sName]) bySec[sName] = [];
      bySec[sName].push(Number(q.marks !== undefined ? q.marks : (slot.positiveMarks || 0)));
    });
    let sum = 0;
    Object.keys(bySec).forEach((sName) => {
      const secCfg = (slot.sections || []).find((x) => x.name === sName);
      const cap = secCfg && Number(secCfg.maxAttemptableQuestions) > 0 ? Number(secCfg.maxAttemptableQuestions) : bySec[sName].length;
      const topMarks = bySec[sName].slice().sort((a, b) => b - a).slice(0, cap);
      sum += topMarks.reduce((a, b) => a + b, 0);
    });
    return Number(sum.toFixed(2));
  }

  function stripKeyFields(q) {
    const copy = clone(q);
    delete copy.ans;
    delete copy.correctIndex;
    delete copy.correctIndices;
    delete copy.correctAnswer;
    delete copy.correctOption;
    delete copy.integerOnly;
    delete copy.tolerance;
    delete copy.rangeMin;
    delete copy.rangeMax;
    delete copy.conceptualExplanation;
    delete copy.relevantFormulas;
    delete copy.stepwiseSolution;
    delete copy.solutionDiagramUrl;
    return copy;
  }

  function getStudentMockQuestions(slotId) {
    if (isJamMockSlot(slotId)) {
      const qs = jamMemoryState.questionsBySlot[slotId];
      return (Array.isArray(qs) ? qs : []).map(stripKeyFields);
    }
    const allQ = loadAllMtQuestionsMerged();
    return (Array.isArray(allQ[slotId]) ? allQ[slotId] : []).map(stripKeyFields);
  }

  function getAdminSlotQuestionsWithKeys(slotId) {
    if (isJamMockSlot(slotId)) {
      return getStudentMockQuestions(slotId);
    }
    const allQ = loadAllMtQuestionsMerged();
    const allK = loadAllMtKeysMerged();
    const list = Array.isArray(allQ[slotId]) ? allQ[slotId] : [];
    const kMap = allK[slotId] || {};
    return list.map((q) => Object.assign({}, q, kMap[q.id] || {}));
  }

  function addOrUpdateMockQuestion(slotId, item) {
    if (!slotId || !item) return null;
    const allQ = loadAllMtQuestionsMerged();
    const allK = loadAllMtKeysMerged();
    const qArr = Array.isArray(allQ[slotId]) ? allQ[slotId] : [];
    const kObj = allK[slotId] || {};

    const num = Number(item.number || (qArr.length + 1));
    const qId = item.id || `${slotId}__q${num}`;
    const qType = ['MCQ', 'MSQ', 'NAT'].includes(String(item.type || 'MCQ').toUpperCase())
      ? String(item.type || 'MCQ').toUpperCase() : 'MCQ';

    const cleanQ = {
      id: qId,
      number: num,
      section: item.section || 'Physics',
      part: item.section || 'Physics',
      subj: item.subject || item.subj || 'Physics',
      topic: item.topic || item.subject || 'General Physics',
      type: qType,
      difficulty: item.difficulty || 'Moderate',
      marks: Number(item.marks !== undefined ? item.marks : 3.5),
      negMarks: Number(item.negMarks !== undefined ? item.negMarks : (qType === 'MCQ' ? 0.875 : 0)),
      question: String(item.question || '').trim(),
      options: qType === 'NAT' ? [] : (Array.isArray(item.options) ? item.options.slice(0, 4).map((o) => String(o || '').trim()) : ['', '', '', '']),
      inputUnitLabel: String(item.inputUnitLabel || item.unit || '').trim(),
      questionDiagramUrl: sanitizeAssetUrl(item.questionDiagramUrl || '')
    };
    cleanQ.marksDisplay = `+${cleanQ.marks.toFixed(2)} / -${cleanQ.negMarks.toFixed(3)}`;

    const cleanK = {
      correctIndex: qType === 'MCQ' ? Number(item.correctIndex !== undefined ? item.correctIndex : 0) : undefined,
      correctIndices: qType === 'MSQ' && Array.isArray(item.correctIndices) ? item.correctIndices.map(Number) : undefined,
      correctAnswer: qType === 'NAT' ? String(item.correctAnswer !== undefined ? item.correctAnswer : '').trim() : undefined,
      tolerance: qType === 'NAT' ? Number(item.tolerance !== undefined ? item.tolerance : 0.01) : undefined,
      rangeMin: qType === 'NAT' && item.rangeMin !== '' && item.rangeMin !== undefined ? Number(item.rangeMin) : undefined,
      rangeMax: qType === 'NAT' && item.rangeMax !== '' && item.rangeMax !== undefined ? Number(item.rangeMax) : undefined,
      conceptualExplanation: String(item.conceptualExplanation || '').trim(),
      relevantFormulas: String(item.relevantFormulas || '').trim(),
      stepwiseSolution: String(item.stepwiseSolution || '').trim(),
      solutionDiagramUrl: sanitizeAssetUrl(item.solutionDiagramUrl || '')
    };

    const existingIdx = qArr.findIndex((q) => q.id === qId || Number(q.number) === num);
    if (existingIdx >= 0) qArr[existingIdx] = cleanQ;
    else qArr.push(cleanQ);
    qArr.sort((a, b) => Number(a.number) - Number(b.number));

    kObj[qId] = cleanK;
    const localQ = readJson(STORAGE_KEYS.questions, {});
    const localK = readJson(STORAGE_KEYS.keys, {});
    localQ[slotId] = qArr;
    localK[slotId] = kObj;
    markMtSlotAdminEdited(slotId);
    writeJson(STORAGE_KEYS.questions, localQ);
    writeJson(STORAGE_KEYS.keys, localK);
    return { question: cleanQ, key: cleanK };
  }

  function deleteMockQuestion(slotId, qId) {
    const allQ = loadAllMtQuestionsMerged();
    const allK = loadAllMtKeysMerged();
    const qArr = Array.isArray(allQ[slotId]) ? allQ[slotId].filter((q) => q.id !== qId) : [];
    qArr.forEach((q, idx) => { q.number = idx + 1; });
    const kObj = Object.assign({}, allK[slotId] || {});
    delete kObj[qId];
    const localQ = readJson(STORAGE_KEYS.questions, {});
    const localK = readJson(STORAGE_KEYS.keys, {});
    localQ[slotId] = qArr;
    localK[slotId] = kObj;
    markMtSlotAdminEdited(slotId);
    writeJson(STORAGE_KEYS.questions, localQ);
    writeJson(STORAGE_KEYS.keys, localK);
  }

  function resolveMockKeysAfterSubmit(slotId) {
    if (isJamMockSlot(slotId)) return {};
    const allK = loadAllMtKeysMerged();
    return clone(allK[slotId] || {});
  }

  // ══════════════════════════════════════════
  // ISOLATED MOCK TEST ENROLLMENTS & PAYMENTS
  // ══════════════════════════════════════════
  function getCurrentUser() {
    try {
      const u = JSON.parse(localStorage.getItem('pa-user') || 'null');
      return u && u.email ? u : null;
    } catch (e) { return null; }
  }

  function loadEnrollments() {
    return readJson(STORAGE_KEYS.enrollments, []);
  }

  function loadPayments() {
    return readJson(STORAGE_KEYS.payments, []);
  }

  function getUserEnrollment(packageSlug, userEmail) {
    if (!packageSlug) return null;
    if (global.PurchaseStore) {
      const rec = global.PurchaseStore.getVerifiedPurchase(packageSlug, 'mock-test');
      if (rec) {
        return {
          id: rec.access_code || rec.razorpay_payment_id,
          packageSlug: rec.package_id,
          packageTitle: rec.package_name,
          userEmail: (userEmail || (getCurrentUser() || {}).email || 'guest@physicsacademy.online').toLowerCase(),
          userName: (getCurrentUser() || {}).name || 'Verified Student',
          amountPaidInr: rec.amountInr,
          paymentOrderId: rec.razorpay_order_id,
          paymentId: rec.razorpay_payment_id,
          verificationSource: 'server',
          accessType: 'lifetime',
          status: 'active',
          enrolledAt: rec.purchased_at,
          expiresAt: null
        };
      }
      // Check explicit admin-configured combined Test Series bundle ONLY if set on this Mock Package
      const pkg = getPackageBySlug(packageSlug);
      if (pkg && pkg.combinedTestSeriesSlug && global.TestSeriesManager) {
        const tsEnr = global.TestSeriesManager.getUserEnrollment(pkg.combinedTestSeriesSlug, userEmail);
        if (tsEnr) return Object.assign({}, tsEnr, { combinedBundle: true });
      }
      return null;
    }
    const email = (userEmail || (getCurrentUser() || {}).email || '').toLowerCase();
    const list = loadEnrollments();
    const rec = list.find((e) => {
      if (e.packageSlug !== packageSlug || e.status !== 'active') return false;
      if (!email) return true;
      const recEmail = String(e.userEmail || '').toLowerCase();
      return recEmail === email || recEmail === 'guest@physicsacademy.online';
    });
    if (rec) return rec;
    const pkg = getPackageBySlug(packageSlug);
    if (pkg && pkg.combinedTestSeriesSlug && global.TestSeriesManager) {
      const tsEnr = global.TestSeriesManager.getUserEnrollment(pkg.combinedTestSeriesSlug, email);
      if (tsEnr) return Object.assign({}, tsEnr, { combinedBundle: true });
    }
    return null;
  }

  function isUserEnrolled(packageSlug, userEmail) {
    return Boolean(getUserEnrollment(packageSlug, userEmail));
  }

  function recordVerifiedEnrollment(payload) {
    if (!payload || !payload.packageSlug || !payload.userEmail || !payload.verifiedByServerOrAdmin) {
      throw new Error('Mock Test enrollment requires server-side payment verification or explicit administrator authorization.');
    }
    const list = loadEnrollments();
    const email = String(payload.userEmail).toLowerCase();
    const existing = list.find(
      (e) => e.packageSlug === payload.packageSlug && String(e.userEmail || '').toLowerCase() === email && e.status === 'active'
    );
    if (existing) return existing;

    const pkg = getPackageBySlug(payload.packageSlug);
    const amount = Number(payload.amountPaidInr !== undefined ? payload.amountPaidInr : (pkg ? pkg.priceInr : 69));
    const rec = {
      id: payload.id || ('mtenr_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7)),
      packageSlug: payload.packageSlug,
      packageTitle: pkg ? pkg.title : payload.packageSlug,
      userEmail: email,
      userName: payload.userName || 'Student',
      amountPaidInr: amount,
      paymentOrderId: payload.paymentOrderId || payload.orderId || '',
      paymentId: payload.paymentId || '',
      verificationSource: payload.verificationSource || 'server',
      accessType: 'lifetime',
      status: 'active',
      enrolledAt: payload.enrolledAt || new Date().toISOString(),
      expiresAt: null
    };
    list.unshift(rec);
    writeJson(STORAGE_KEYS.enrollments, list);

    const pays = loadPayments();
    pays.unshift({
      id: 'mtpay_' + Date.now(),
      enrollmentId: rec.id,
      packageSlug: rec.packageSlug,
      packageTitle: rec.packageTitle,
      userEmail: email,
      userName: rec.userName,
      amountInr: amount,
      orderId: rec.paymentOrderId || 'ADMIN_GRANT',
      paymentId: rec.paymentId || 'VERIFIED',
      source: rec.verificationSource,
      status: 'verified',
      timestamp: rec.enrolledAt
    });
    writeJson(STORAGE_KEYS.payments, pays);
    return rec;
  }

  function updateEnrollmentStatus(id, status, expiresAt) {
    const list = loadEnrollments();
    const idx = list.findIndex((e) => e.id === id);
    if (idx < 0) return null;
    list[idx].status = status;
    if (expiresAt !== undefined) list[idx].expiresAt = expiresAt;
    writeJson(STORAGE_KEYS.enrollments, list);
    return list[idx];
  }

  async function syncEnrollmentsFromServer(force) {
    await ensureJamMockTestsLoaded();
    if (global.PurchaseStore) {
      await global.PurchaseStore.syncFromServer(Boolean(force));
    }
    return loadEnrollments();
  }

  // ══════════════════════════════════════════
  // EVALUATION & ATTEMPTS (HONORING SECTION CAPS)
  // ══════════════════════════════════════════
  function loadAttempts() {
    return readJson(STORAGE_KEYS.attempts, []);
  }

  function getUserAttempts(userEmail) {
    const email = (userEmail !== undefined ? userEmail : ((getCurrentUser() || {}).email || 'guest')).toLowerCase();
    if (!email) return [];
    return loadAttempts().filter((a) => String(a.userEmail || '').toLowerCase() === email);
  }

  function getSlotAttempts(slotId, userEmail) {
    return getUserAttempts(userEmail).filter((a) => a.slotId === slotId);
  }

  function getAttemptById(id) {
    return loadAttempts().find((a) => a.id === id) || null;
  }

  function gradeQuestion(q, keyObj, resp) {
    const mgr = base();
    const k = keyObj || {};
    const hasResp = resp !== undefined && resp !== null && (Array.isArray(resp) ? resp.length > 0 : String(resp).trim() !== '');
    if (!hasResp) return { attempted: false, isCorrect: false };
    const type = String(q.type || 'MCQ').toUpperCase();
    if (type === 'NAT') {
      const cleaned = String(resp).trim().replace(/,/g, '');
      const u = /^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/.test(cleaned) ? Number(cleaned) : NaN;
      if (!Number.isFinite(u)) return { attempted: true, isCorrect: false };
      if (Number.isFinite(Number(k.rangeMin)) && Number.isFinite(Number(k.rangeMax))) {
        return { attempted: true, isCorrect: u >= Number(k.rangeMin) && u <= Number(k.rangeMax) };
      }
      const exp = Number(String(k.correctAnswer || '').trim());
      const tol = Number.isFinite(Number(k.tolerance)) ? Number(k.tolerance) : 0.01;
      return { attempted: true, isCorrect: Number.isFinite(exp) && Math.abs(u - exp) <= tol };
    }
    if (type === 'MSQ') {
      const sel = Array.isArray(resp) ? Array.from(new Set(resp.map(Number))).sort((a, b) => a - b) : [];
      const ans = Array.isArray(k.correctIndices) ? Array.from(new Set(k.correctIndices.map(Number))).sort((a, b) => a - b) : [];
      const exact = ans.length > 0 && sel.length === ans.length && sel.every((v, idx) => v === ans[idx]);
      return { attempted: sel.length > 0, isCorrect: exact };
    }
    return { attempted: true, isCorrect: Number(resp) === Number(k.correctIndex) };
  }

  function evaluateAndSaveMockAttempt({ pkg, slot, questions, keysMap, responses, questionTimesSec, totalTimeSec, user }) {
    const letters = ['A', 'B', 'C', 'D'];
    const totalQuestions = questions.length;
    let attempted = 0;
    let correct = 0;
    let incorrect = 0;
    let unattempted = 0;
    let positiveMarks = 0;
    let negativeMarks = 0;

    const sectionAttemptCount = {};
    const sectionMap = {};
    const topicMap = {};
    const diffMap = {};
    const perQuestion = [];

    questions.forEach((q, idx) => {
      const qKey = keysMap[q.id] || {};
      const resp = responses ? responses[idx] : undefined;
      const posM = Number(q.marks !== undefined ? q.marks : (slot.positiveMarks || 3.5));
      const negM = Number(q.negMarks !== undefined ? q.negMarks : (slot.negativeMarks || 0));
      const sec = q.section || q.part || 'Physics';
      const secCfg = (slot.sections || []).find((x) => x.name === sec);
      const secCap = secCfg && Number(secCfg.maxAttemptableQuestions) > 0 ? Number(secCfg.maxAttemptableQuestions) : 0;

      const topic = q.topic || q.subj || 'General Physics';
      const subj = q.subj || q.subject || topic;
      const diff = q.difficulty || slot.difficulty || 'Moderate';
      const timeSec = Number((questionTimesSec && questionTimesSec[idx]) || 0);

      if (!sectionMap[sec]) sectionMap[sec] = { name: sec, correct: 0, incorrect: 0, unattempted: 0, total: 0, cap: secCap, marksObtained: 0, maxMarks: 0 };
      if (!topicMap[topic]) topicMap[topic] = { name: topic, subject: subj, correct: 0, incorrect: 0, attempted: 0, total: 0, marksObtained: 0, maxMarks: 0, timeSec: 0 };
      if (!diffMap[diff]) diffMap[diff] = { name: diff, correct: 0, incorrect: 0, attempted: 0, total: 0, marksObtained: 0, maxMarks: 0 };

      sectionMap[sec].total++;
      topicMap[topic].total++;
      topicMap[topic].maxMarks += posM;
      topicMap[topic].timeSec += timeSec;
      diffMap[diff].total++;
      diffMap[diff].maxMarks += posM;

      const g = gradeQuestion(q, qKey, resp);
      let status = 'unattempted';
      let delta = 0;

      // Enforce section-specific attempt limit on scoring cleanly (first N attempted per section)
      const countSoFar = sectionAttemptCount[sec] || 0;
      const overCap = g.attempted && secCap > 0 && countSoFar >= secCap;
      if (g.attempted && !overCap) {
        sectionAttemptCount[sec] = countSoFar + 1;
        attempted++;
        topicMap[topic].attempted++;
        diffMap[diff].attempted++;
        if (g.isCorrect) {
          correct++;
          positiveMarks += posM;
          delta = posM;
          status = 'correct';
          sectionMap[sec].correct++;
          topicMap[topic].correct++;
          diffMap[diff].correct++;
        } else {
          incorrect++;
          negativeMarks += negM;
          delta = -negM;
          status = 'incorrect';
          sectionMap[sec].incorrect++;
          topicMap[topic].incorrect++;
          diffMap[diff].incorrect++;
        }
      } else {
        unattempted++;
        sectionMap[sec].unattempted++;
      }

      sectionMap[sec].marksObtained += delta;
      topicMap[topic].marksObtained += delta;
      diffMap[diff].marksObtained += delta;

      let selectedDisplay = 'Not Answered';
      let correctDisplay = '—';
      if (q.type === 'NAT') {
        selectedDisplay = g.attempted ? String(resp).trim() : 'Not Answered';
        const natVal = qKey.correctAnswer !== undefined ? qKey.correctAnswer : (q.answer !== undefined ? q.answer : (q.correctOption !== undefined ? q.correctOption : '—'));
        correctDisplay = Number.isFinite(Number(qKey.rangeMin)) && Number.isFinite(Number(qKey.rangeMax))
          ? `${qKey.rangeMin} to ${qKey.rangeMax}` : String(natVal);
      } else if (q.type === 'MSQ') {
        const sArr = Array.isArray(resp) ? [...resp].sort((a, b) => a - b) : [];
        const cArr = Array.isArray(qKey.correctIndices) && qKey.correctIndices.length
          ? [...qKey.correctIndices].map(Number).filter((i) => i >= 0 && i < letters.length).sort((a, b) => a - b)
          : (Array.isArray(q.correctOption) ? q.correctOption.map((l) => letters.indexOf(String(l).toUpperCase())).filter((i) => i >= 0).sort((a, b) => a - b) : []);
        selectedDisplay = sArr.length ? sArr.map((i) => `(${letters[i]})`).join(', ') : 'Not Answered';
        correctDisplay = cArr.length ? cArr.map((i) => `(${letters[i]})`).join(', ') : '—';
      } else {
        selectedDisplay = g.attempted ? `(${letters[Number(resp)]})` : 'Not Answered';
        const cIdx = Number(qKey.correctIndex);
        if (Number.isInteger(cIdx) && cIdx >= 0 && cIdx < letters.length) {
          correctDisplay = `(${letters[cIdx]})`;
        } else if (typeof q.correctOption === 'string' && q.correctOption.trim()) {
          correctDisplay = `(${q.correctOption.trim().toUpperCase()})`;
        } else {
          correctDisplay = '—';
        }
      }

      perQuestion.push({
        number: q.number || (idx + 1),
        id: q.id,
        type: q.type || 'MCQ',
        section: sec,
        subject: subj,
        topic,
        difficulty: diff,
        status,
        marksObtained: Number(delta.toFixed(2)),
        maxMarks: Number(posM.toFixed(2)),
        timeSpentSec: timeSec,
        question: q.question,
        options: q.options || [],
        questionDiagramUrl: q.questionDiagramUrl || '',
        selectedResponse: resp,
        selectedDisplay,
        correctIndex: qKey.correctIndex,
        correctIndices: qKey.correctIndices,
        correctDisplay,
        conceptualExplanation: qKey.conceptualExplanation || '',
        relevantFormulas: qKey.relevantFormulas || '',
        stepwiseSolution: qKey.stepwiseSolution || '',
        solutionDiagramUrl: qKey.solutionDiagramUrl || ''
      });
    });

    // Compute per-section authoritative maxMarks respecting caps
    Object.values(sectionMap).forEach((secRow) => {
      const secMarks = questions.filter((q) => (q.section || q.part || 'Physics') === secRow.name)
        .map((q) => Number(q.marks !== undefined ? q.marks : (slot.positiveMarks || 3.5)))
        .sort((a, b) => b - a);
      const cap = secRow.cap > 0 ? secRow.cap : secMarks.length;
      secRow.maxMarks = Number(secMarks.slice(0, cap).reduce((a, b) => a + b, 0).toFixed(2));
      secRow.marksObtained = Number(secRow.marksObtained.toFixed(2));
    });

    const maxMarks = getSlotComputedMaxMarks(slot) || Number(Object.values(sectionMap).reduce((s, r) => s + r.maxMarks, 0).toFixed(2));
    const netScore = Number((positiveMarks - negativeMarks).toFixed(2));
    positiveMarks = Number(positiveMarks.toFixed(2));
    negativeMarks = Number(negativeMarks.toFixed(2));
    const accuracy = attempted > 0 ? Number(((correct / attempted) * 100).toFixed(2)) : 0;
    const avgTimePerQuestionSec = totalQuestions > 0 ? Number((Number(totalTimeSec || 0) / totalQuestions).toFixed(1)) : 0;

    const topicBreakdown = Object.values(topicMap).map((t) => ({
      name: t.name,
      subject: t.subject,
      correct: t.correct,
      incorrect: t.incorrect,
      attempted: t.attempted,
      total: t.total,
      accuracy: t.attempted > 0 ? Number(((t.correct / t.attempted) * 100).toFixed(1)) : 0,
      marksObtained: Number(t.marksObtained.toFixed(2)),
      maxMarks: Number(t.maxMarks.toFixed(2)),
      timeSec: t.timeSec
    }));

    const strongTopics = topicBreakdown.filter((t) => t.attempted > 0 && t.accuracy >= 70).map((t) => t.name);
    const weakTopics = topicBreakdown.filter((t) => t.attempted > 0 && t.accuracy < 50).map((t) => t.name);

    const activeUser = user || getCurrentUser() || { email: 'guest', name: 'Guest Student' };
    const existingForSlot = getSlotAttempts(slot.id, activeUser.email);

    const attemptRecord = {
      id: 'mtatt_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      kind: 'mock-test',
      packageSlug: pkg.slug,
      packageTitle: pkg.title,
      examination: pkg.examination,
      slotId: slot.id,
      slotNumber: slot.slotNumber,
      testTitle: `${pkg.title} – ${slot.title}`,
      userEmail: String(activeUser.email || '').toLowerCase(),
      userName: activeUser.name || 'Student',
      attemptNumber: existingForSlot.length + 1,
      submittedAt: new Date().toISOString(),
      dateLabel: new Date().toLocaleDateString('en-IN'),
      totalQuestions,
      attempted,
      correct,
      incorrect,
      unattempted,
      positiveMarks,
      negativeMarks,
      score: netScore,
      maxMarks,
      percentage: maxMarks > 0 ? Number(((netScore / maxMarks) * 100).toFixed(2)) : 0,
      accuracy,
      timeTakenSec: Math.max(0, Math.round(Number(totalTimeSec || 0))),
      avgTimePerQuestionSec,
      sectionBreakdown: Object.values(sectionMap),
      topicBreakdown,
      difficultyBreakdown: Object.values(diffMap).map((d) => ({
        name: d.name,
        correct: d.correct,
        incorrect: d.incorrect,
        attempted: d.attempted,
        total: d.total,
        accuracy: d.attempted > 0 ? Number(((d.correct / d.attempted) * 100).toFixed(1)) : 0,
        marksObtained: Number(d.marksObtained.toFixed(2)),
        maxMarks: Number(d.maxMarks.toFixed(2))
      })),
      strongTopics,
      weakTopics,
      perQuestion
    };

    return persistAttemptRecord(attemptRecord, pkg, slot);
  }

  function persistAttemptRecord(attemptRecord, pkg, slot) {
    const allAttempts = loadAttempts();
    allAttempts.unshift(attemptRecord);
    writeJson(STORAGE_KEYS.attempts, allAttempts.slice(0, 200));

    // Mirror to unified examHistory with mt__ prefix so dashboard & reattempt know it is a Mock Test
    try {
      const histKey = 'physicsAcademy_examHistory';
      const hist = JSON.parse(localStorage.getItem(histKey) || '[]');
      hist.unshift({
        id: attemptRecord.id,
        examName: attemptRecord.testTitle,
        paperKey: `mt__${slot.id}`,
        packageSlug: pkg.slug,
        slotId: slot.id,
        attemptId: attemptRecord.id,
        date: attemptRecord.dateLabel,
        score: Number(attemptRecord.score || 0).toFixed(2),
        maxMarks: Number(attemptRecord.maxMarks || 0).toFixed(2),
        accuracy: Number(attemptRecord.accuracy || 0).toFixed(1),
        attempted: attemptRecord.attempted,
        total: attemptRecord.totalQuestions,
        timeTaken: Math.max(1, Math.round(attemptRecord.timeTakenSec / 60)),
        correct: attemptRecord.correct,
        incorrect: attemptRecord.incorrect,
        unattempted: attemptRecord.unattempted
      });
      localStorage.setItem(histKey, JSON.stringify(hist.slice(0, 60)));
    } catch (e) {}

    return attemptRecord;
  }

  async function submitJamMockAttemptOnServer({ pkg, slot, responses, questionTimesSec, totalTimeSec, user }) {
    const cfg = global.PA_PLATFORM_CONFIG || {};
    const apiBase = (cfg.paymentApiBaseUrl || global.location.origin || '').replace(/\/$/, '');
    const res = await fetch(`${apiBase}/api/grade-mock-test`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        slotId: slot.id,
        responses: responses || {},
        questionTimesSec: questionTimesSec || {},
        totalTimeSec: Math.max(0, Math.round(Number(totalTimeSec || 0)))
      })
    });
    if (!res.ok) {
      let msg = `Server grading failed (${res.status})`;
      try {
        const errData = await res.json();
        if (errData && errData.error) msg = errData.error;
      } catch (e) {}
      throw new Error(msg);
    }
    const graded = await res.json();
    const activeUser = user || getCurrentUser() || { email: 'guest', name: 'Guest Student' };
    const existingForSlot = getSlotAttempts(slot.id, activeUser.email);
    const attemptRecord = Object.assign({
      id: 'mtatt_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      kind: 'mock-test',
      packageSlug: pkg.slug,
      packageTitle: pkg.title,
      examination: pkg.examination,
      slotId: slot.id,
      slotNumber: slot.slotNumber,
      testTitle: `${pkg.title} – ${slot.title}`,
      userEmail: String(activeUser.email || '').toLowerCase(),
      userName: activeUser.name || 'Student',
      attemptNumber: existingForSlot.length + 1,
      submittedAt: new Date().toISOString(),
      dateLabel: new Date().toLocaleDateString('en-IN'),
      hideAnswers: false
    }, graded);
    return persistAttemptRecord(attemptRecord, pkg, slot);
  }

  function getOverviewStatistics() {
    const pkgs = loadPackages();
    const slotsMap = loadAllSlots();
    let totalMocks = 0;
    let publishedMocks = 0;
    let upcomingMocks = 0;
    pkgs.forEach((p) => {
      totalMocks += Number(p.totalTests || 10);
      (slotsMap[p.slug] || []).forEach((s) => {
        if (s.status === 'published' && getSlotQuestionCount(s.id) > 0) publishedMocks++;
        else upcomingMocks++;
      });
    });
    return {
      totalPackages: pkgs.length,
      totalMocks,
      publishedMocks,
      upcomingMocks,
      priceInr: 69
    };
  }

  function getPackageDynamicStats(slug, userEmail) {
    const pkg = getPackageBySlug(slug);
    const slots = getSlotsForPackage(slug);
    const attempts = getUserAttempts(userEmail).filter((a) => a.packageSlug === slug);
    const completedSet = new Set(attempts.map((a) => a.slotId));

    let availableCount = 0;
    let upcomingCount = 0;
    let completedCount = 0;
    slots.forEach((s) => {
      const ready = s.status === 'published' && getSlotQuestionCount(s.id) > 0;
      if (ready) {
        availableCount++;
        if (completedSet.has(s.id)) completedCount++;
      } else {
        upcomingCount++;
      }
    });

    const latestBySlot = {};
    attempts.forEach((a) => {
      if (!latestBySlot[a.slotId]) latestBySlot[a.slotId] = a;
    });

    return {
      pkg,
      slots,
      totalTests: pkg ? pkg.totalTests : slots.length,
      availableCount,
      upcomingCount,
      completedCount,
      remainingCount: Math.max(0, availableCount - completedCount),
      enrolled: isUserEnrolled(slug, userEmail),
      enrollmentRecord: getUserEnrollment(slug, userEmail),
      attempts,
      latestBySlot
    };
  }

  scrubLegacyJamStorage();

  global.MockTestManager = {
    STORAGE_KEYS,
    COMMON_MOCK_FEATURES,
    DEFAULT_MOCK_PACKAGES,
    isJamMockSlot,
    ensureJamMockTestsLoaded,
    ensureSlotLoaded,
    submitJamMockAttemptOnServer,
    escapeHtml,
    sanitizeAssetUrl,
    formatMathHtml,
    renderMathInContainer,
    formatDurationMMSS: (s) => (base().formatDurationMMSS ? base().formatDurationMMSS(s) : `${Math.round(s || 0)}s`),
    parseBulkQuestionsInput: (raw) => (base().parseBulkQuestionsInput ? base().parseBulkQuestionsInput(raw) : { items: [], errors: ['Parser unavailable'] }),
    loadPackages,
    savePackage,
    getPackageBySlug,
    loadAllSlots,
    getSlotsForPackage,
    getSlotById,
    saveSlotConfig,
    getSlotQuestionCount,
    getSlotComputedMaxMarks,
    getStudentMockQuestions,
    getAdminSlotQuestionsWithKeys,
    addOrUpdateMockQuestion,
    deleteMockQuestion,
    resolveMockKeysAfterSubmit,
    getCurrentUser,
    loadEnrollments,
    loadPayments,
    getUserEnrollment,
    isUserEnrolled,
    recordVerifiedEnrollment,
    updateEnrollmentStatus,
    syncEnrollmentsFromServer,
    loadAttempts,
    getUserAttempts,
    getSlotAttempts,
    getAttemptById,
    evaluateAndSaveMockAttempt,
    getOverviewStatistics,
    getPackageDynamicStats,
    buildAuthRedirectUrl: (url) => `login.html?redirect=${encodeURIComponent(url || window.location.href)}`
  };
})(window);
