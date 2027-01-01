/**
 * Physics Academy — New Year Physics Quiz 2027
 * AUTHORITATIVE PRIVATE QUESTION BANK, ANSWER KEY & SOLUTIONS (Q1–Q40)
 *
 * SECURITY: Lives inside `api/_data/` so Vercel NEVER serves it over HTTP.
 * `getStrippedQuestions()` MUST NEVER include `correctOption` or `explanation`.
 * `correctOption` and `explanation` are ONLY returned by `review.js` AFTER
 * verifying that the candidate has completed and submitted the examination.
 *
 * Pattern: 40 MCQs | +3 Correct | 0 Incorrect | 0 Unattempted | Max 120 | 60 Min
 * Certificate of Participation: All submitted candidates (even 0/120)
 * Certificate of Excellence Eligibility: Score >= 30 / 120 (>= 10 correct, 25%)
 */
'use strict';

const QUIZ_2027_META = {
  id: 'new-year-physics-quiz-2027',
  title: 'New Year Physics Quiz 2027',
  totalQuestions: 40,
  marksPerCorrect: 3,
  negativeMarks: 0,
  maxMarks: 120,
  durationMinutes: 60,
  certificateMinMarks: 30,
  feeInr: 49,
  feePaise: 4900,
  legacyFeePaise: 500, // Accepted ONLY during existing-candidate recovery in session.js
  currency: 'INR',
  // IST registration window: 01 Jan 2027 00:00:00 IST to 10 Jan 2027 23:59:59 IST
  registrationOpenIso: '2027-01-01T00:00:00+05:30',
  registrationCloseIso: '2027-01-10T23:59:59+05:30'
};

