/**
 * Physics Academy — Online Test Series 2026-2027 Shared Platform Module
 * Manages the official Test Series packages (3 FREE + 5 paid ₹69 packages),
 * strict key separation, server-verified enrollment & Razorpay flow, KaTeX formatting,
 * MCQ/MSQ/NAT evaluation, post-test analytics, dashboard aggregation & Admin CRUD.
 *
 * Content integrity:
 * - Zero auto-generated dummy examination questions; empty slots show Coming Soon / Scheduled.
 * - Zero fake payment unlocks; client-side state never bypasses server verification.
 * - Zero invented demo scores, ranks, percentiles, or student counts.
 */
(function (global) {
  'use strict';

  const STORAGE_KEYS = {
    packages: 'pa_ts_packages_v1',
    slots: 'pa_ts_slots_v1',
    questions: 'pa_ts_questions_v1',
    keys: 'pa_ts_keys_v1',
    enrollments: 'pa_ts_enrollments_v1',
    attempts: 'pa_ts_attempts_v1',
    liveAttemptPrefix: 'pa_ts_live_'
  };

  // Common features shown across Test Series details & overview
  const COMMON_FEATURES = [
    'High-quality examination-oriented questions',
    'Original questions based on previous-year examination patterns',
    'Well-explained detailed solutions',
    'Complete stepwise mathematical calculations',
    'Concept-based explanations',
    'Real-time examination interface',
    'Real CBT-based examination simulation',
    'Complete relevant syllabus coverage',
    'Structured online tests',
    'Topic-wise, unit-wise, mixed-topic, half-syllabus & full-length tests',
    'Comprehensive subject practice',
    'Overall & subject-wise performance analysis',
    'Topic-wise strengths and weaknesses',
    'Accuracy, speed & time management analysis',
    'Examination strategy improvement',
    'Question-wise time analysis',
    'Instant results after submission',
    'Correct answer review & detailed explanations',
    'Previous attempt history & reattempt facility',
    'Progress tracking across mobile, tablet & desktop'
  ];

  // Official Test Series packages (3 FREE + 5 paid ₹69 packages with lifetime access)
  const DEFAULT_PACKAGES = [
    {
      slug: 'csir-net-physics-dec-2026',
      title: 'CSIR-NET Physical Science 2027',
      examination: 'CSIR-UGC NET',
      examFilter: 'CSIR NET',
      subject: 'Physical Sciences',
      subjectFilter: 'Physics',
      session: '2027',
      totalTests: 10,
      priceInr: 69,
      testPattern: 'Part A, Part B and Part C',
      difficulty: 'Examination-oriented, Conceptual and Advanced',
      mode: 'Online CBT',
      questionTypes: 'MCQ (Part A, Part B & Part C)',
      coverage: 'Complete Physical Sciences syllabus',
      validity: 'Lifetime access after one-time ₹69 payment',
      description: 'Targeted 10-test online CBT test series engineered for CSIR-UGC NET Physical Sciences 2027, covering Part A aptitude alongside core and advanced Part B & Part C physics modules with stepwise mathematical solutions.',
      themeKey: 'royal-violet',
      gradient: 'linear-gradient(135deg, #2563EB 0%, #7C3AED 100%)',
      accentColor: '#2563EB',
      secondaryColor: '#7C3AED',
      softBg: 'rgba(37, 99, 235, 0.08)',
      defaultDurationMin: 180,
      defaultMaxMarks: 200,
      defaultPositiveMarks: 3.5,
      defaultNegativeMarks: 0.875,
      defaultSections: [
        { name: 'Part A – General Aptitude', positiveMarks: 2, negativeMarks: 0.5 },
        { name: 'Part B – Core Physical Sciences', positiveMarks: 3.5, negativeMarks: 0.875 },
        { name: 'Part C – Advanced Physical Sciences', positiveMarks: 5, negativeMarks: 1.25 }
      ],
      topics: [
        'Mathematical Physics',
        'Classical Mechanics',
        'Quantum Mechanics',
        'Electromagnetic Theory',
        'Thermodynamics and Statistical Mechanics',
        'Electronics and Experimental Methods',
        'Atomic and Molecular Physics',
        'Solid State Physics',
        'Nuclear and Particle Physics',
        'General Aptitude'
      ],
      highlights: [
        '10 Structured Online CBT Tests (₹69 Complete Package — Lifetime Access)',
        'Part A, Part B & Part C Real Exam Simulation',
        'Configurable Topic, Unit, Mixed & Full-Length Tests',
        'Complete Stepwise Mathematical Solutions',
        'Topic-Wise Strengths & Accuracy Diagnostics',
        'Question-Wise Time Tracking & Reattempt Access'
      ],
      syllabus: [
        {
          unit: 'Mathematical Physics',
          details: 'Vector calculus, curvilinear coordinates, tensors, linear algebra and eigenvalue problems $\\det(A-\\lambda I)=0$, Fourier & Laplace transforms, Green’s functions, complex analysis & residue theorem $\\oint_C f(z)\\,dz = 2\\pi i\\sum \\text{Res}$, special functions ($P_n, J_n, H_n, L_n$).'
        },
        {
          unit: 'Classical Mechanics',
          details: 'Newtonian mechanics, generalized coordinates, Euler-Lagrange equations $\\frac{d}{dt}\\left(\\frac{\\partial L}{\\partial \\dot{q}_i}\\right)-\\frac{\\partial L}{\\partial q_i}=0$, Hamilton’s equations, Poisson brackets, canonical transformations, rigid body dynamics, small oscillations, central force problems & special relativity.'
        },
        {
          unit: 'Quantum Mechanics',
          details: 'Wave-particle duality, Schrödinger equation $\\hat{H}\\psi=E\\psi$, Dirac bra-ket formalism $\\langle n|\\hat{A}|m\\rangle$, canonical commutators $[\\hat{x},\\hat{p}_x]=i\\hbar$, angular momentum & spin, perturbation theory, variational & WKB methods, scattering theory, relativistic quantum mechanics.'
        },
        {
          unit: 'Electromagnetic Theory',
          details: 'Electrostatics, magnetostatics, boundary-value problems, Maxwell’s equations $\\nabla\\cdot\\mathbf{E}=\\frac{\\rho}{\\varepsilon_0}$ and $\\nabla\\times\\mathbf{B}=\\mu_0\\mathbf{J}+\\mu_0\\varepsilon_0\\frac{\\partial\\mathbf{E}}{\\partial t}$, Poynting theorem, waveguides, radiation from accelerating charges & Lorentz covariance.'
        },
        {
          unit: 'Thermodynamics & Statistical Mechanics',
          details: 'Laws of thermodynamics, thermodynamic potentials, phase transitions & Clausius-Clapeyron relation, microcanonical, canonical ($Z=\\sum_r e^{-\\beta E_r}$) & grand canonical ensembles, ideal Bose/Fermi gases, Ising model & random walks.'
        },
        {
          unit: 'Electronics & Experimental Methods',
          details: 'Semiconductor devices, BJT/FET amplifiers, operational amplifiers, digital logic gates, flip-flops, A/D & D/A conversion, lock-in amplifiers, error analysis & nuclear/optical detectors.'
        },
        {
          unit: 'Atomic, Molecular, Solid State & Nuclear Physics',
          details: 'LS & jj coupling, Zeeman/Stark effects, rotational-vibrational-Raman spectra, crystal lattices & reciprocal space, Bloch theorem & band theory, BCS superconductivity, shell model, radioactive decay & elementary particles.'
        },
        {
          unit: 'General Aptitude (Part A)',
          details: 'Numerical ability, graphical data analysis, quantitative reasoning, probability, combinatorics, geometry and scientific reasoning.'
        }
      ]
    },
    {
      slug: 'csir-net-ga-dec-2026',
      title: 'CSIR NET General Aptitude December 2026',
      examination: 'CSIR-UGC NET',
      examFilter: 'CSIR NET',
      subject: 'General Aptitude – Part A',
      subjectFilter: 'General Aptitude',
      session: 'December 2026',
      totalTests: 20,
      priceInr: 69,
      testPattern: 'Part A General Aptitude (20 Qs Pattern)',
      difficulty: 'Examination-oriented',
      mode: 'Online CBT',
      questionTypes: 'MCQ (Single Correct)',
      coverage: 'Complete Part A syllabus',
      validity: 'Lifetime access after one-time ₹69 payment',
      description: 'Dedicated 20-test General Aptitude (Part A) online CBT series designed to maximize speed, numerical accuracy and reasoning precision for CSIR-UGC NET Physical Sciences and sister streams.',
      themeKey: 'cyan-teal',
      gradient: 'linear-gradient(135deg, #0891B2 0%, #0D9488 100%)',
      accentColor: '#06B6D4',
      secondaryColor: '#0D9488',
      softBg: 'rgba(6, 182, 212, 0.09)',
      defaultDurationMin: 30,
      defaultMaxMarks: 40,
      defaultPositiveMarks: 2,
      defaultNegativeMarks: 0.5,
      defaultSections: [
        { name: 'Part A – General Aptitude', positiveMarks: 2, negativeMarks: 0.5 }
      ],
      topics: [
        'Numerical Ability',
        'Quantitative Aptitude',
        'Logical Reasoning',
        'Analytical Reasoning',
        'Data Interpretation',
        'Graphical Analysis',
        'Number Series',
        'Probability',
        'Permutations and Combinations',
        'Geometry and Mensuration',
        'Scientific Reasoning',
        'Time, Speed and Distance'
      ],
      highlights: [
        '20 Structured Part A Online CBT Tests (₹69 Complete Package — Lifetime Access)',
        'Fast Numerical & Quantitative Problem Drills',
        'Graphical Analysis & Data Interpretation Practice',
        'Complete Stepwise Mathematical & Logical Solutions',
        'Per-Question Speed & Time Management Analytics',
        'Configurable Topic, Mixed & Full Part A Tests'
      ],
      syllabus: [
        {
          unit: 'Numerical & Quantitative Aptitude',
          details: 'Percentages, ratios, averages, mixtures, logarithms, exponents, progressive series $\\sum_{k=1}^n k^p$, quadratic & linear inequalities, time-work and time-speed-distance.'
        },
        {
          unit: 'Probability & Combinatorics',
          details: 'Fundamental counting principle, permutations $n!/(n-r)!$, combinations $\\binom{n}{r}$, conditional probability $P(A|B)=\\frac{P(A\\cap B)}{P(B)}$, Bayes’ theorem & expected values.'
        },
        {
          unit: 'Geometry, Mensuration & Graphical Analysis',
          details: 'Euclidean triangles, circles, conic properties, 2D/3D areas & volumes, slope and intercept inference from scientific plots, bar/pie/scatter data interpretation.'
        },
        {
          unit: 'Logical, Analytical & Scientific Reasoning',
          details: 'Pattern recognition, deductive puzzles, observational inference, dimensional reasoning, monotonicity checks & order-of-magnitude estimation.'
        }
      ]
    },
    {
      slug: 'csir-net-physics-free-2027',
      isFreeSeries: true,
      title: 'CSIR-NET Physical Science 2027',
      examination: 'Free Test Series – CSIR-UGC NET Physical Sciences',
      examFilter: 'CSIR NET',
      subject: 'Physical Sciences',
      subjectFilter: 'Physics',
      session: '2027',
      totalTests: 5,
      priceInr: 0,
      testPattern: 'Part A, Part B and Part C',
      difficulty: 'Examination-oriented',
      mode: 'Online CBT',
      questionTypes: 'MCQ (Part A, Part B & Part C)',
      coverage: 'Complete CSIR-NET Physical Sciences syllabus',
      validity: 'Free open access for 2027 CSIR-NET Physical Sciences aspirants',
      description: 'Five completely free online CBT tests covering the complete CSIR-NET Physical Sciences syllabus with real examination simulation, section-wise performance analysis, and complete answer keys after submission.',
      themeKey: 'royal-violet',
      gradient: 'linear-gradient(135deg, #2563EB 0%, #7C3AED 100%)',
      accentColor: '#2563EB',
      topics: ['Part A Aptitude', 'Mathematical Physics', 'Classical Mechanics', 'Quantum Mechanics', 'EMT', 'Thermodynamics & Stat Mech'],
      highlights: [
        'Five free online CBT tests',
        'Complete Physical Sciences syllabus coverage',
        'Real examination simulation (180 min, 200 marks)',
        'Section-wise performance analysis',
        'Correct answer keys after submission',
        'Question-wise time analysis & tracking'
      ],
      syllabus: [
        { unit: 'Part A – General Aptitude', details: '20 questions (max 15 attempts), +2 / −0.5 marks.' },
        { unit: 'Part B – Core Physical Sciences', details: '25 questions (max 20 attempts), +3.5 / −0.875 marks.' },
        { unit: 'Part C – Advanced Physical Sciences', details: '30 questions (max 20 attempts), +5 / −1.25 marks.' }
      ]
    },
    {
      slug: 'csir-net-ga-free-2027',
      isFreeSeries: true,
      title: 'CSIR-NET General Aptitude 2027',
      examination: 'Free Test Series – CSIR-UGC NET Part A',
      examFilter: 'CSIR NET',
      subject: 'General Aptitude (Part A)',
      subjectFilter: 'General Aptitude',
      session: '2027',
      totalTests: 5,
      priceInr: 0,
      testPattern: 'Part A (20 Qs)',
      difficulty: 'Examination-oriented',
      mode: 'Online CBT',
      questionTypes: 'Single Correct MCQ',
      coverage: 'Complete General Aptitude Part A syllabus',
      validity: 'Free open access for 2027 CSIR-UGC NET aspirants',
      description: 'Five completely free General Aptitude Part A tests covering numerical ability, quantitative aptitude, logical & analytical reasoning, data interpretation, and speed-accuracy analysis.',
      themeKey: 'teal-emerald',
      gradient: 'linear-gradient(135deg, #0D9488 0%, #059669 50%, #0891B2 100%)',
      accentColor: '#0D9488',
      topics: ['Numerical Ability', 'Quantitative Aptitude', 'Logical Reasoning', 'Data Interpretation', 'Graphical Analysis', 'Problem Solving'],
      highlights: [
        'Five free General Aptitude tests',
        'Numerical, quantitative & analytical reasoning',
        'Data interpretation & graphical analysis',
        'Correct answer keys after submission',
        'Speed and accuracy analysis'
      ],
      syllabus: [
        { unit: 'Part A – General Aptitude', details: '20 MCQs, +2 / −0.5 marks, 30 minutes.' }
      ]
    },
    {
      slug: 'tifr-physics-free-2027',
      isFreeSeries: true,
      title: 'TIFR Physics 2027',
      examination: 'Free Test Series – TIFR Graduate School Entrance Examination',
      examFilter: 'TIFR',
      subject: 'Physics',
      subjectFilter: 'Physics',
      session: '2027',
      totalTests: 5,
      priceInr: 0,
      testPattern: 'Section A & Section B',
      difficulty: 'Conceptual and Advanced',
      mode: 'Online CBT',
      questionTypes: 'MCQ (Section A & Section B)',
      coverage: 'Complete relevant TIFR Physics syllabus',
      validity: 'Free open access for 2027 TIFR GS Physics aspirants',
      description: 'Five completely free TIFR Physics tests featuring advanced conceptual questions, first-principles reasoning, topic-wise performance analysis, and complete answer keys after submission.',
      themeKey: 'indigo-purple',
      gradient: 'linear-gradient(135deg, #312E81 0%, #2563EB 50%, #7C3AED 100%)',
      accentColor: '#312E81',
      topics: ['Mathematical Physics', 'Classical Mechanics', 'Quantum Mechanics', 'Electromagnetic Theory', 'Statistical Mechanics', 'Experimental Physics'],
      highlights: [
        'Five free TIFR Physics tests',
        'Advanced conceptual physics questions',
        'First-principles reasoning & derivations',
        'Correct answer keys after submission',
        'Topic-wise performance & time tracking'
      ],
      syllabus: [
        { unit: 'Section A & Section B', details: '40 MCQs (25 × 3 + 15 × 5 = 150 marks), 180 minutes.' }
      ]
    },
    {
      slug: 'tifr-physics-2027',
      title: 'TIFR Physics 2027',
      examination: 'TIFR Graduate School Entrance Examination',
      examFilter: 'TIFR',
      subject: 'Physics',
      subjectFilter: 'Physics',
      session: '2027',
      totalTests: 10,
      priceInr: 69,
      testPattern: 'TIFR GS Section A & Section B (Conceptual & Analytical)',
      difficulty: 'Conceptual and Advanced',
      mode: 'Online CBT',
      questionTypes: 'MCQ & NAT (Configurable)',
      coverage: 'Complete relevant TIFR Physics syllabus',
      validity: 'Lifetime access after one-time ₹69 payment',
      description: 'Concept-intensive 10-test CBT series modeled for TIFR GS Physics 2027, emphasizing first-principles derivations, asymptotic limits, physical intuition and multi-step analytical reasoning.',
      themeKey: 'deep-indigo',
      gradient: 'linear-gradient(135deg, #1E3A8A 0%, #4F46E5 100%)',
      accentColor: '#1E40AF',
      secondaryColor: '#4F46E5',
      softBg: 'rgba(79, 70, 229, 0.08)',
      defaultDurationMin: 180,
      defaultMaxMarks: 150,
      defaultPositiveMarks: 3,
      defaultNegativeMarks: 1,
      defaultSections: [
        { name: 'Section A – Core Physics', positiveMarks: 3, negativeMarks: 1 },
        { name: 'Section B – Advanced Physics', positiveMarks: 5, negativeMarks: 0 }
      ],
      topics: [
        'Mathematical Methods',
        'Classical Mechanics',
        'Quantum Mechanics',
        'Electricity and Magnetism',
        'Thermodynamics',
        'Statistical Mechanics',
        'General Physics',
        'Electronics',
        'Experimental Physics',
        'Advanced Conceptual Problem-Solving'
      ],
      highlights: [
        '10 Conceptual & Advanced Physics Tests (₹69 Complete Package — Lifetime Access)',
        'First-Principles & Analytical Derivation Focus',
        'Configurable Section A & Section B Marking Rules',
        'Detailed Stepwise Solutions & Formula Insights',
        'Topic Strength & Weakness Heat Breakdown',
        'Question-Wise Time Spent & Attempt History'
      ],
      syllabus: [
        {
          unit: 'Mathematical Methods & General Physics',
          details: 'Differential equations, complex contour integrals, Taylor/asymptotic expansions, Fourier analysis, dimensional analysis, error propagation & scaling arguments.'
        },
        {
          unit: 'Classical & Quantum Mechanics',
          details: 'Variational mechanics $\\delta\\int L\\,dt=0$, coupled oscillators, nonlinear stability, wave mechanics, bound/scattering states, operator matrices $\\begin{pmatrix}a&b\\\\c&d\\end{pmatrix}$, identical particles & symmetry.'
        },
        {
          unit: 'Electricity, Magnetism & Statistical Physics',
          details: 'Image charges, boundary conditions, electromagnetic wave propagation & dispersion, kinetic theory, thermodynamic cycles, quantum statistics & fluctuation phenomena.'
        },
        {
          unit: 'Electronics & Experimental Physics',
          details: 'Circuit transients, feedback op-amps, noise & signal filtering, interferometry, spectroscopy and experimental data interpretation.'
        }
      ]
    },
    {
      slug: 'gate-ga-2027',
      title: 'GATE General Aptitude 2027',
      examination: 'GATE',
      examFilter: 'GATE',
      subject: 'General Aptitude',
      subjectFilter: 'General Aptitude',
      session: '2027',
      totalTests: 20,
      priceInr: 69,
      testPattern: 'Verbal, Quantitative, Analytical & Spatial Aptitude',
      difficulty: 'Examination-oriented',
      mode: 'Online CBT',
      questionTypes: 'MCQ (1-Mark & 2-Mark Pattern)',
      coverage: 'Complete GATE General Aptitude syllabus',
      validity: 'Lifetime access after one-time ₹69 payment',
      description: 'Comprehensive 20-test GATE General Aptitude CBT training suite engineered to help aspirants secure consistent full marks across Verbal, Quantitative, Analytical and Spatial Aptitude.',
      themeKey: 'orange-amber',
      gradient: 'linear-gradient(135deg, #EA580C 0%, #F59E0B 100%)',
      accentColor: '#EA580C',
      secondaryColor: '#F59E0B',
      softBg: 'rgba(249, 115, 22, 0.09)',
      defaultDurationMin: 25,
      defaultMaxMarks: 15,
      defaultPositiveMarks: 1,
      defaultNegativeMarks: 0.333,
      defaultSections: [
        { name: 'GA Section I (1-Mark Questions)', positiveMarks: 1, negativeMarks: 0.3333 },
        { name: 'GA Section II (2-Mark Questions)', positiveMarks: 2, negativeMarks: 0.6667 }
      ],
      topics: [
        'Verbal Aptitude',
        'English Grammar',
        'Vocabulary',
        'Reading Comprehension',
        'Quantitative Aptitude',
        'Numerical Computation',
        'Data Interpretation',
        'Analytical Aptitude',
        'Logical Reasoning',
        'Spatial Aptitude',
        'Geometry',
        'Probability and Statistics'
      ],
      highlights: [
        '20 Structured GATE General Aptitude Tests (₹69 Complete Package — Lifetime Access)',
        'Covers Verbal, Quantitative, Analytical & Spatial GA',
        'Exact 1-Mark (−1/3) & 2-Mark (−2/3) Negative Marking Support',
        'Detailed Step-by-Step Explanations & Solutions',
        'Speed & Accuracy Progression Analytics',
        'Topic & Difficulty Breakdown After Submission'
      ],
      syllabus: [
        {
          unit: 'Verbal Aptitude',
          details: 'Basic English grammar (tenses, articles, prepositions, subject-verb agreement), analogies, idioms, contextual vocabulary & reading comprehension passages.'
        },
        {
          unit: 'Quantitative Aptitude',
          details: 'Data interpretation (bar graphs, pie charts, tables), numerical computation & estimation, ratios, percentages, powers, exponents, logarithms, series, mensuration & geometry.'
        },
        {
          unit: 'Analytical Aptitude',
          details: 'Logic, deduction and induction, analogy, numerical relations and reasoning under constraints.'
        },
        {
          unit: 'Spatial Aptitude',
          details: 'Transformation of shapes (translation, rotation, scaling, mirroring, assembling, grouping), paper folding, cutting and 2D/3D patterns.'
        },
        {
          unit: 'Probability and Statistics',
          details: 'Mean, median, mode, standard deviation $\\sigma = \\sqrt{\\frac{1}{N}\\sum (x_i-\\bar{x})^2}$, discrete & continuous distributions, conditional probability.'
        }
      ]
    },
    {
      slug: 'iit-jam-physics-2027',
      title: 'IIT JAM Physics 2027',
      examination: 'IIT JAM',
      examFilter: 'IIT JAM',
      subject: 'Physics',
      subjectFilter: 'Physics',
      session: '2027',
      totalTests: 10,
      priceInr: 69,
      testPattern: 'Section A (MCQ), Section B (MSQ) and Section C (NAT)',
      difficulty: 'Examination-oriented',
      mode: 'Online CBT',
      questionTypes: 'MCQ, MSQ and NAT',
      coverage: 'Complete IIT JAM Physics syllabus',
      validity: 'Lifetime access after one-time ₹69 payment',
      description: 'Structured 10-test IIT JAM Physics 2027 CBT test series featuring 600 examination-oriented questions with native MCQ, MSQ (no partial marking) and NAT (virtual numeric keypad) engines, Performance Scorecard and post-submission Answer Review.',
      themeKey: 'emerald-teal',
      gradient: 'linear-gradient(135deg, #059669 0%, #0D9488 100%)',
      accentColor: '#10B981',
      secondaryColor: '#0D9488',
      softBg: 'rgba(16, 185, 129, 0.09)',
      defaultDurationMin: 180,
      defaultMaxMarks: 100,
      defaultPositiveMarks: 1,
      defaultNegativeMarks: 0.3333,
      defaultSections: [
        { name: 'Section A – MCQ (Single Correct)', positiveMarks: 2, negativeMarks: 0.6667 },
        { name: 'Section B – MSQ (Multiple Select)', positiveMarks: 2, negativeMarks: 0 },
        { name: 'Section C – NAT (Numerical Answer)', positiveMarks: 2, negativeMarks: 0 }
      ],
      topics: [
        'Mathematical Methods',
        'Mechanics and General Properties of Matter',
        'Oscillations, Waves and Optics',
        'Electricity and Magnetism',
        'Kinetic Theory and Thermodynamics',
        'Modern Physics',
        'Solid State Physics',
        'Devices and Electronics'
      ],
      highlights: [
        '10 Tests (10 Live) — ₹69 Complete Package',
        'Complete IIT JAM Physics syllabus',
        'Full-length examination-oriented tests (600 questions)',
        'MCQ, MSQ and NAT examination pattern',
        'Performance Scorecard & Answer Review after submission',
        'Lifetime access after one-time payment'
      ],
      syllabus: [
        {
          unit: 'Mathematical Methods',
          details: 'Calculus of single & multiple variables, partial derivatives, Jacobian, vectors & gradient/divergence/curl, divergence & Stokes’ theorems, first & linear differential equations, matrices $\\begin{pmatrix}a&b\\\\c&d\\end{pmatrix}$, Taylor series.'
        },
        {
          unit: 'Mechanics & General Properties of Matter',
          details: 'Newton’s laws, rotating frames, Coriolis force, conservation laws, central forces & Kepler’s laws, rigid body dynamics, moment of inertia, elasticity, surface tension & viscosity.'
        },
        {
          unit: 'Oscillations, Waves & Optics',
          details: 'Damped & forced oscillations, resonance, Lissajous figures, wave equation, Doppler effect, interference, Newton’s rings, Fraunhofer diffraction, polarization & double refraction.'
        },
        {
          unit: 'Electricity, Magnetism & Thermodynamics',
          details: 'Gauss’s law, dielectrics, Biot-Savart & Ampere’s law, electromagnetic induction, AC circuits, laws of thermodynamics, Carnot cycle, Maxwell relations, Maxwell-Boltzmann/Bose-Einstein/Fermi-Dirac statistics.'
        },
        {
          unit: 'Modern Physics, Solid State & Electronics',
          details: 'Special relativity, Bohr atom, de Broglie waves, Schrödinger equation $\\hat{H}\\psi=E\\psi$, nuclear stability, crystal structure, X-ray diffraction, diodes, Zener regulator, BJT biasing, op-amps & Boolean algebra.'
        }
      ]
    },
    {
      slug: 'barc-physics-2027',
      title: 'BARC Physics 2027',
      subtitle: 'OCES/DGFS Online Test Series',
      isLiveBadge: true,
      examination: 'BARC OCES/DGFS',
      examFilter: 'BARC',
      subject: 'Physics',
      subjectFilter: 'Physics',
      session: '2027',
      totalTests: 10,
      priceInr: 0,
      isFreeSeries: false,
      testPattern: '100 Physics MCQs (+3 / −1 / 0)',
      difficulty: 'M.Sc. Physics',
      mode: 'Online CBT',
      questionTypes: '100 MCQs · 300 Marks · 120 Min',
      coverage: 'Physics only — M.Sc. Physics level (no General Aptitude/English/GK)',
      validity: 'Open access — Start Test enabled once each test is uploaded & validated',
      description: 'Dedicated BARC OCES/DGFS Physics 2027 Online Computer-Based Test Series featuring 10 modular full-length tests of 100 Physics-only MCQs each (300 marks, 120 minutes, +3 correct, −1 incorrect, 0 unattempted), built-in virtual scientific calculator, KaTeX equations, performance analysis, and post-submission answer review. Practice pattern subject to the official BARC 2027 examination notification.',
      themeKey: 'orange-amber',
      gradient: 'linear-gradient(135deg, #DC2626 0%, #EA580C 100%)',
      accentColor: '#DC2626',
      secondaryColor: '#EA580C',
      softBg: 'rgba(220, 38, 38, 0.09)',
      defaultDurationMin: 120,
      defaultMaxMarks: 300,
      defaultPositiveMarks: 3,
      defaultNegativeMarks: 1,
      defaultSections: [
        { name: 'Physics (M.Sc. Level MCQ)', positiveMarks: 3, negativeMarks: 1 }
      ],
      topics: [
        'Mathematical Physics',
        'Classical Mechanics & Relativity',
        'Quantum Mechanics',
        'Electromagnetic Theory & Optics',
        'Thermodynamics & Stat. Mech.',
        'Atomic, Molecular & Nuclear Physics',
        'Solid State Physics',
        'Electronics & Digital Electronics'
      ],
      highlights: [
        '10 Structured Tests (100 MCQs each · 300 Marks)',
        '120 Minutes CBT Timer with Auto-Save & Palette (1–100)',
        'BARC Marking: +3 Correct, −1 Incorrect, 0 Unattempted',
        'Built-in Scientific Calculator (DEG/RAD, n!, EXP, Memory)',
        'Standard KaTeX Physics Equations & Answer Review',
        'Modular Lazy Loading — Only Selected Test Is Loaded'
      ],
      syllabus: [
        { unit: 'Mathematical Physics', details: 'Vector calculus, matrices & eigenvalues, Cayley–Hamilton theorem, complex analysis & residues, Fourier/Laplace transforms, differential equations, special functions & Dirac delta.' },
        { unit: 'Classical Mechanics & Special Relativity', details: 'Lagrangian & Hamiltonian mechanics, Poisson brackets, central forces, small oscillations, rigid body dynamics, Lorentz transformations & relativistic energy-momentum.' },
        { unit: 'Quantum Mechanics', details: 'Operators & commutators, Schrödinger equation, harmonic oscillator, angular momentum, perturbation theory, spin & Pauli matrices, scattering.' },
        { unit: 'Thermodynamics & Statistical Mechanics', details: 'Laws of thermodynamics, free energies, Maxwell relations, ensembles, partition functions, Maxwell–Boltzmann, Bose–Einstein & Fermi–Dirac statistics.' },
        { unit: 'Electromagnetic Theory & Optics', details: 'Electrostatics, magnetostatics, Maxwell equations, Poynting vector, skin depth, EM waves, interference, diffraction, lasers & radiation pressure.' },
        { unit: 'Atomic, Molecular & Nuclear Physics', details: 'Hydrogen spectrum, fine & hyperfine structure, nuclear models, radioactivity, beta decay, selection rules, nuclear forces & doubly magic nuclei.' },
        { unit: 'Solid State Physics', details: 'Crystal structures, Bravais lattices, Miller indices, Bragg diffraction, Debye model, free electron gas, semiconductors & superconductivity.' },
        { unit: 'Electronics & Digital Electronics', details: 'Diodes, Zener regulators, rectifiers, BJT/FET amplifiers, operational amplifiers, modulation, number systems, Boolean algebra, logic gates & ADC.' }
      ]
    },
    {
      slug: 'gate-physics-2027',
      title: 'GATE Physics 2027',
      subtitle: 'Full-Length Live Mock Test Series',
      isLiveBadge: true,
      examination: 'GATE PH',
      examFilter: 'GATE',
      subject: 'Physics',
      subjectFilter: 'Physics',
      session: '2027',
      totalTests: 10,
      priceInr: 0,
      isFreeSeries: false,
      testPattern: '65 Qs · 100 Marks · MCQ, MSQ & NAT',
      difficulty: 'GATE Standard',
      mode: 'Online CBT',
      questionTypes: 'MCQ, MSQ and NAT',
      coverage: 'Part A – General Aptitude (15 Marks) + Part B – Physics (85 Marks)',
      validity: 'Open access — Live tests unlock per uploaded schedule (Tests 1–3 Live, 4–10 Coming Soon)',
      description: 'Dedicated GATE Physics 2027 Full-Length Live Mock Test Series featuring 10 structured CBT examinations strictly matching the GATE PH pattern: 65 text-based & LaTeX questions (10 General Aptitude = 15 marks + 55 Physics = 85 marks = 100 marks), 180-minute persistent deadline timer, virtual scientific calculator, MCQ (−1/3, −2/3), MSQ (exact set match, 0 negative), NAT (range/tolerance, 0 negative), full-precision scoring, and detailed post-submission analysis.',
      themeKey: 'royal-violet',
      gradient: 'linear-gradient(135deg, #1E3A8A 0%, #7C3AED 100%)',
      accentColor: '#4F46E5',
      secondaryColor: '#7C3AED',
      softBg: 'rgba(79, 70, 229, 0.09)',
      defaultDurationMin: 180,
      defaultMaxMarks: 100,
      defaultPositiveMarks: 1,
      defaultNegativeMarks: 0.3333333333333333,
      defaultSections: [
        { name: 'General Aptitude', positiveMarks: 1, negativeMarks: 0.3333333333333333 },
        { name: 'Physics', positiveMarks: 1, negativeMarks: 0.3333333333333333 }
      ],
      topics: [
        'General Aptitude (15 Marks)',
        'Mathematical Physics',
        'Classical Mechanics',
        'Electromagnetic Theory',
        'Quantum Mechanics',
        'Thermodynamics & Stat. Mech.',
        'Atomic & Molecular Physics',
        'Solid State Physics',
        'Electronics',
        'Nuclear & Particle Physics'
      ],
      highlights: [
        '10 Full-Length Tests (65 Qs · 100 Marks · 180 Minutes)',
        'Part A General Aptitude (15 Marks) + Part B Physics (85 Marks)',
        'MCQ (−1/3 & −2/3), MSQ (No Partial, 0 Neg) & NAT (0 Neg)',
        '5-Status GATE Question Palette & Persistent 180-Min Timer',
        'Built-in Virtual Scientific Calculator & Full KaTeX Math',
        'Section, Subject, Topic & MCQ/MSQ/NAT Result Dashboard'
      ],
      syllabus: [
        { unit: 'Part A – General Aptitude (15 Marks · Q1–Q10)', details: 'Verbal aptitude, quantitative aptitude, analytical aptitude, and text-based spatial aptitude. Q1–Q5 carry 1 mark each; Q6–Q10 carry 2 marks each.' },
        { unit: 'Mathematical Physics', details: 'Vector calculus, matrices & eigenvalues, complex analysis & residues, differential equations, Fourier/Laplace transforms, Beta/Gamma functions, tensors & special functions.' },
        { unit: 'Classical Mechanics', details: 'Lagrangian & Hamiltonian mechanics, Poisson brackets, action-angle variables, central force motion, small oscillations, rigid bodies & special relativity.' },
        { unit: 'Electromagnetic Theory', details: 'Electrostatics, boundary value problems, method of images, magnetostatics, Maxwell equations, EM waves, Poynting vector, radiation & waveguides.' },
        { unit: 'Quantum Mechanics', details: 'Operators & commutators, potential wells/steps, harmonic oscillator, angular momentum, spin, perturbation theory & scattering.' },
        { unit: 'Thermodynamics & Statistical Mechanics', details: 'Laws of thermodynamics, free energies, Maxwell relations, ensembles, Ising model, Maxwell–Boltzmann, Bose–Einstein & Fermi–Dirac statistics.' },
        { unit: 'Atomic & Molecular Physics', details: 'Atomic spectra, Zeeman effect, Hund\'s rules, laser cooling & linewidth, rotational/vibrational/Raman spectroscopy & Doppler broadening.' },
        { unit: 'Solid State Physics', details: 'Crystal structures, Bragg diffraction, graphene & band dispersion, effective mass, density of states, semiconductors, Hall effect & BCS superconductivity.' },
        { unit: 'Electronics & Nuclear / Particle Physics', details: 'BJT, op-amps, Schmitt trigger, Boolean algebra & NAND gates, solar cells, nuclear shell model, mirror nuclei, beta decay, Rutherford scattering & conservation laws.' }
      ]
    }
  ];

  // Scientific inline SVG watermarks per package theme (original Physics Academy art)
  function getPackageIllustrationSvg(pkg) {
    const color = pkg.accentColor || '#2563EB';
    const sec = pkg.secondaryColor || '#7C3AED';
    switch (pkg.themeKey) {
      case 'royal-violet':
        return `<svg viewBox="0 0 120 120" fill="none" class="ts-card-motif" aria-hidden="true">
          <ellipse cx="60" cy="60" rx="46" ry="18" stroke="${color}" stroke-width="1.6" transform="rotate(-24 60 60)"/>
          <ellipse cx="60" cy="60" rx="46" ry="18" stroke="${sec}" stroke-width="1.6" transform="rotate(36 60 60)"/>
          <ellipse cx="60" cy="60" rx="46" ry="18" stroke="${color}" stroke-width="1.4" stroke-dasharray="4 4" transform="rotate(96 60 60)"/>
          <circle cx="60" cy="60" r="8" fill="${sec}" opacity="0.25"/>
          <circle cx="60" cy="60" r="4" fill="${color}"/>
        </svg>`;
      case 'cyan-teal':
        return `<svg viewBox="0 0 120 120" fill="none" class="ts-card-motif" aria-hidden="true">
          <path d="M12 88 L34 62 L56 70 L78 36 L106 24" stroke="${color}" stroke-width="2.2" stroke-linecap="round"/>
          <rect x="20" y="74" width="12" height="30" rx="3" fill="${sec}" opacity="0.2"/>
          <rect x="44" y="54" width="12" height="50" rx="3" fill="${color}" opacity="0.22"/>
          <rect x="68" y="42" width="12" height="62" rx="3" fill="${sec}" opacity="0.25"/>
          <circle cx="78" cy="36" r="4" fill="${color}"/>
          <circle cx="106" cy="24" r="4.5" fill="${sec}"/>
        </svg>`;
      case 'deep-indigo':
        return `<svg viewBox="0 0 120 120" fill="none" class="ts-card-motif" aria-hidden="true">
          <path d="M10 60 Q28 18 46 60 T82 60 T112 60" stroke="${color}" stroke-width="2.2" fill="none"/>
          <path d="M10 60 Q28 96 46 60 T82 60 T112 60" stroke="${sec}" stroke-width="1.6" stroke-dasharray="4 3" fill="none"/>
          <line x1="10" y1="60" x2="112" y2="60" stroke="${sec}" stroke-width="1" opacity="0.4"/>
          <text x="72" y="28" fill="${sec}" font-size="18" font-family="serif" font-style="italic">&#968;</text>
        </svg>`;
      case 'orange-amber':
        return `<svg viewBox="0 0 120 120" fill="none" class="ts-card-motif" aria-hidden="true">
          <polygon points="60,16 102,42 86,92 34,92 18,42" stroke="${color}" stroke-width="1.8" fill="none"/>
          <polygon points="60,30 88,48 78,80 42,80 32,48" stroke="${sec}" stroke-width="1.5" stroke-dasharray="3 3" fill="none"/>
          <circle cx="60" cy="58" r="10" stroke="${color}" stroke-width="1.8"/>
          <text x="53" y="63" fill="${sec}" font-size="14" font-weight="700">&#931;</text>
        </svg>`;
      default:
        return `<svg viewBox="0 0 120 120" fill="none" class="ts-card-motif" aria-hidden="true">
          <rect x="20" y="24" width="80" height="72" rx="12" stroke="${color}" stroke-width="1.6" opacity="0.7"/>
          <path d="M24 72 C42 36, 58 88, 76 48 S96 58, 100 34" stroke="${sec}" stroke-width="2.2" fill="none"/>
          <circle cx="48" cy="48" r="3.5" fill="${color}"/>
          <circle cx="76" cy="48" r="3.5" fill="${sec}"/>
        </svg>`;
    }
  }

  function getPackageIconSvg(pkg) {
    switch (pkg.themeKey) {
      case 'royal-violet':
        return `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="2.2"/><ellipse cx="12" cy="12" rx="10" ry="4.2"/><ellipse cx="12" cy="12" rx="10" ry="4.2" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4.2" transform="rotate(120 12 12)"/></svg>`;
      case 'cyan-teal':
        return `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 3v18h18"/><path d="M7 15l4-4 4 3 5-7"/></svg>`;
      case 'deep-indigo':
        return `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 12c2.5-6 5.5-6 8 0s5.5 6 8 0 2.5-3 4 0"/><circle cx="12" cy="12" r="9" opacity="0.35"/></svg>`;
      case 'orange-amber':
        return `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 20 7 20 17 12 22 4 17 4 7 12 2"/><circle cx="12" cy="12" r="3"/></svg>`;
      default:
        return `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19h16"/><path d="M4 15c3-7 6-7 8 0s5 7 8-2"/><circle cx="12" cy="5" r="2"/></svg>`;
    }
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function sanitizeAssetUrl(url) {
    const raw = String(url || '').trim();
    if (!raw) return '';
    if (/^(https?:\/\/|images\/|\/images\/|data:image\/(png|jpeg|jpg|webp|svg\+xml);base64,)/i.test(raw)) {
      return raw;
    }
    return '';
  }

  function readJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return parsed !== null && parsed !== undefined ? parsed : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function writeJson(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      return false;
    }
  }

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function createDefaultSlotsForPackage(pkg) {
    const slots = [];
    const total = Number(pkg.totalTests || 10);
    for (let i = 1; i <= total; i++) {
      const numStr = String(i).padStart(2, '0');
      slots.push({
        id: `${pkg.slug}__test-${numStr}`,
        packageSlug: pkg.slug,
        slotNumber: i,
        title: pkg.slug === 'barc-physics-2027'
          ? `BARC Physics 2027 – Test Series ${numStr}`
          : (pkg.slug === 'gate-physics-2027' ? `GATE Physics 2027 – Test Series ${i}` : `Test ${numStr}`),
        testCategory: (pkg.slug === 'barc-physics-2027' || pkg.slug === 'gate-physics-2027') ? 'full' : 'topic',
        sections: clone(pkg.defaultSections || [{ name: 'Physics', positiveMarks: 4, negativeMarks: 1 }]),
        durationMinutes: pkg.defaultDurationMin || 90,
        maxMarks: pkg.slug === 'barc-physics-2027' ? 300 : (pkg.slug === 'gate-physics-2027' ? 100 : 0),
        positiveMarks: pkg.defaultPositiveMarks !== undefined ? pkg.defaultPositiveMarks : 4,
        negativeMarks: pkg.defaultNegativeMarks !== undefined ? pkg.defaultNegativeMarks : 1,
        difficulty: pkg.difficulty || 'Examination-oriented',
        attemptLimit: (pkg.slug === 'barc-physics-2027' || pkg.slug === 'gate-physics-2027') ? 'Unlimited' : 3,
        status: 'coming_soon', // 'coming_soon' | 'scheduled' | 'draft' | 'published'
        scheduledAt: '',
        releaseDate: '',
        releaseTime: '',
        regOpen: '',
        regClose: '',
        windowClose: '',
        resultPublishAt: '',
        practiceMode: true,
        instructions: '',
        updatedAt: null
      });
    }
    return slots;
  }

  function loadPackages() {
    const stored = readJson(STORAGE_KEYS.packages, null);
    if (!Array.isArray(stored) || stored.length === 0) {
      const seeded = clone(DEFAULT_PACKAGES);
      writeJson(STORAGE_KEYS.packages, seeded);
      return seeded;
    }
    // Preserve official 5 packages & allow admin overrides/custom additions without duplicates
    const map = {};
    DEFAULT_PACKAGES.forEach((p) => { map[p.slug] = clone(p); });
    stored.forEach((p) => {
      if (p && p.slug) {
        const def = map[p.slug];
        const merged = Object.assign({}, def || {}, p);
        if (def) {
          // Always keep authoritative official pricing, free/paid flags & lifetime validity from DEFAULT_PACKAGES
          merged.priceInr = def.priceInr;
          merged.isFreeSeries = def.isFreeSeries;
          if (!def.isFreeSeries && Number(def.priceInr) > 0) {
            merged.validity = def.validity;
            if (!Array.isArray(merged.highlights) || merged.highlights.some((h) => /\(FREE\)|FREE/i.test(String(h)))) {
              merged.highlights = clone(def.highlights);
            }
          }
          if (def.slug === 'iit-jam-physics-2027' || def.slug === 'barc-physics-2027' || def.slug === 'gate-physics-2027') {
            merged.title = def.title;
            merged.subtitle = def.subtitle;
            merged.isLiveBadge = def.isLiveBadge;
            merged.description = def.description;
            merged.coverage = def.coverage;
            merged.highlights = clone(def.highlights);
            merged.defaultDurationMin = def.defaultDurationMin;
            merged.defaultMaxMarks = def.defaultMaxMarks;
            merged.defaultPositiveMarks = def.defaultPositiveMarks;
            merged.defaultNegativeMarks = def.defaultNegativeMarks;
          }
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
          themeKey: 'royal-violet',
          gradient: 'linear-gradient(135deg, #2563EB, #7C3AED)',
          accentColor: '#2563EB',
          secondaryColor: '#7C3AED',
          softBg: 'rgba(37, 99, 235, 0.08)',
          priceInr: 0,
          totalTests: 10,
          mode: 'Online CBT',
          topics: [],
          highlights: [],
          syllabus: []
        }, pkgUpdate);
    if (idx >= 0) list[idx] = merged;
    else list.push(merged);
    writeJson(STORAGE_KEYS.packages, list);
    ensurePackageSlots(merged.slug);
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
        stored[pkg.slug] = createDefaultSlotsForPackage(pkg);
        dirty = true;
      } else {
        // Ensure exact slot count 1..pkg.totalTests
        const existingMap = {};
        stored[pkg.slug].forEach((s) => { existingMap[Number(s.slotNumber)] = s; });
        const normalized = [];
        for (let i = 1; i <= Number(pkg.totalTests || 10); i++) {
          const numStr = String(i).padStart(2, '0');
          normalized.push(existingMap[i] || {
            id: `${pkg.slug}__test-${numStr}`,
            packageSlug: pkg.slug,
            slotNumber: i,
            title: pkg.slug === 'barc-physics-2027'
              ? `BARC Physics 2027 – Test Series ${numStr}`
              : (pkg.slug === 'gate-physics-2027' ? `GATE Physics 2027 – Test Series ${i}` : `Test ${numStr}`),
            testCategory: (pkg.slug === 'barc-physics-2027' || pkg.slug === 'gate-physics-2027') ? 'full' : 'topic',
            sections: clone(pkg.defaultSections || [{ name: 'Physics', positiveMarks: 4, negativeMarks: 1 }]),
            durationMinutes: pkg.defaultDurationMin || 90,
            maxMarks: pkg.slug === 'barc-physics-2027' ? 300 : (pkg.slug === 'gate-physics-2027' ? 100 : 0),
            positiveMarks: pkg.defaultPositiveMarks !== undefined ? pkg.defaultPositiveMarks : 4,
            negativeMarks: pkg.defaultNegativeMarks !== undefined ? pkg.defaultNegativeMarks : 1,
            difficulty: pkg.difficulty || 'Examination-oriented',
            attemptLimit: (pkg.slug === 'barc-physics-2027' || pkg.slug === 'gate-physics-2027') ? 'Unlimited' : 3,
            status: 'coming_soon',
            scheduledAt: '',
            instructions: '',
            updatedAt: null
          });
        }
        if (normalized.length !== stored[pkg.slug].length) dirty = true;
        stored[pkg.slug] = normalized;
      }
    });
    if (dirty) writeJson(STORAGE_KEYS.slots, stored);
    seedPreloadedTestSeries(stored);
    return stored;
  }

  function buildFreeSlice(dataObj, srcPrefix, dstPrefix, labelPrefix, liveCount) {
    if (!dataObj || typeof dataObj !== 'object') return null;
    const out = {};
    for (let i = 1; i <= liveCount; i++) {
      const pad = '0' + i;
      const srcKey = srcPrefix + '__test-' + pad;
      const dstKey = dstPrefix + '__test-' + pad;
      if (dataObj[srcKey]) {
        out[dstKey] = Object.assign({}, dataObj[srcKey], {
          title: labelPrefix + ' – Free Test ' + pad
        });
      }
    }
    return out;
  }

  const ADMIN_EDITED_SLOTS_KEY = 'pa_ts_admin_edited_slots_v1';
  const memorySeed = {
    built: false,
    questions: {},
    keys: {},
    slots: {}
  };

  function getAdminEditedSlotSet() {
    const arr = readJson(ADMIN_EDITED_SLOTS_KEY, []);
    return new Set(Array.isArray(arr) ? arr : []);
  }

  function markSlotAdminEdited(slotId) {
    if (!slotId) return;
    const set = getAdminEditedSlotSet();
    set.add(slotId);
    writeJson(ADMIN_EDITED_SLOTS_KEY, Array.from(set));
  }

  // Lightweight metadata ONLY for server-backed lazy Test Series (zero questions/keys exposed publicly)
  const PROTECTED_SLOT_METADATA = (() => {
    const out = {};
    for (let i = 1; i <= 10; i++) {
      const pad = String(i).padStart(2, '0');
      const id = `iit-jam-physics-2027__test-${pad}`;
      out[id] = {
        pkgSlug: 'iit-jam-physics-2027',
        title: `IIT JAM Physics 2027 – Test Series ${pad}`,
        status: 'published',
        questionCount: 60,
        durationMinutes: 180,
        maxMarks: 100,
        positiveMarks: 1,
        negativeMarks: 0.3333,
        testCategory: 'full',
        protected: true
      };
    }
    // BARC Physics 2027 – all 10 Test Series (01–10) published & server-backed
    for (let i = 1; i <= 10; i++) {
      const pad = String(i).padStart(2, '0');
      const id = `barc-physics-2027__test-${pad}`;
      out[id] = {
        pkgSlug: 'barc-physics-2027',
        title: `BARC Physics 2027 – Test Series ${pad}`,
        status: 'published',
        questionCount: 100,
        durationMinutes: 120,
        maxMarks: 300,
        positiveMarks: 3,
        negativeMarks: 1,
        testCategory: 'full',
        protected: true
      };
    }
    // GATE Physics 2027 – Test Series 1–3 published & server-backed; 4–10 remain empty & coming_soon
    for (let i = 1; i <= 3; i++) {
      const pad = String(i).padStart(2, '0');
      const id = `gate-physics-2027__test-${pad}`;
      out[id] = {
        pkgSlug: 'gate-physics-2027',
        title: `GATE Physics 2027 – Test Series ${i}`,
        status: 'published',
        questionCount: 65,
        durationMinutes: 180,
        maxMarks: 100,
        positiveMarks: 1,
        negativeMarks: 0.3333333333333333,
        testCategory: 'full',
        protected: true
      };
    }
    return out;
  })();

  function getPreloadedDatasetList() {
    return [
      { data: global.TIFR_PHYSICS_TS_2027_DATA, pkgSlug: 'tifr-physics-2027', defaultDur: 180, defaultMax: 150, defaultPos: 3, defaultNeg: 1 },
      { data: global.GATE_GA_TS_2027_DATA, pkgSlug: 'gate-ga-2027', defaultDur: 25, defaultMax: 15, defaultPos: 1, defaultNeg: 0.3333 },
      { data: global.CSIR_GA_TS_2027_DATA, pkgSlug: 'csir-net-ga-dec-2026', defaultDur: 30, defaultMax: 40, defaultPos: 2, defaultNeg: 0.5 },
      { data: global.CSIR_PHYSICS_TS_2027_DATA, pkgSlug: 'csir-net-physics-dec-2026', defaultDur: 180, defaultMax: 200, defaultPos: 2, defaultNeg: 0.5 },
      { data: buildFreeSlice(global.CSIR_PHYSICS_TS_2027_DATA, 'csir-net-physics-dec-2026', 'csir-net-physics-free-2027', 'CSIR-NET Physical Science 2027', 2), pkgSlug: 'csir-net-physics-free-2027', defaultDur: 180, defaultMax: 200, defaultPos: 2, defaultNeg: 0.5 },
      { data: buildFreeSlice(global.CSIR_GA_TS_2027_DATA, 'csir-net-ga-dec-2026', 'csir-net-ga-free-2027', 'CSIR-NET General Aptitude 2027', 3), pkgSlug: 'csir-net-ga-free-2027', defaultDur: 30, defaultMax: 40, defaultPos: 2, defaultNeg: 0.5 },
      { data: buildFreeSlice(global.TIFR_PHYSICS_TS_2027_DATA, 'tifr-physics-2027', 'tifr-physics-free-2027', 'TIFR Physics 2027', 2), pkgSlug: 'tifr-physics-free-2027', defaultDur: 180, defaultMax: 150, defaultPos: 3, defaultNeg: 1 }
    ];
  }

  // Build authoritative in-memory store directly from loaded JS globals so mobile browsers
  // NEVER fail with QuotaExceededError or falsely display "Coming Soon".
  function buildMemorySeed() {
    const letters = ['A', 'B', 'C', 'D'];
    const normalizeOptIdx = (v) => {
      if (typeof v === 'number' && Number.isInteger(v) && v >= 0 && v < letters.length) return v;
      const s = String(v === undefined || v === null ? '' : v).trim().toUpperCase();
      if (/^[0-3]$/.test(s)) return Number(s);
      return letters.indexOf(s);
    };

    const datasets = getPreloadedDatasetList();
    let count = 0;
    datasets.forEach((ds) => {
      if (!ds.data) return;
      Object.keys(ds.data).forEach((testId) => {
        const entry = ds.data[testId];
        if (!entry || !Array.isArray(entry.questions) || entry.questions.length === 0) return;

        const cleanQs = [];
        const keyMap = {};
        entry.questions.forEach((q, idx) => {
          const { correctOption, correctIndex, correctIndices, correctAnswer, ...rest } = q;
          rest.number = q.number !== undefined ? q.number : (q.questionNumber !== undefined ? q.questionNumber : (idx + 1));
          rest.id = q.id || ('q' + rest.number);
          rest.question = q.question || q.questionText || '';
          if (q.positiveMarks !== undefined) rest.marks = Number(q.positiveMarks);
          if (q.negativeMarks !== undefined) rest.negMarks = Number(q.negativeMarks);
          cleanQs.push(rest);
          if (correctOption !== undefined && correctOption !== null) {
            if (q.type === 'NAT') {
              keyMap[rest.id] = { correctAnswer: String(correctOption).trim() };
            } else if (q.type === 'MSQ' && Array.isArray(correctOption)) {
              keyMap[rest.id] = {
                correctIndices: Array.from(new Set(
                  correctOption.map(normalizeOptIdx).filter((i) => i >= 0 && i < letters.length)
                )).sort((a, b) => a - b)
              };
            } else if (typeof correctOption === 'number' || typeof correctOption === 'string') {
              const idxNorm = normalizeOptIdx(correctOption);
              keyMap[rest.id] = idxNorm >= 0 ? { correctIndex: idxNorm } : correctOption;
            } else {
              keyMap[rest.id] = correctOption;
            }
          } else if (correctIndex !== undefined && correctIndex !== null) {
            const idxNorm = normalizeOptIdx(correctIndex);
            keyMap[rest.id] = { correctIndex: idxNorm >= 0 ? idxNorm : Number(correctIndex) };
          } else if (Array.isArray(correctIndices)) {
            keyMap[rest.id] = {
              correctIndices: Array.from(new Set(
                correctIndices.map(normalizeOptIdx).filter((i) => i >= 0 && i < letters.length)
              )).sort((a, b) => a - b)
            };
          } else if (correctAnswer !== undefined && correctAnswer !== null) {
            keyMap[rest.id] = { correctAnswer: String(correctAnswer).trim() };
          }
        });

        const computedMax = entry.questions.reduce((sum, q) => sum + Number(q.positiveMarks !== undefined ? q.positiveMarks : ds.defaultPos), 0);
        memorySeed.questions[testId] = cleanQs;
        memorySeed.keys[testId] = keyMap;
        memorySeed.slots[testId] = {
          pkgSlug: ds.pkgSlug,
          title: entry.title || testId,
          status: 'published',
          durationMinutes: Number(entry.durationMinutes || ds.defaultDur),
          maxMarks: Number(entry.totalMarks || computedMax || ds.defaultMax),
          positiveMarks: ds.defaultPos,
          negativeMarks: ds.defaultNeg,
          testCategory: 'full'
        };
        count++;
      });
    });
    // Always register metadata-only slots for server-protected paid Test Series
    Object.keys(PROTECTED_SLOT_METADATA).forEach((slotId) => {
      memorySeed.slots[slotId] = Object.assign({}, PROTECTED_SLOT_METADATA[slotId]);
      count++;
    });
    if (count > 0) memorySeed.built = true;
  }

  function isProtectedSlot(slotId) {
    return Boolean(slotId && Object.prototype.hasOwnProperty.call(PROTECTED_SLOT_METADATA, slotId));
  }

  function buildAuthHeaders(extra) {
    const headers = Object.assign({}, extra || {});
    const tok = global.PurchaseStore && typeof global.PurchaseStore.getAccessToken === 'function'
      ? global.PurchaseStore.getAccessToken()
      : '';
    if (tok) headers.Authorization = `Bearer ${tok}`;
    return headers;
  }

  async function ensureSlotLoaded(slotId) {
    if (!isProtectedSlot(slotId)) return true;
    if (Array.isArray(memorySeed.questions[slotId]) && memorySeed.questions[slotId].length > 0) return true;
    const cfg = global.PA_PLATFORM_CONFIG || {};
    const apiBase = (cfg.paymentApiBaseUrl || (global.location ? global.location.origin : '')).replace(/\/$/, '');
    const res = await fetch(`${apiBase}/api/test-series-content?slotId=${encodeURIComponent(slotId)}`, {
      method: 'GET',
      credentials: 'include',
      cache: 'no-store',
      headers: buildAuthHeaders()
    });
    if (!res.ok) {
      let msg = res.status === 403 ? 'Purchase required to access this Test Series.' : `Failed to load test content (${res.status}).`;
      try {
        const errData = await res.json();
        if (errData && errData.error) msg = errData.error;
      } catch (e) {}
      const err = new Error(msg);
      err.status = res.status;
      throw err;
    }
    const payload = await res.json();
    if (!payload || !Array.isArray(payload.questions) || payload.questions.length === 0) {
      throw new Error('Test content returned empty.');
    }
    memorySeed.questions[slotId] = payload.questions;
    return true;
  }

  function seedPreloadedTestSeries(slotsMap) {
    if (!memorySeed.built) buildMemorySeed();

    const adminEdited = getAdminEditedSlotSet();
    let changedSlots = false;

    // Apply authoritative published metadata directly onto slotsMap in memory
    Object.keys(memorySeed.slots).forEach((testId) => {
      const meta = memorySeed.slots[testId];
      const pkgSlots = slotsMap[meta.pkgSlug];
      if (!Array.isArray(pkgSlots)) return;
      const slot = pkgSlots.find((s) => s.id === testId);
      if (!slot) return;
      if (!adminEdited.has(testId)) {
        if (
          slot.status !== 'published' ||
          slot.maxMarks !== meta.maxMarks ||
          slot.durationMinutes !== meta.durationMinutes ||
          slot.testCategory !== 'full' ||
          slot.title !== meta.title
        ) {
          slot.title = meta.title;
          slot.status = 'published';
          slot.durationMinutes = meta.durationMinutes;
          slot.maxMarks = meta.maxMarks;
          slot.positiveMarks = meta.positiveMarks;
          slot.negativeMarks = meta.negativeMarks;
          slot.testCategory = 'full';
          slot.updatedAt = slot.updatedAt || new Date().toISOString();
          changedSlots = true;
        }
      }
    });

    // Reclaim redundant built-in question/key blobs from localStorage (never touches purchases,
    // attempts, history, live exam progress, or admin-edited/custom slots).
    const SEED_VERSION = '2027-01-02-v17';
    if (memorySeed.built && localStorage.getItem('pa_ts_seed_version') !== SEED_VERSION) {
      const rawQ = readJson(STORAGE_KEYS.questions, {});
      const rawK = readJson(STORAGE_KEYS.keys, {});
      let pruned = false;
      Object.keys(memorySeed.questions).concat(Object.keys(PROTECTED_SLOT_METADATA)).forEach((testId) => {
        if (adminEdited.has(testId)) return;
        if (Object.prototype.hasOwnProperty.call(rawQ, testId)) {
          delete rawQ[testId];
          pruned = true;
        }
        if (Object.prototype.hasOwnProperty.call(rawK, testId)) {
          delete rawK[testId];
          pruned = true;
        }
      });
      if (pruned) {
        writeJson(STORAGE_KEYS.questions, rawQ);
        writeJson(STORAGE_KEYS.keys, rawK);
      }
      try { localStorage.setItem('pa_ts_seed_version', SEED_VERSION); } catch (e) {}
    }

    if (changedSlots) writeJson(STORAGE_KEYS.slots, slotsMap);
  }

  function ensurePackageSlots(slug) {
    const all = loadAllSlots();
    return all[slug] || [];
  }

  function getSlotsForPackage(slug) {
    const all = loadAllSlots();
    return clone(all[slug] || []);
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
        const updated = Object.assign({}, all[slug][idx], patch, { updatedAt: new Date().toISOString() });
        all[slug][idx] = updated;
        writeJson(STORAGE_KEYS.slots, all);
        return updated;
      }
    }
    return null;
  }

  function loadAllQuestionsRaw() {
    if (!memorySeed.built) buildMemorySeed();
    const local = readJson(STORAGE_KEYS.questions, {});
    return Object.assign({}, memorySeed.questions, local);
  }

  function loadAllKeysRaw() {
    if (!memorySeed.built) buildMemorySeed();
    const local = readJson(STORAGE_KEYS.keys, {});
    return Object.assign({}, memorySeed.keys, local);
  }

  function getSlotQuestionCount(slotId) {
    if (!memorySeed.built) buildMemorySeed();
    if (isProtectedSlot(slotId) && memorySeed.slots[slotId]) {
      return Number(memorySeed.slots[slotId].questionCount || 0);
    }
    const allQ = loadAllQuestionsRaw();
    return Array.isArray(allQ[slotId]) ? allQ[slotId].length : 0;
  }

  function getSlotComputedMaxMarks(slot) {
    if (!slot) return 0;
    const allQ = loadAllQuestionsRaw();
    const qs = Array.isArray(allQ[slot.id]) ? allQ[slot.id] : [];
    if (Number(slot.maxMarks) > 0) return Number(slot.maxMarks);
    if (qs.length === 0) return 0;
    const sum = qs.reduce((acc, q) => acc + Number(q.marks !== undefined ? q.marks : (slot.positiveMarks || 0)), 0);
    return Number(sum.toFixed(2));
  }

  function stripKeyFields(q) {
    if (!q) return q;
    const copy = clone(q);
    delete copy.ans;
    delete copy.correctOption;
    delete copy.correctIndex;
    delete copy.correctIndices;
    delete copy.correctAnswer;
    delete copy.tolerance;
    delete copy.rangeMin;
    delete copy.rangeMax;
    delete copy.conceptualExplanation;
    delete copy.relevantFormulas;
    delete copy.stepwiseSolution;
    delete copy.solutionDiagramUrl;
    return copy;
  }

  function getStudentTestQuestions(slotId) {
    if (!memorySeed.built) buildMemorySeed();
    if (isProtectedSlot(slotId)) {
      const list = Array.isArray(memorySeed.questions[slotId]) ? memorySeed.questions[slotId] : [];
      return list.map(stripKeyFields);
    }
    const allQ = loadAllQuestionsRaw();
    const list = Array.isArray(allQ[slotId]) ? allQ[slotId] : [];
    return list.map(stripKeyFields);
  }

  function getAdminSlotQuestionsWithKeys(slotId) {
    const allQ = loadAllQuestionsRaw();
    const allK = loadAllKeysRaw();
    const list = Array.isArray(allQ[slotId]) ? allQ[slotId] : [];
    const keyMap = allK[slotId] || {};
    return list.map((q) => Object.assign({}, q, keyMap[q.id] || {}));
  }

  function addOrUpdateTestQuestion(slotId, item) {
    if (!slotId || !item) return null;
    const allQ = loadAllQuestionsRaw();
    const allK = loadAllKeysRaw();
    const qArr = Array.isArray(allQ[slotId]) ? allQ[slotId] : [];
    const kObj = allK[slotId] || {};

    const num = Number(item.number || (qArr.length + 1));
    const qId = item.id || `${slotId}__q${num}`;
    const qType = ['MCQ', 'MSQ', 'NAT'].includes(String(item.type || 'MCQ').toUpperCase())
      ? String(item.type || 'MCQ').toUpperCase()
      : 'MCQ';

    const cleanQ = {
      id: qId,
      number: num,
      section: item.section || 'Physics',
      part: item.section || 'Physics',
      subj: item.subject || item.subj || 'Physics',
      topic: item.topic || item.subject || 'General Physics',
      type: qType,
      difficulty: item.difficulty || 'Moderate',
      marks: Number(item.marks !== undefined ? item.marks : 4),
      negMarks: Number(item.negMarks !== undefined ? item.negMarks : (qType === 'MCQ' ? 1 : 0)),
      question: String(item.question || '').trim(),
      options: qType === 'NAT' ? [] : (Array.isArray(item.options) ? item.options.slice(0, 4).map((o) => String(o || '').trim()) : ['', '', '', '']),
      inputUnitLabel: String(item.inputUnitLabel || item.unit || '').trim(),
      questionDiagramUrl: sanitizeAssetUrl(item.questionDiagramUrl || '')
    };
    cleanQ.marksDisplay = `+${cleanQ.marks.toFixed(2)} / -${cleanQ.negMarks.toFixed(2)}`;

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
    markSlotAdminEdited(slotId);
    writeJson(STORAGE_KEYS.questions, localQ);
    writeJson(STORAGE_KEYS.keys, localK);
    return { question: cleanQ, key: cleanK };
  }

  function deleteTestQuestion(slotId, qId) {
    const allQ = loadAllQuestionsRaw();
    const allK = loadAllKeysRaw();
    const qArr = Array.isArray(allQ[slotId]) ? allQ[slotId].filter((q) => q.id !== qId) : [];
    qArr.forEach((q, idx) => { q.number = idx + 1; });
    const kObj = Object.assign({}, allK[slotId] || {});
    delete kObj[qId];
    const localQ = readJson(STORAGE_KEYS.questions, {});
    const localK = readJson(STORAGE_KEYS.keys, {});
    localQ[slotId] = qArr;
    localK[slotId] = kObj;
    markSlotAdminEdited(slotId);
    writeJson(STORAGE_KEYS.questions, localQ);
    writeJson(STORAGE_KEYS.keys, localK);
  }

  // Parse bulk Markdown or JSON into question items for Admin Test Series importer
  function parseBulkQuestionsInput(rawText) {
    const text = String(rawText || '').trim();
    if (!text) return { items: [], errors: ['Input text is empty.'] };

    if (text.startsWith('[') || text.startsWith('{')) {
      try {
        const parsed = JSON.parse(text);
        const arr = Array.isArray(parsed) ? parsed : (parsed.questions || []);
        if (!Array.isArray(arr) || arr.length === 0) {
          return { items: [], errors: ['JSON must be a non-empty array or object with questions[].'] };
        }
        return { items: arr, errors: [] };
      } catch (e) {
        return { items: [], errors: ['Invalid JSON syntax: ' + e.message] };
      }
    }

    // Structured Markdown split by Q1., Q2., etc.
    const blocks = text.split(/(?:^|\n)(?=Q\d+\s*[.:])/i).map((b) => b.trim()).filter(Boolean);
    const items = [];
    const errors = [];

    blocks.forEach((block, bi) => {
      const lines = block.split(/\r?\n/);
      const headMatch = lines[0].match(/^Q(\d+)\s*[.:]\s*(.*)$/i);
      const qNum = headMatch ? parseInt(headMatch[1], 10) : (bi + 1);
      let firstLine = headMatch ? headMatch[2] : lines[0];

      let type = 'MCQ';
      let section = 'Physics';
      let subject = 'Physics';
      let topic = 'General Physics';
      let difficulty = 'Moderate';
      let marks = 4;
      let negMarks = 1;
      let unit = '';
      let qImg = '';
      let sImg = '';
      let conceptual = '';
      let formulas = '';
      let solution = '';
      let ansRaw = '';
      const opts = ['', '', '', ''];
      const stemLines = [];
      let activeField = 'stem';

      const allLines = [firstLine, ...lines.slice(1)];
      for (const lineRaw of allLines) {
        const l = lineRaw.trim();
        if (!l && activeField === 'stem') {
          stemLines.push('');
          continue;
        }
        if (/^Type\s*:\s*/i.test(l)) { type = l.replace(/^Type\s*:\s*/i, '').trim().toUpperCase(); activeField = ''; continue; }
        if (/^Section\s*:\s*/i.test(l)) { section = l.replace(/^Section\s*:\s*/i, '').trim(); activeField = ''; continue; }
        if (/^Subject\s*:\s*/i.test(l)) { subject = l.replace(/^Subject\s*:\s*/i, '').trim(); activeField = ''; continue; }
        if (/^Topic\s*:\s*/i.test(l)) { topic = l.replace(/^Topic\s*:\s*/i, '').trim(); activeField = ''; continue; }
        if (/^Difficulty\s*:\s*/i.test(l)) { difficulty = l.replace(/^Difficulty\s*:\s*/i, '').trim(); activeField = ''; continue; }
        if (/^Unit\s*:\s*/i.test(l)) { unit = l.replace(/^Unit\s*:\s*/i, '').trim(); activeField = ''; continue; }
        if (/^(QuestionImage|Image)\s*:\s*/i.test(l)) { qImg = l.replace(/^(QuestionImage|Image)\s*:\s*/i, '').trim(); activeField = ''; continue; }
        if (/^(SolutionImage|SolutionDiagram)\s*:\s*/i.test(l)) { sImg = l.replace(/^(SolutionImage|SolutionDiagram)\s*:\s*/i, '').trim(); activeField = ''; continue; }
        if (/^Marks\s*:\s*/i.test(l)) {
          const mStr = l.replace(/^Marks\s*:\s*/i, '');
          const posM = mStr.match(/\+?(\d+(?:\.\d+)?)/);
          const negM = mStr.match(/-\s*(\d+(?:\.\d+)?)/);
          if (posM) marks = parseFloat(posM[1]);
          if (negM) negMarks = parseFloat(negM[1]);
          activeField = '';
          continue;
        }
        const optMatch = l.match(/^(?:\(([A-Da-d])\)|([A-Da-d])[.)])\s+(.*)$/);
        if (optMatch) {
          const letter = (optMatch[1] || optMatch[2]).toUpperCase();
          opts[letter.charCodeAt(0) - 65] = optMatch[3].trim();
          activeField = 'opts';
          continue;
        }
        if (/^(?:Correct(?:\s+option|\s+answer)?|Answer)\s*:\s*/i.test(l)) {
          ansRaw = l.replace(/^(?:Correct(?:\s+option|\s+answer)?|Answer)\s*:\s*/i, '').trim();
          activeField = '';
          continue;
        }
        if (/^(?:Concept|Explanation)\s*:\s*/i.test(l)) {
          conceptual = l.replace(/^(?:Concept|Explanation)\s*:\s*/i, '').trim();
          activeField = 'conceptual';
          continue;
        }
        if (/^(?:Formulas?|Relevant\s+Formulas?)\s*:\s*/i.test(l)) {
          formulas = l.replace(/^(?:Formulas?|Relevant\s+Formulas?)\s*:\s*/i, '').trim();
          activeField = 'formulas';
          continue;
        }
        if (/^(?:Solution|Stepwise\s+Solution)\s*:\s*/i.test(l)) {
          solution = l.replace(/^(?:Solution|Stepwise\s+Solution)\s*:\s*/i, '').trim();
          activeField = 'solution';
          continue;
        }

        if (activeField === 'stem') stemLines.push(lineRaw);
        else if (activeField === 'conceptual') conceptual += (conceptual ? '\n' : '') + lineRaw;
        else if (activeField === 'formulas') formulas += (formulas ? '\n' : '') + lineRaw;
        else if (activeField === 'solution') solution += (solution ? '\n' : '') + lineRaw;
      }

      const stem = stemLines.join('\n').trim();
      if (!stem) {
        errors.push(`Q${qNum}: Missing question statement.`);
        return;
      }

      let correctIndex;
      let correctIndices;
      let correctAnswer;
      if (type === 'NAT') {
        correctAnswer = ansRaw;
      } else if (type === 'MSQ') {
        correctIndices = Array.from(new Set(
          (ansRaw.match(/[A-Da-d]/g) || []).map((ch) => ch.toUpperCase().charCodeAt(0) - 65)
        ));
      } else {
        const ch = (ansRaw.match(/[A-Da-d]/) || ['A'])[0].toUpperCase();
        correctIndex = ch.charCodeAt(0) - 65;
      }

      items.push({
        number: qNum,
        type,
        section,
        subject,
        topic,
        difficulty,
        marks,
        negMarks: type === 'MCQ' ? negMarks : 0,
        question: stem,
        options: opts,
        inputUnitLabel: unit,
        questionDiagramUrl: qImg,
        solutionDiagramUrl: sImg,
        correctIndex,
        correctIndices,
        correctAnswer,
        conceptualExplanation: conceptual,
        relevantFormulas: formulas,
        stepwiseSolution: solution
      });
    });

    return { items, errors };
  }

  // Only resolve keys after CBT submission
  function resolveTestKeysAfterSubmit(slotId) {
    const allK = loadAllKeysRaw();
    return clone(allK[slotId] || {});
  }

  // ══════════════════════════════════════════
  // AUTH & SERVER-VERIFIED ENROLLMENTS
  // ══════════════════════════════════════════
  function getCurrentUser() {
    try {
      const u = JSON.parse(localStorage.getItem('pa-user') || 'null');
      return u && u.email ? u : null;
    } catch (e) {
      return null;
    }
  }

  function loadEnrollments() {
    return readJson(STORAGE_KEYS.enrollments, []);
  }

  function getUserEnrollment(packageSlug, userEmail) {
    if (!packageSlug) return null;
    if (global.PurchaseStore) {
      const rec = global.PurchaseStore.getVerifiedPurchase(packageSlug, 'test-series');
      if (rec) {
        return {
          id: rec.access_code || rec.razorpay_payment_id,
          packageSlug: rec.package_id,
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
    return rec || null;
  }

  function isUserEnrolled(packageSlug, userEmail) {
    if (!packageSlug) return false;
    const pkg = getPackageBySlug(packageSlug);
    if (pkg && (pkg.isFreeSeries === true || Number(pkg.priceInr) === 0)) {
      return true;
    }
    return Boolean(getUserEnrollment(packageSlug, userEmail));
  }

  // Called ONLY by server verification response or authenticated Admin console
  function recordVerifiedEnrollment(payload) {
    if (!payload || !payload.packageSlug || !payload.userEmail || !payload.verifiedByServerOrAdmin) {
      throw new Error('Enrollment requires server-side payment verification or explicit administrator authorization.');
    }
    const list = loadEnrollments();
    const email = String(payload.userEmail).toLowerCase();
    const existing = list.find(
      (e) => e.packageSlug === payload.packageSlug && String(e.userEmail || '').toLowerCase() === email && e.status === 'active'
    );
    if (existing) return existing;

    const record = {
      id: payload.id || ('enr_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7)),
      packageSlug: payload.packageSlug,
      userEmail: email,
      userName: payload.userName || 'Student',
      amountPaidInr: Number(payload.amountPaidInr !== undefined ? payload.amountPaidInr : 69),
      paymentOrderId: payload.paymentOrderId || payload.orderId || '',
      paymentId: payload.paymentId || '',
      verificationSource: payload.verificationSource || 'server',
      accessType: 'lifetime',
      status: 'active',
      enrolledAt: payload.enrolledAt || new Date().toISOString(),
      expiresAt: null
    };
    list.unshift(record);
    writeJson(STORAGE_KEYS.enrollments, list);
    return record;
  }

  function updateEnrollmentStatus(enrollmentId, nextStatus, expiresAt) {
    const list = loadEnrollments();
    const idx = list.findIndex((e) => e.id === enrollmentId);
    if (idx < 0) return null;
    list[idx].status = nextStatus;
    if (expiresAt !== undefined) list[idx].expiresAt = expiresAt;
    writeJson(STORAGE_KEYS.enrollments, list);
    return list[idx];
  }

  // Sync verified lifetime purchases from signed HttpOnly cookie / API (works for guests & logged-in users)
  async function syncEnrollmentsFromServer(force) {
    if (global.PurchaseStore) {
      await global.PurchaseStore.syncFromServer(Boolean(force));
    }
    return loadEnrollments();
  }

  // ══════════════════════════════════════════
  // TEST ATTEMPTS, SCORING & ANALYTICS ENGINE
  // ══════════════════════════════════════════
  function loadAttempts() {
    return readJson(STORAGE_KEYS.attempts, []);
  }

  function getUserAttempts(userEmail) {
    const email = (userEmail || (getCurrentUser() || {}).email || '').toLowerCase();
    const all = loadAttempts();
    if (!email) return [];
    return all.filter((a) => String(a.userEmail || '').toLowerCase() === email);
  }

  function getSlotAttempts(slotId, userEmail) {
    return getUserAttempts(userEmail).filter((a) => a.slotId === slotId);
  }

  function hasValidResponse(resp) {
    if (resp === undefined || resp === null) return false;
    if (Array.isArray(resp)) return resp.length > 0;
    if (typeof resp === 'string') return resp.trim() !== '';
    return true;
  }

  function parseNumericValue(raw) {
    const cleaned = String(raw == null ? '' : raw).trim().replace(/\u2212/g, '-').replace(/,/g, '');
    if (!cleaned || !/^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/.test(cleaned)) return NaN;
    return Number(cleaned);
  }

  function gradeQuestion(q, keyObj, resp) {
    const k = keyObj || {};
    if (!hasValidResponse(resp)) return { attempted: false, isCorrect: false };
    const type = String(q.type || 'MCQ').toUpperCase();

    if (type === 'NAT') {
      const userNum = parseNumericValue(resp);
      if (!Number.isFinite(userNum)) return { attempted: true, isCorrect: false };
      const hasRange = k.rangeMin !== undefined && k.rangeMin !== null && k.rangeMin !== '' &&
        k.rangeMax !== undefined && k.rangeMax !== null && k.rangeMax !== '' &&
        Number.isFinite(Number(k.rangeMin)) && Number.isFinite(Number(k.rangeMax));
      if (hasRange) {
        return { attempted: true, isCorrect: userNum >= Number(k.rangeMin) && userNum <= Number(k.rangeMax) };
      }
      const expected = parseNumericValue(k.correctAnswer);
      const tol = (k.tolerance !== undefined && k.tolerance !== null && k.tolerance !== '' && Number.isFinite(Number(k.tolerance))) ? Number(k.tolerance) : 0.01;
      return { attempted: true, isCorrect: Number.isFinite(expected) && Math.abs(userNum - expected) <= tol };
    }

    if (type === 'MSQ') {
      const sel = Array.isArray(resp) ? Array.from(new Set(resp.map(Number))).sort((a, b) => a - b) : [];
      const ans = Array.isArray(k.correctIndices) ? Array.from(new Set(k.correctIndices.map(Number))).sort((a, b) => a - b) : [];
      const exact = ans.length > 0 && sel.length === ans.length && sel.every((v, idx) => v === ans[idx]);
      return { attempted: sel.length > 0, isCorrect: exact };
    }

    const cIdx = (k.correctIndex !== undefined && k.correctIndex !== null && k.correctIndex !== '') ? Number(k.correctIndex) : NaN;
    return { attempted: true, isCorrect: Number.isInteger(cIdx) && Number(resp) === cIdx };
  }

  function evaluateAndSaveAttempt({ pkg, slot, questions, keysMap, responses, questionTimesSec, totalTimeSec, user }) {
    const letters = ['A', 'B', 'C', 'D'];
    const totalQuestions = questions.length;
    let attempted = 0;
    let correct = 0;
    let incorrect = 0;
    let unattempted = 0;
    let positiveMarks = 0;
    let negativeMarks = 0;
    let maxMarks = 0;

    const sectionMap = {};
    const topicMap = {};
    const diffMap = {};
    const perQuestion = [];

    questions.forEach((q, idx) => {
      const qKey = keysMap[q.id] || {};
      const resp = responses ? responses[idx] : undefined;
      const posM = Number(q.positiveMarks !== undefined ? q.positiveMarks : (q.marks !== undefined ? q.marks : (slot.positiveMarks !== undefined ? slot.positiveMarks : 4)));
      const negM = Number(q.negativeMarks !== undefined ? q.negativeMarks : (q.negMarks !== undefined ? q.negMarks : (slot.negativeMarks !== undefined ? slot.negativeMarks : 0)));
      maxMarks += posM;

      const sec = q.section || q.part || 'Physics';
      const topic = q.topic || q.subj || 'General Physics';
      const subj = q.subj || q.subject || topic;
      const diff = q.difficulty || slot.difficulty || 'Moderate';
      const timeSec = Number((questionTimesSec && questionTimesSec[idx]) || 0);

      if (!sectionMap[sec]) sectionMap[sec] = { name: sec, correct: 0, incorrect: 0, unattempted: 0, total: 0, marksObtained: 0, maxMarks: 0 };
      if (!topicMap[topic]) topicMap[topic] = { name: topic, subject: subj, correct: 0, incorrect: 0, attempted: 0, total: 0, marksObtained: 0, maxMarks: 0, timeSec: 0 };
      if (!diffMap[diff]) diffMap[diff] = { name: diff, correct: 0, incorrect: 0, attempted: 0, total: 0, marksObtained: 0, maxMarks: 0 };

      sectionMap[sec].total++;
      sectionMap[sec].maxMarks += posM;
      topicMap[topic].total++;
      topicMap[topic].maxMarks += posM;
      topicMap[topic].timeSec += timeSec;
      diffMap[diff].total++;
      diffMap[diff].maxMarks += posM;

      const g = gradeQuestion(q, qKey, resp);
      let status = 'unattempted';
      let delta = 0;

      if (g.attempted) {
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

      const optsList = Array.isArray(q.options) ? q.options : [];
      let selectedDisplay = 'Not Answered';
      let correctDisplay = 'Not Available';
      if (q.type === 'NAT') {
        selectedDisplay = g.attempted ? String(resp).trim() : 'Not Answered';
        const hasRange = qKey.rangeMin !== undefined && qKey.rangeMin !== null && qKey.rangeMin !== '' &&
          qKey.rangeMax !== undefined && qKey.rangeMax !== null && qKey.rangeMax !== '' &&
          Number.isFinite(Number(qKey.rangeMin)) && Number.isFinite(Number(qKey.rangeMax));
        if (hasRange) {
          correctDisplay = `${qKey.rangeMin} to ${qKey.rangeMax}`;
        } else if (qKey.correctAnswer !== undefined && qKey.correctAnswer !== null && String(qKey.correctAnswer).trim() !== '') {
          correctDisplay = String(qKey.correctAnswer).trim();
        } else {
          correctDisplay = 'Not Available';
        }
      } else if (q.type === 'MSQ') {
        const sArr = Array.isArray(resp) ? Array.from(new Set(resp.map(Number))).filter((i) => Number.isInteger(i) && i >= 0 && i < letters.length).sort((a, b) => a - b) : [];
        const cArr = Array.isArray(qKey.correctIndices) ? Array.from(new Set(qKey.correctIndices.map(Number))).filter((i) => Number.isInteger(i) && i >= 0 && i < letters.length).sort((a, b) => a - b) : [];
        selectedDisplay = sArr.length ? sArr.map((i) => `(${letters[i]})`).join(', ') : 'Not Answered';
        correctDisplay = cArr.length ? cArr.map((i) => `(${letters[i]})`).join(', ') : 'Not Available';
      } else {
        const sIdx = (g.attempted && resp !== undefined && resp !== null && resp !== '') ? Number(resp) : -1;
        const cIdx = (qKey.correctIndex !== undefined && qKey.correctIndex !== null && qKey.correctIndex !== '') ? Number(qKey.correctIndex) : -1;
        selectedDisplay = (Number.isInteger(sIdx) && sIdx >= 0 && sIdx < letters.length)
          ? (optsList[sIdx] !== undefined ? `(${letters[sIdx]}) — ${String(optsList[sIdx]).trim()}` : `(${letters[sIdx]})`)
          : 'Not Answered';
        correctDisplay = (Number.isInteger(cIdx) && cIdx >= 0 && cIdx < letters.length)
          ? (optsList[cIdx] !== undefined ? `(${letters[cIdx]}) — ${String(optsList[cIdx]).trim()}` : `(${letters[cIdx]})`)
          : 'Not Available';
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

    const netScore = Number((positiveMarks - negativeMarks).toFixed(2));
    positiveMarks = Number(positiveMarks.toFixed(2));
    negativeMarks = Number(negativeMarks.toFixed(2));
    maxMarks = Number(maxMarks.toFixed(2));
    // Guard against division by zero when no question was attempted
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
      id: 'att_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      packageSlug: pkg.slug,
      packageTitle: pkg.title,
      examination: pkg.examination,
      slotId: slot.id,
      slotNumber: slot.slotNumber,
      testTitle: slot.title && slot.title.startsWith(pkg.title) ? slot.title : `${pkg.title} – ${slot.title}`,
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

    const allAttempts = loadAttempts();
    allAttempts.unshift(attemptRecord);
    writeJson(STORAGE_KEYS.attempts, allAttempts.slice(0, 200));

    // Also mirror compact summary into physicsAcademy_examHistory so dashboard recent attempts list stays unified
    try {
      const histKey = 'physicsAcademy_examHistory';
      const hist = JSON.parse(localStorage.getItem(histKey) || '[]');
      hist.unshift({
        id: attemptRecord.id,
        examName: attemptRecord.testTitle,
        paperKey: `ts__${slot.id}`,
        packageSlug: pkg.slug,
        slotId: slot.id,
        attemptId: attemptRecord.id,
        date: attemptRecord.dateLabel,
        score: netScore.toFixed(2),
        maxMarks: maxMarks.toFixed(2),
        accuracy: accuracy.toFixed(1),
        attempted,
        total: totalQuestions,
        timeTaken: Math.max(1, Math.round(attemptRecord.timeTakenSec / 60)),
        correct,
        incorrect,
        unattempted
      });
      localStorage.setItem(histKey, JSON.stringify(hist.slice(0, 60)));
    } catch (e) { /* ignore storage quota */ }

    return attemptRecord;
  }

  async function submitProtectedAttemptOnServer({ pkg, slot, responses, questionTimesSec, totalTimeSec, user }) {
    const cfg = global.PA_PLATFORM_CONFIG || {};
    const apiBase = (cfg.paymentApiBaseUrl || (global.location ? global.location.origin : '')).replace(/\/$/, '');
    const res = await fetch(`${apiBase}/api/grade-test-series`, {
      method: 'POST',
      credentials: 'include',
      headers: buildAuthHeaders({ 'Content-Type': 'application/json' }),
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
      const err = new Error(msg);
      err.status = res.status;
      throw err;
    }
    const graded = await res.json();
    const activeUser = user || getCurrentUser() || { email: 'guest', name: 'Guest Student' };
    const existingForSlot = getSlotAttempts(slot.id, activeUser.email);
    const attemptRecord = Object.assign({
      id: 'att_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      packageSlug: pkg.slug,
      packageTitle: pkg.title,
      examination: pkg.examination,
      slotId: slot.id,
      slotNumber: slot.slotNumber,
      testTitle: slot.title && slot.title.startsWith(pkg.title) ? slot.title : `${pkg.title} – ${slot.title}`,
      userEmail: String(activeUser.email || '').toLowerCase(),
      userName: activeUser.name || 'Student',
      attemptNumber: existingForSlot.length + 1,
      submittedAt: new Date().toISOString(),
      dateLabel: new Date().toLocaleDateString('en-IN')
    }, graded);

    const allAttempts = loadAttempts();
    allAttempts.unshift(attemptRecord);
    writeJson(STORAGE_KEYS.attempts, allAttempts.slice(0, 200));

    try {
      const histKey = 'physicsAcademy_examHistory';
      const hist = JSON.parse(localStorage.getItem(histKey) || '[]');
      hist.unshift({
        id: attemptRecord.id,
        examName: attemptRecord.testTitle,
        paperKey: `ts__${slot.id}`,
        packageSlug: pkg.slug,
        slotId: slot.id,
        attemptId: attemptRecord.id,
        date: attemptRecord.dateLabel,
        score: Number(attemptRecord.score || 0).toFixed(2),
        maxMarks: Number(attemptRecord.maxMarks || 0).toFixed(2),
        accuracy: Number(attemptRecord.accuracy || 0).toFixed(1),
        attempted: attemptRecord.attempted,
        total: attemptRecord.totalQuestions,
        timeTaken: Math.max(1, Math.round(Number(attemptRecord.timeTakenSec || 0) / 60)),
        correct: attemptRecord.correct,
        incorrect: attemptRecord.incorrect,
        unattempted: attemptRecord.unattempted
      });
      localStorage.setItem(histKey, JSON.stringify(hist.slice(0, 60)));
    } catch (e) {}

    return attemptRecord;
  }

  function getAttemptById(attemptId) {
    return loadAttempts().find((a) => a.id === attemptId) || null;
  }

  function formatDurationMMSS(totalSeconds) {
    const sec = Math.max(0, Math.round(Number(totalSeconds || 0)));
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    if (h > 0) return `${h}h ${m}m ${s}s`;
    if (m > 0) return `${m}m ${s}s`;
    return `${s}s`;
  }

  // Format rich mathematical Markdown text safely with KaTeX delimiters preserved
  function formatMathHtml(rawText) {
    const src = String(rawText || '');
    if (!src.trim()) return '';
    // Preserve math blocks while escaping HTML tags
    const tokens = [];
    let masked = src.replace(/(\$\$[\s\S]*?\$\$|\\\[[\s\S]*?\\\]|\\\([\s\S]*?\\\)|\$[^\n$]+?\$)/g, (m) => {
      const idx = tokens.length;
      // Encode < and > as HTML entities inside math delimiters so DOM innerHTML
      // never parses expressions like \(f<u<2f\) or \(0<x<L\) as HTML tags before KaTeX runs.
      tokens.push(m.replace(/</g, '&lt;').replace(/>/g, '&gt;'));
      return `@@MATH_${idx}@@`;
    });

    masked = escapeHtml(masked)
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.+?)\*/g, '<em>$1</em>')
      .replace(/`([^`]+)`/g, '<code>$1</code>');

    // Convert Markdown tables into clean responsive HTML tables
    masked = masked.replace(/(?:^|\n)(\|.+\|\n\|[-:\s|]+\|\n(?:\|.+\|\n?)+)/g, (_, tbl) => {
      const rows = tbl.trim().split(/\r?\n/).filter(Boolean);
      if (rows.length < 2) return tbl;
      const parseRow = (r) => r.replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
      const headers = parseRow(rows[0]);
      const bodyRows = rows.slice(2).map(parseRow);
      const thead = `<thead><tr>${headers.map((h) => `<th>${h}</th>`).join('')}</tr></thead>`;
      const tbody = `<tbody>${bodyRows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody>`;
      return `\n\n<div class="cuet-table-wrap"><table class="cuet-match-table">${thead}${tbody}</table></div>\n\n`;
    });

    // Convert Markdown bullet lists (- item) into clean semantic unordered lists
    masked = masked.replace(/(?:^|\n\n)((?:- [^\r\n]+(?:\r?\n|$))+)/g, (_, block) => {
      const items = block.trim().split(/\r?\n/).map((line) => line.replace(/^- +/, '').trim()).filter(Boolean);
      if (!items.length) return _;
      return `\n\n<ul class="pa-math-list">${items.map((it) => `<li>${it}</li>`).join('')}</ul>\n\n`;
    });

    masked = masked
      .replace(/\r?\n\r?\n+/g, '</p><p>')
      .replace(/\r?\n/g, '<br/>');

    let out = `<p>${masked}</p>`
      .replace(/<p>\s*(<div class="cuet-table-wrap">[\s\S]*?<\/div>|<ul class="pa-math-list">[\s\S]*?<\/ul>)\s*<\/p>/g, '$1')
      .replace(/<p>\s*<\/p>/g, '');
    out = out.replace(/@@MATH_(\d+)@@/g, (_, idxStr) => tokens[Number(idxStr)] || '');
    return out;
  }

  function renderMathInContainer(el) {
    if (typeof global.renderMath === 'function') {
      global.renderMath(el || document.body);
    } else if (typeof global.renderMathInElement === 'function') {
      global.renderMathInElement(el || document.body, {
        delimiters: [
          { left: '$$', right: '$$', display: true },
          { left: '$', right: '$', display: false },
          { left: '\\(', right: '\\)', display: false },
          { left: '\\[', right: '\\]', display: true }
        ],
        throwOnError: false,
        output: 'html'
      });
    }
  }

  // Compute live overview stats & per-package counts strictly from real records
  function getOverviewStatistics() {
    const pkgs = loadPackages();
    const slotsMap = loadAllSlots();
    let totalTestsConfigured = 0;
    let publishedTests = 0;
    let upcomingTests = 0;
    pkgs.forEach((p) => {
      totalTestsConfigured += Number(p.totalTests || 0);
      const list = slotsMap[p.slug] || [];
      list.forEach((s) => {
        const qCount = getSlotQuestionCount(s.id);
        if (s.status === 'published' && qCount > 0) publishedTests++;
        else upcomingTests++;
      });
    });
    return {
      totalPackages: pkgs.length,
      totalTests: totalTestsConfigured,
      publishedTests,
      upcomingTests,
      packagepriceInr: 0
    };
  }

  function getPackageDynamicStats(slug, userEmail) {
    const pkg = getPackageBySlug(slug);
    const slots = getSlotsForPackage(slug);
    const attempts = getUserAttempts(userEmail).filter((a) => a.packageSlug === slug);
    const completedSlotIds = new Set(attempts.map((a) => a.slotId));

    let availableCount = 0;
    let upcomingCount = 0;
    let completedCount = 0;

    slots.forEach((s) => {
      const qCount = getSlotQuestionCount(s.id);
      const isReady = s.status === 'published' && qCount > 0;
      if (isReady) {
        availableCount++;
        if (completedSlotIds.has(s.id)) completedCount++;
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

  function validateGateSlotPublish(slotId) {
    const errors = [];
    const items = getAdminSlotQuestionsWithKeys(slotId);
    if (items.length !== 65) errors.push(`Expected exactly 65 questions (found ${items.length}).`);

    const seenNums = new Set();
    let gaCount = 0;
    let gaMarks = 0;
    let physCount = 0;
    let physMarks = 0;
    let totalMarks = 0;

    items.forEach((q, idx) => {
      const n = Number(q.number);
      if (!Number.isInteger(n) || n < 1 || n > 65) {
        errors.push(`Invalid question number at index ${idx + 1}: ${q.number}.`);
      } else if (seenNums.has(n)) {
        errors.push(`Duplicate question number: Q${n}.`);
      }
      seenNums.add(n);

      const m = Number(q.marks || 0);
      const neg = Number(q.negMarks || 0);
      const type = String(q.type || 'MCQ').toUpperCase();
      const sec = String(q.section || 'Physics');
      totalMarks += m;

      if (sec === 'General Aptitude') { gaCount++; gaMarks += m; }
      else { physCount++; physMarks += m; }

      if (q.questionDiagramUrl || /<img\b/i.test(String(q.question || ''))) {
        errors.push(`Q${n}: image-based questions are not allowed in GATE text/LaTeX series.`);
      }
      if (!String(q.question || '').trim()) {
        errors.push(`Q${n}: question text is empty.`);
      }

      if (type === 'MCQ') {
        const expectedNeg = m === 2 ? 2 / 3 : 1 / 3;
        if (Math.abs(neg - expectedNeg) > 0.01) {
          errors.push(`Q${n} (MCQ ${m}m): negative marks should be ${expectedNeg.toFixed(4)} (found ${neg}).`);
        }
        const ci = Number(q.correctIndex);
        if (!Number.isInteger(ci) || ci < 0 || ci > 3) {
          errors.push(`Q${n} (MCQ): missing valid correct option (A–D).`);
        }
        if (!Array.isArray(q.options) || q.options.length !== 4 || q.options.some((o) => !String(o || '').trim())) {
          errors.push(`Q${n} (MCQ): requires 4 non-empty options.`);
        }
      } else if (type === 'MSQ') {
        if (neg !== 0) errors.push(`Q${n} (MSQ): negative marks must be 0 (found ${neg}).`);
        if (!Array.isArray(q.correctIndices) || q.correctIndices.length === 0) {
          errors.push(`Q${n} (MSQ): missing valid correct options array.`);
        }
        if (!Array.isArray(q.options) || q.options.length !== 4 || q.options.some((o) => !String(o || '').trim())) {
          errors.push(`Q${n} (MSQ): requires 4 non-empty options.`);
        }
      } else if (type === 'NAT') {
        if (neg !== 0) errors.push(`Q${n} (NAT): negative marks must be 0 (found ${neg}).`);
        const hasVal = q.correctAnswer !== undefined && q.correctAnswer !== null && String(q.correctAnswer).trim() !== '' && Number.isFinite(parseNumericValue(q.correctAnswer));
        const hasRange = q.rangeMin !== undefined && q.rangeMax !== undefined && Number.isFinite(Number(q.rangeMin)) && Number.isFinite(Number(q.rangeMax));
        if (!hasVal && !hasRange) {
          errors.push(`Q${n} (NAT): missing valid numerical answer or min/max range.`);
        }
      }
    });

    for (let i = 1; i <= 65; i++) {
      if (items.length === 65 && !seenNums.has(i)) errors.push(`Missing question Q${i}.`);
    }
    if (gaCount !== 10) errors.push(`Expected 10 General Aptitude questions (found ${gaCount}).`);
    if (Math.abs(gaMarks - 15) > 0.01) errors.push(`Expected General Aptitude total = 15 marks (found ${gaMarks}).`);
    if (physCount !== 55) errors.push(`Expected 55 Physics questions (found ${physCount}).`);
    if (Math.abs(physMarks - 85) > 0.01) errors.push(`Expected Physics total = 85 marks (found ${physMarks}).`);
    if (Math.abs(totalMarks - 100) > 0.01) errors.push(`Expected total marks = 100 (found ${totalMarks}).`);

    return { valid: errors.length === 0, errors, summary: { count: items.length, gaCount, gaMarks, physCount, physMarks, totalMarks } };
  }

  function getSlotLiveStatus(slot, isPublished, hasAttempt) {
    if (!isPublished) {
      if (slot && (slot.status === 'scheduled' || slot.releaseDate)) return { key: 'upcoming', label: 'Upcoming' };
      return { key: 'coming_soon', label: 'Coming Soon' };
    }
    if (slot && slot.releaseDate) {
      const startIso = `${slot.releaseDate}T${slot.releaseTime || '00:00'}:00+05:30`;
      const startMs = Date.parse(startIso);
      if (Number.isFinite(startMs) && Date.now() < startMs) {
        return { key: 'upcoming', label: 'Upcoming' };
      }
    }
    if (slot && slot.windowClose) {
      const endMs = Date.parse(slot.windowClose.includes('T') ? slot.windowClose : `${slot.windowClose}T23:59:59+05:30`);
      if (Number.isFinite(endMs) && Date.now() > endMs) {
        if (hasAttempt) return { key: 'completed', label: 'Completed' };
        if (slot.practiceMode !== false) return { key: 'practice', label: 'Available for Practice' };
        return { key: 'completed', label: 'Completed' };
      }
    }
    if (hasAttempt) return { key: 'completed', label: 'Completed' };
    return { key: 'live', label: 'Live Now' };
  }

  function buildAuthRedirectUrl(targetRelativeUrl) {
    const dest = encodeURIComponent(targetRelativeUrl || window.location.href);
    return `login.html?redirect=${dest}`;
  }

  // Export clean namespace
  global.TestSeriesManager = {
    STORAGE_KEYS,
    COMMON_FEATURES,
    DEFAULT_PACKAGES,
    escapeHtml,
    sanitizeAssetUrl,
    loadPackages,
    savePackage,
    getPackageBySlug,
    loadAllSlots,
    getSlotsForPackage,
    getSlotById,
    saveSlotConfig,
    getSlotQuestionCount,
    getSlotComputedMaxMarks,
    getStudentTestQuestions,
    isProtectedSlot,
    ensureSlotLoaded,
    submitProtectedAttemptOnServer,
    getAdminSlotQuestionsWithKeys,
    addOrUpdateTestQuestion,
    deleteTestQuestion,
    parseBulkQuestionsInput,
    resolveTestKeysAfterSubmit,
    getCurrentUser,
    loadEnrollments,
    getUserEnrollment,
    isUserEnrolled,
    recordVerifiedEnrollment,
    updateEnrollmentStatus,
    syncEnrollmentsFromServer,
    loadAttempts,
    getUserAttempts,
    getSlotAttempts,
    evaluateAndSaveAttempt,
    getAttemptById,
    formatDurationMMSS,
    formatMathHtml,
    renderMathInContainer,
    getOverviewStatistics,
    getPackageDynamicStats,
    getPackageIllustrationSvg,
    getPackageIconSvg,
    validateGateSlotPublish,
    getSlotLiveStatus,
    buildAuthRedirectUrl
  };
})(window);