const QUIZ_2027_QUESTIONS = [
  // ── Mathematical Physics (Q1–Q8) ──
  {
    number: 1,
    subject: 'Mathematical Physics',
    question: 'One card is drawn from each of two decks of playing cards. The probability that at least one of them will be a queen is',
    options: [
      '\\(\\dfrac{1}{13}\\)',
      '\\(\\dfrac{2}{13}\\)',
      '\\(\\dfrac{1}{69}\\)',
      '\\(\\dfrac{25}{169}\\)'
    ],
    correctOption: 'D',
    explanation: 'The probability of not drawing a queen from one deck is \\(1 - \\tfrac{4}{52} = \\tfrac{12}{13}\\). Since the two draws are independent, \\(P(\\text{at least one queen}) = 1 - \\left(\\tfrac{12}{13}\\right)^2 = 1 - \\tfrac{144}{169} = \\tfrac{25}{169}\\).'
  },
  {
    number: 2,
    subject: 'Mathematical Physics',
    question: 'If \\(\\vec{a}\\) is a constant vector and\n\n\\[ \\vec{r}=x\\hat{i}+y\\hat{j}+z\\hat{k}, \\]\n\nthen \\(\\nabla(\\vec{a}\\cdot\\vec{r})\\) is equal to',
    options: [
      '\\(|\\vec{a}|\\)',
      '\\(0\\)',
      '\\(r\\vec{a}\\)',
      '\\(\\vec{a}\\)'
    ],
    correctOption: 'D',
    explanation: 'Writing \\(\\vec{a}\\cdot\\vec{r} = a_x x + a_y y + a_z z\\) with constant components gives \\(\\nabla(\\vec{a}\\cdot\\vec{r}) = a_x\\hat{i} + a_y\\hat{j} + a_z\\hat{k} = \\vec{a}\\).'
  },
  {
    number: 3,
    subject: 'Mathematical Physics',
    question: 'A real matrix \\(A\\) satisfies the condition \\(A=A^T\\). Its eigenvalues are',
    options: [
      'Real numbers',
      'Purely imaginary numbers',
      'Complex numbers with nonzero imaginary parts',
      'Always zero'
    ],
    correctOption: 'A',
    explanation: 'A real symmetric matrix (\\(A = A^T\\)) is Hermitian (\\(A = A^\\dagger\\)). By the spectral theorem, all eigenvalues of a Hermitian matrix are strictly real.'
  },
  {
    number: 4,
    subject: 'Mathematical Physics',
    question: 'The value of the contour integral\n\n\\[ I=\\frac{1}{2i}\\oint_C\\frac{dz}{z-3} \\]\n\nwhere \\(C\\) is the unit circle \\(|z|=1\\), is',
    options: [
      '\\(1\\)',
      '\\(\\dfrac{1}{2}\\)',
      '\\(2\\)',
      '\\(0\\)'
    ],
    correctOption: 'D',
    explanation: 'The only pole of \\(\\tfrac{1}{z-3}\\) is at \\(z = 3\\), which lies outside the unit circle \\(|z| = 1\\). Since the integrand is analytic everywhere on and inside \\(C\\), Cauchy\'s integral theorem gives \\(I = 0\\).'
  },
  {
    number: 5,
    subject: 'Mathematical Physics',
    question: 'Consider the function\n\n\\[ f(t)=|\\sin\\omega t|. \\]\n\nIts Fourier series contains',
    options: [
      'Sine, cosine and constant terms',
      'Only sine terms',
      'Only cosine terms and a constant term',
      'Only cosine terms without a constant term'
    ],
    correctOption: 'C',
    explanation: 'Since \\(f(-t) = |\\sin(-\\omega t)| = |\\sin\\omega t| = f(t)\\), the function is even, so all sine coefficients \\(b_n = 0\\). Because \\(f(t) \\ge 0\\) and not identically zero, its average value (constant term \\(a_0/2\\)) is nonzero along with cosine harmonics.'
  },
  {
    number: 6,
    subject: 'Mathematical Physics',
    question: 'The value of the vector expression\n\n\\[ \\vec{A}\\times(\\vec{B}\\times\\vec{C}) +\\vec{B}\\times(\\vec{C}\\times\\vec{A}) +\\vec{C}\\times(\\vec{A}\\times\\vec{B}) \\]\n\nis',
    options: [
      '\\(\\vec{A}+\\vec{B}+\\vec{C}\\)',
      'Zero',
      '\\((\\vec{A}\\times\\vec{B})\\times\\vec{C}\\)',
      '\\(\\vec{A}\\cdot\\vec{B}+\\vec{B}\\cdot\\vec{C}+\\vec{C}\\cdot\\vec{A}\\)'
    ],
    correctOption: 'B',
    explanation: 'Expanding each term using the BAC–CAB identity \\(\\vec{A}\\times(\\vec{B}\\times\\vec{C}) = \\vec{B}(\\vec{A}\\cdot\\vec{C}) - \\vec{C}(\\vec{A}\\cdot\\vec{B})\\), all terms cancel pairwise (Jacobi identity), yielding zero.'
  },
  {
    number: 7,
    subject: 'Mathematical Physics',
    question: 'If \\(S\\) denotes the closed surface of a cube of side \\(L\\), then the surface integral\n\n\\[ \\oiint_S\\vec{r}\\cdot d\\vec{S} \\]\n\nis equal to',
    options: [
      '\\(0\\)',
      '\\(3L^3\\)',
      '\\(6L^2\\)',
      '\\(\\infty\\)'
    ],
    correctOption: 'B',
    explanation: 'By Gauss\'s divergence theorem, \\(\\oiint_S \\vec{r}\\cdot d\\vec{S} = \\iiint_V (\\nabla\\cdot\\vec{r})\\,dV\\). Since \\(\\nabla\\cdot\\vec{r} = 3\\) and the cube volume is \\(V = L^3\\), the integral equals \\(3L^3\\).'
  },
  {
    number: 8,
    subject: 'Mathematical Physics',
    question: 'The range of the function\n\n\\[ f(x)=\\frac{x}{1+x^2} \\]\n\nfor real \\(x\\) is',
    options: [
      '\\((-2,2)\\)',
      '\\([-2,2]\\)',
      '\\(\\left(-\\dfrac{1}{2},\\dfrac{1}{2}\\right)\\)',
      '\\(\\left[-\\dfrac{1}{2},\\dfrac{1}{2}\\right]\\)'
    ],
    correctOption: 'D',
    explanation: 'Let \\(y = \\tfrac{x}{1+x^2}\\), so \\(yx^2 - x + y = 0\\). For real \\(x\\), the discriminant satisfies \\(1 - 4y^2 \\ge 0\\), giving \\(|y| \\le \\tfrac{1}{2}\\). Values \\(\\pm\\tfrac{1}{2}\\) are attained at \\(x = \\pm 1\\), so the range is \\([-\\tfrac{1}{2}, \\tfrac{1}{2}]\\).'
  },

  // ── Classical Mechanics (Q9–Q15) ──
  {
    number: 9,
    subject: 'Classical Mechanics',
    question: 'A particle performs small harmonic oscillations about the equilibrium point \\(x=x_0\\). The potential energy \\(V(x)\\) satisfies',
    options: [
      '\\(\\displaystyle V\'(x_0)=0,\\quad V\'\'(x_0)<0\\)',
      '\\(\\displaystyle V\'(x_0)=0,\\quad V\'\'(x_0)>0\\)',
      '\\(\\displaystyle V\'(x_0)=0,\\quad V\'\'(x_0)=0\\)',
      '\\(\\displaystyle V\'(x_0)\\neq 0,\\quad V\'\'(x_0)\\neq 0\\)'
    ],
    correctOption: 'B',
    explanation: 'Equilibrium requires zero net force, so \\(V\'(x_0) = 0\\). Stability for small harmonic oscillations requires a local minimum of potential energy, so \\(V\'\'(x_0) > 0\\).'
  },
  {
    number: 10,
    subject: 'Classical Mechanics',
    question: 'Newton\'s laws of classical mechanics are covariant under',
    options: [
      'Both Lorentz and Galilean transformations',
      'Lorentz transformations only',
      'Galilean transformations',
      'Lorentz transformations but not Galilean transformations'
    ],
    correctOption: 'C',
    explanation: 'Under Galilean transformations (\\(\\vec{r}\' = \\vec{r} - \\vec{v}t,\\; t\' = t\\)), acceleration \\(\\ddot{\\vec{r}}\\) is invariant, keeping Newton\'s laws form-invariant (covariant).'
  },
  {
    number: 11,
    subject: 'Classical Mechanics',
    question: 'Consider a projectile moving under uniform gravity. If the vertical coordinate is \\(y\\), the Hamiltonian of the system is',
    options: [
      '\\(\\dfrac{p_x^2+p_y^2}{2m}-mgx-mgy\\)',
      '\\(\\dfrac{p_x^2+p_y^2}{2m}+mg(x+y)\\)',
      '\\(\\dfrac{p_x^2+p_y^2}{2m}+mgy\\)',
      '\\(\\dfrac{p_x^2}{2m}+mgy\\)'
    ],
    correctOption: 'C',
    explanation: 'Since the potential \\(V(y) = mgy\\) is velocity-independent and coordinates are time-independent, the Hamiltonian equals total mechanical energy: \\(H = T + V = \\tfrac{p_x^2 + p_y^2}{2m} + mgy\\).'
  },
  {
    number: 12,
    subject: 'Classical Mechanics',
    question: 'A projectile is launched at an angle \\(\\alpha\\) to the horizontal. In the absence of air resistance, its trajectory is',
    options: [
      'Elliptical',
      'Parabolic',
      'Hyperbolic',
      'Circular'
    ],
    correctOption: 'B',
    explanation: 'With constant horizontal velocity \\(v_0\\cos\\alpha\\) and constant vertical acceleration \\(-g\\), eliminating time gives \\(y = x\\tan\\alpha - \\tfrac{gx^2}{2v_0^2\\cos^2\\alpha}\\), which is a parabola.'
  },
  {
    number: 13,
    subject: 'Classical Mechanics',
    question: 'A classical particle of mass \\(m\\) moves back and forth inside a one-dimensional box of length \\(L\\). If its kinetic energy is doubled, its original time period \\(T\\) becomes',
    options: [
      '\\(2T\\)',
      '\\(\\dfrac{T}{2}\\)',
      '\\(\\dfrac{T}{\\sqrt{2}}\\)',
      '\\(\\sqrt{2}\\,T\\)'
    ],
    correctOption: 'C',
    explanation: 'The speed is \\(v = \\sqrt{2K/m}\\), so doubling kinetic energy \\(K\\) increases speed by \\(\\sqrt{2}\\). Thus the round-trip period \\(T = \\tfrac{2L}{v}\\) becomes \\(\\tfrac{T}{\\sqrt{2}}\\).'
  },
  {
    number: 14,
    subject: 'Classical Mechanics',
    question: 'A simple pendulum consists of a mass \\(m\\) suspended by a string of length \\(L\\). If the mass is reduced to half its original value, without changing the length, its small-oscillation frequency',
    options: [
      'Doubles',
      'Remains unchanged',
      'Becomes half',
      'Becomes zero'
    ],
    correctOption: 'B',
    explanation: 'For small oscillations, \\(f = \\tfrac{1}{2\\pi}\\sqrt{\\tfrac{g}{L}}\\), which is independent of the bob\'s mass \\(m\\). Therefore, the frequency remains unchanged.'
  },
  {
    number: 15,
    subject: 'Classical Mechanics',
    question: 'A system having two generalized coordinates \\(x\\) and \\(y\\) is described by the Lagrangian\n\n\\[ L=\\frac{1}{2}m(\\dot{x}^2+\\dot{y}^2)-ky. \\]\n\nWhich generalized momentum is conserved?',
    options: [
      '\\(m\\dot{x}\\)',
      '\\(m\\dot{y}\\)',
      '\\(m(\\dot{x}+\\dot{y})\\)',
      '\\(m(\\dot{x}-\\dot{y})\\)'
    ],
    correctOption: 'A',
    explanation: 'The coordinate \\(x\\) does not appear explicitly in \\(L\\) (it is cyclic: \\(\\tfrac{\\partial L}{\\partial x} = 0\\)). Hence its conjugate momentum \\(p_x = \\tfrac{\\partial L}{\\partial \\dot{x}} = m\\dot{x}\\) is conserved.'
  },

  // ── Electromagnetic Theory and Optics (Q16–Q23) ──
  {
    number: 16,
    subject: 'Electromagnetic Theory and Optics',
    question: 'Gauss\'s law of electrostatics is a consequence of',
    options: [
      'Ampere\'s law',
      'Faraday\'s law',
      'Lenz\'s law',
      'Coulomb\'s law'
    ],
    correctOption: 'D',
    explanation: 'Gauss\'s law follows directly from the inverse-square nature (\\(1/r^2\\)) and superposition principle of Coulomb\'s law.'
  },
  {
    number: 17,
    subject: 'Electromagnetic Theory and Optics',
    question: 'Three charges \\(q\\), \\(q\\) and \\(-2q\\) are placed at the corners of an equilateral triangle. In the multipole expansion of the electrostatic potential at a distant point, the leading nonzero term is',
    options: [
      'Monopole',
      'Dipole',
      'Quadrupole',
      'Octupole'
    ],
    correctOption: 'B',
    explanation: 'The net charge (monopole moment) is \\(q + q - 2q = 0\\), while the electric dipole moment is nonzero (pointing from the \\(-2q\\) corner toward the midpoint of the two \\(q\\) charges). Thus the dipole term dominates.'
  },
  {
    number: 18,
    subject: 'Electromagnetic Theory and Optics',
    question: 'The skin depth in a good conducting medium of conductivity \\(\\sigma\\) at angular frequency \\(\\omega\\), for fixed permeability, is proportional to',
    options: [
      '\\(\\dfrac{1}{\\sqrt{\\omega\\sigma}}\\)',
      '\\(\\sqrt{\\dfrac{\\omega}{\\sigma}}\\)',
      '\\(\\sqrt{\\dfrac{\\sigma}{\\omega}}\\)',
      '\\(\\sqrt{\\omega\\sigma}\\)'
    ],
    correctOption: 'A',
    explanation: 'In a good conductor (\\(\\sigma \\gg \\omega\\epsilon\\)), the skin depth is \\(\\delta = \\sqrt{\\tfrac{2}{\\mu\\omega\\sigma}} \\propto \\tfrac{1}{\\sqrt{\\omega\\sigma}}\\).'
  },
  {
    number: 19,
    subject: 'Electromagnetic Theory and Optics',
    question: 'The resolving power of a plane diffraction grating having \\(N\\) illuminated lines in the \\(n^{\\text{th}}\\) order of diffraction is',
    options: [
      '\\(Nn\\)',
      '\\(\\dfrac{1}{Nn}\\)',
      '\\(\\dfrac{n}{N}\\)',
      '\\(\\dfrac{N}{n}\\)'
    ],
    correctOption: 'A',
    explanation: 'By Rayleigh\'s criterion for a diffraction grating with \\(N\\) illuminated slits in order \\(n\\), the resolving power is \\(R = \\tfrac{\\lambda}{\\Delta\\lambda} = Nn\\).'
  },
  {
    number: 20,
    subject: 'Electromagnetic Theory and Optics',
    question: 'The total power radiated by an oscillating electric dipole of fixed dipole-moment amplitude is proportional to \\(\\lambda^n\\), where \\(\\lambda\\) is the wavelength. The value of \\(n\\) is',
    options: [
      '\\(4\\)',
      '\\(2\\)',
      '\\(-4\\)',
      '\\(-2\\)'
    ],
    correctOption: 'C',
    explanation: 'By the Larmor formula for an oscillating dipole, \\(P = \\tfrac{\\mu_0 p_0^2 \\omega^4}{12\\pi c} \\propto \\omega^4 \\propto \\lambda^{-4}\\), so \\(n = -4\\).'
  },
  {
    number: 21,
    subject: 'Electromagnetic Theory and Optics',
    question: 'Let \\(E_0\\) and \\(B_0\\) denote the amplitudes of the electric and magnetic fields associated with a plane electromagnetic wave propagating in free space. Which relation is correct?',
    options: [
      '\\(E_0B_0=c\\)',
      '\\(E_0B_0=c^2\\)',
      '\\(\\dfrac{E_0}{B_0}=c\\)',
      '\\(\\dfrac{B_0}{E_0}=c\\)'
    ],
    correctOption: 'C',
    explanation: 'Maxwell\'s equations in vacuum require the electric and magnetic field amplitudes of a plane wave to satisfy \\(E_0 = cB_0\\), i.e., \\(\\tfrac{E_0}{B_0} = c\\).'
  },
  {
    number: 22,
    subject: 'Electromagnetic Theory and Optics',
    question: 'The electric field intensity at a distance \\(r\\) varies as \\(1/r\\) for',
    options: [
      'A point charge',
      'An infinitely long line charge with uniform charge density',
      'An infinite plane with uniform surface charge density',
      'An ideal electric dipole'
    ],
    correctOption: 'B',
    explanation: 'By Gauss\'s law on a coaxial cylinder, an infinite uniform line charge produces \\(E = \\tfrac{\\lambda}{2\\pi\\epsilon_0 r} \\propto 1/r\\) (point: \\(1/r^2\\), plane: constant, dipole: \\(1/r^3\\)).'
  },
  {
    number: 23,
    subject: 'Electromagnetic Theory and Optics',
    question: 'Two particles \\(X\\) and \\(Y\\) having equal charges are accelerated from rest through the same potential difference. They enter a uniform magnetic field perpendicularly and describe circular paths of radii \\(R_1\\) and \\(R_2\\), respectively. In the nonrelativistic limit, the ratio of their masses is',
    options: [
      '\\(\\sqrt{\\dfrac{R_1}{R_2}}\\)',
      '\\(\\sqrt{\\dfrac{R_2}{R_1}}\\)',
      '\\(\\dfrac{R_1}{R_2}\\)',
      '\\(\\left(\\dfrac{R_1}{R_2}\\right)^2\\)'
    ],
    correctOption: 'D',
    explanation: 'From \\(\\tfrac{1}{2}mv^2 = qV\\) and \\(R = \\tfrac{mv}{qB} = \\tfrac{1}{B}\\sqrt{\\tfrac{2mV}{q}}\\), we get \\(m \\propto R^2\\). Hence \\(\\tfrac{m_1}{m_2} = \\left(\\tfrac{R_1}{R_2}\\right)^2\\).'
  },

  // ── Quantum Mechanics and Atomic Physics (Q24–Q30) ──
  {
    number: 24,
    subject: 'Quantum Mechanics and Atomic Physics',
    question: 'The de Broglie wavelength of an electron having a kinetic energy of \\(1000\\,\\text{eV}\\) is approximately',
    options: [
      '\\(3.9\\,\\text{\\AA}\\)',
      '\\(0.39\\,\\text{\\AA}\\)',
      '\\(0.0039\\,\\text{\\AA}\\)',
      '\\(3.9\\,\\text{cm}\\)'
    ],
    correctOption: 'B',
    explanation: 'For a nonrelativistic electron accelerated through \\(V\\) volts, \\(\\lambda \\approx \\tfrac{12.27}{\\sqrt{V}}\\,\\text{\\AA}\\). Substituting \\(V = 1000\\,\\text{V}\\) gives \\(\\lambda \\approx \\tfrac{12.27}{31.62} \\approx 0.39\\,\\text{\\AA}\\).'
  },
  {
    number: 25,
    subject: 'Quantum Mechanics and Atomic Physics',
    question: 'The parity of the spherical harmonic \\(Y_l^m(\\theta,\\phi)\\) is',
    options: [
      '\\((-1)^m\\)',
      '\\((-1)^l\\)',
      '\\((-1)^{l+m}\\)',
      '\\((-1)^{l-m}\\)'
    ],
    correctOption: 'B',
    explanation: 'Under spatial inversion (\\(\\theta \\to \\pi - \\theta,\\; \\phi \\to \\phi + \\pi\\)), \\(Y_l^m(\\pi-\\theta,\\phi+\\pi) = (-1)^l Y_l^m(\\theta,\\phi)\\), so its parity is \\((-1)^l\\).'
  },
  {
    number: 26,
    subject: 'Quantum Mechanics and Atomic Physics',
    question: 'The selection rule for the orbital angular momentum quantum number \\(l\\) in an electric dipole transition is',
    options: [
      '\\(\\Delta l=0\\)',
      '\\(\\Delta l=0,\\pm 1\\)',
      '\\(\\Delta l=\\pm 1\\)',
      '\\(\\Delta l=1\\) only'
    ],
    correctOption: 'C',
    explanation: 'An electric dipole operator has odd parity and rank 1, so angular momentum and parity conservation require \\(\\Delta l = \\pm 1\\).'
  },
  {
    number: 27,
    subject: 'Quantum Mechanics and Atomic Physics',
    question: 'The wave functions of a particle moving in a periodic potential are known as',
    options: [
      'Dirac functions',
      'Einstein functions',
      'Fermi functions',
      'Bloch functions'
    ],
    correctOption: 'D',
    explanation: 'By Bloch\'s theorem, eigenstates of a Hamiltonian with a periodic lattice potential take the form \\(\\psi_k(\\vec{r}) = e^{i\\vec{k}\\cdot\\vec{r}}u_k(\\vec{r})\\), known as Bloch functions.'
  },
  {
    number: 28,
    subject: 'Quantum Mechanics and Atomic Physics',
    question: 'A quantum mechanical particle of mass \\(m\\) is confined in a one-dimensional infinite potential box of length \\(L\\). The particle is initially in its ground state. If the length of the box is slowly reduced to \\(L/2\\), its energy',
    options: [
      'Remains unchanged',
      'Becomes twice its original value',
      'Becomes half its original value',
      'Becomes four times its original value'
    ],
    correctOption: 'D',
    explanation: 'The ground-state energy is \\(E_1 = \\tfrac{h^2}{8mL^2} \\propto \\tfrac{1}{L^2}\\). Halving \\(L\\) adiabatically keeps the particle in the ground state while multiplying its energy by \\(2^2 = 4\\).'
  },
  {
    number: 29,
    subject: 'Quantum Mechanics and Atomic Physics',
    question: 'The ground-state energy of a particle in a one-dimensional infinite potential box is \\(0.25\\,\\text{eV}\\). The energy of the particle in its second excited state is',
    options: [
      '\\(0.25\\,\\text{eV}\\)',
      '\\(1\\,\\text{eV}\\)',
      '\\(2.25\\,\\text{eV}\\)',
      '\\(79.8\\,\\text{eV}\\)'
    ],
    correctOption: 'C',
    explanation: 'Energy levels scale as \\(E_n = n^2 E_1\\). The second excited state corresponds to \\(n = 3\\), so \\(E_3 = 3^2 \\times 0.25 = 2.25\\,\\text{eV}\\).'
  },
  {
    number: 30,
    subject: 'Quantum Mechanics and Atomic Physics',
    question: 'The first ionization energy of helium is \\(24.6\\,\\text{eV}\\). The total energy required to remove both electrons from a helium atom in its ground state is approximately',
    options: [
      '\\(49.2\\,\\text{eV}\\)',
      '\\(51.8\\,\\text{eV}\\)',
      '\\(38.2\\,\\text{eV}\\)',
      '\\(78.8\\,\\text{eV}\\)'
    ],
    correctOption: 'D',
    explanation: 'After removing one electron (\\(24.6\\,\\text{eV}\\)), \\(\\text{He}^+\\) is hydrogen-like with \\(Z = 2\\), so the second ionization energy is \\(Z^2 \\times 13.6\\,\\text{eV} = 54.4\\,\\text{eV}\\). Total energy \\(\\approx 24.6 + 54.4 = 79.0\\,\\text{eV} \\approx 78.8\\,\\text{eV}\\) (closest option).'
  },

  // ── Thermodynamics and Statistical Mechanics (Q31–Q36) ──
  {
    number: 31,
    subject: 'Thermodynamics and Statistical Mechanics',
    question: 'Microscopic particles having integral spin do not obey',
    options: [
      'Fermi–Dirac statistics',
      'Bose–Einstein statistics',
      'Maxwell–Boltzmann statistics in the classical limit',
      'Classical statistics in the high-temperature limit'
    ],
    correctOption: 'A',
    explanation: 'Integral-spin particles are bosons and obey Bose–Einstein statistics (approaching Maxwell–Boltzmann in the classical limit), never Fermi–Dirac statistics (which applies to half-integral-spin fermions).'
  },
  {
    number: 32,
    subject: 'Thermodynamics and Statistical Mechanics',
    question: 'The heat capacity at constant volume of a photon gas in a blackbody enclosure is proportional to',
    options: [
      '\\(T^2\\)',
      '\\(T\\)',
      '\\(T^4\\)',
      '\\(T^3\\)'
    ],
    correctOption: 'D',
    explanation: 'By Stefan–Boltzmann\'s law, internal energy satisfies \\(U = aVT^4\\). Therefore \\(C_V = \\left(\\tfrac{\\partial U}{\\partial T}\\right)_V = 4aVT^3 \\propto T^3\\).'
  },
  {
    number: 33,
    subject: 'Thermodynamics and Statistical Mechanics',
    question: 'The Fermi wave vector \\(k_F\\) of a three-dimensional free electron gas of number density \\(n\\) at absolute zero temperature is proportional to',
    options: [
      '\\(n^{1/2}\\)',
      '\\(n^{2/3}\\)',
      '\\(n^{1/3}\\)',
      '\\(n\\)'
    ],
    correctOption: 'C',
    explanation: 'In 3D, counting occupied states inside the Fermi sphere gives \\(k_F = (3\\pi^2 n)^{1/3}\\), so \\(k_F \\propto n^{1/3}\\).'
  },
  {
    number: 34,
    subject: 'Thermodynamics and Statistical Mechanics',
    question: 'A system consisting of two particles confined to a one-dimensional box has a phase-space dimension of',
    options: [
      '\\(2\\)',
      '\\(4\\)',
      '\\(6\\)',
      '\\(12\\)'
    ],
    correctOption: 'B',
    explanation: 'Each particle moving in 1D has 1 position coordinate and 1 conjugate momentum, so \\(N = 2\\) particles span a phase space of dimension \\(2Nd = 2(2)(1) = 4\\).'
  },
  {
    number: 35,
    subject: 'Thermodynamics and Statistical Mechanics',
    question: 'The temperature of a blackbody enclosure of fixed volume is doubled. The total number of photons inside the enclosure increases by a factor of',
    options: [
      '\\(2\\)',
      '\\(4\\)',
      '\\(8\\)',
      '\\(16\\)'
    ],
    correctOption: 'C',
    explanation: 'The total number of photons in a cavity of fixed volume scales as \\(N \\propto T^3\\). Doubling \\(T\\) increases \\(N\\) by a factor of \\(2^3 = 8\\).'
  },
  {
    number: 36,
    subject: 'Thermodynamics and Statistical Mechanics',
    question: 'The efficiency of a Carnot engine operating between absolute temperatures \\(T_1\\) and \\(T_2\\), where \\(T_1>T_2\\), is',
    options: [
      '\\(1+\\dfrac{T_2}{T_1}\\)',
      '\\(1+\\dfrac{T_1}{T_2}\\)',
      '\\(1-\\dfrac{T_1}{T_2}\\)',
      '\\(1-\\dfrac{T_2}{T_1}\\)'
    ],
    correctOption: 'D',
    explanation: 'For a Carnot engine with source at \\(T_1\\) and sink at \\(T_2\\) (\\(T_1 > T_2\\)), efficiency is \\(\\eta = 1 - \\tfrac{T_{\\text{cold}}}{T_{\\text{hot}}} = 1 - \\tfrac{T_2}{T_1}\\).'
  },

  // ── Electronics, Experimental Physics and Solid State Physics (Q37–Q40) ──
  {
    number: 37,
    subject: 'Electronics, Experimental Physics and Solid State Physics',
    question: 'The magnitude of the roll-off of a first-order low-pass filter is',
    options: [
      '\\(20\\,\\text{dB/decade}\\)',
      '\\(40\\,\\text{dB/decade}\\)',
      '\\(60\\,\\text{dB/decade}\\)',
      '\\(80\\,\\text{dB/decade}\\)'
    ],
    correctOption: 'A',
    explanation: 'Above the cutoff frequency \\(\\omega_c\\), a first-order low-pass filter has gain \\(|H| \\propto 1/\\omega\\), which decreases by \\(20\\,\\text{dB}\\) per tenfold increase in frequency (\\(20\\,\\text{dB/decade}\\)).'
  },
  {
    number: 38,
    subject: 'Electronics, Experimental Physics and Solid State Physics',
    question: 'X-rays are',
    options: [
      'Electromagnetic radiation of high frequency',
      'Electromagnetic radiation of low frequency',
      'Beams of electrons',
      'Beams of positive ions'
    ],
    correctOption: 'A',
    explanation: 'X-rays are short-wavelength, high-frequency electromagnetic radiation lying between ultraviolet radiation and gamma rays in the electromagnetic spectrum.'
  },
  {
    number: 39,
    subject: 'Electronics, Experimental Physics and Solid State Physics',
    question: 'Maximum power is transferred from a resistive source to a resistive load when',
    options: [
      'The source resistance is twice the load resistance',
      'The source resistance is equal to the load resistance',
      'The source resistance is half the load resistance',
      'The source resistance is negligible compared with the load resistance'
    ],
    correctOption: 'B',
    explanation: 'By the maximum power transfer theorem, \\(P_L = V^2 R_L / (R_S + R_L)^2\\) is maximized when \\(dP_L/dR_L = 0\\), giving \\(R_L = R_S\\).'
  },
  {
    number: 40,
    subject: 'Electronics, Experimental Physics and Solid State Physics',
    question: 'Metallic tungsten has a body-centred cubic (BCC) crystal structure. Its X-ray diffraction pattern does not contain the Bragg peak corresponding to',
    options: [
      '\\((111)\\)',
      '\\((200)\\)',
      '\\((110)\\)',
      '\\((222)\\)'
    ],
    correctOption: 'A',
    explanation: 'For a BCC lattice, the structure factor vanishes whenever \\(h + k + l\\) is odd. For \\((111)\\), \\(1+1+1 = 3\\) (odd), so the \\((111)\\) peak is systematically absent.'
  }
];

function getStrippedQuestions() {
  return QUIZ_2027_QUESTIONS.map((q) => ({
    number: q.number,
    subject: q.subject,
    question: q.question,
    options: q.options.slice(),
    marks: QUIZ_2027_META.marksPerCorrect,
    negativeMarks: 0
  }));
}

function getReviewQuestions(responsesMap) {
  const map = responsesMap && typeof responsesMap === 'object' ? responsesMap : {};
  return QUIZ_2027_QUESTIONS.map((q) => {
    const raw = map[q.number] !== undefined ? map[q.number] : map[String(q.number)];
    const sel = String(raw || '').trim().toUpperCase();
    const selectedOption = ['A', 'B', 'C', 'D'].includes(sel) ? sel : null;
    let status = 'unattempted';
    let marksObtained = 0;
    if (selectedOption) {
      if (selectedOption === q.correctOption) {
        status = 'correct';
        marksObtained = QUIZ_2027_META.marksPerCorrect;
      } else {
        status = 'incorrect';
        marksObtained = 0;
      }
    }
    return {
      number: q.number,
      subject: q.subject,
      question: q.question,
      options: q.options.slice(),
      selectedOption,
      correctOption: q.correctOption,
      status,
      marksObtained,
      maxMarks: QUIZ_2027_META.marksPerCorrect,
      explanation: q.explanation || ''
    };
  });
}

module.exports = {
  QUIZ_2027_META,
  QUIZ_2027_QUESTIONS,
  getStrippedQuestions,
  getReviewQuestions
};
