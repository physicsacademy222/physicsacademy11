/**
 * Physics Academy — New Year Physics Quiz 2027
 * AUTHORITATIVE PRIVATE QUESTION BANK & ANSWER KEY (Q1–Q40)
 *
 * SECURITY: Lives inside `api/_data/` so Vercel NEVER serves it over HTTP.
 * `correctOption` MUST NEVER be sent to the client — neither during the exam
 * nor in post-submission results.
 *
 * Pattern: 40 MCQs | +3 Correct | 0 Incorrect | 0 Unattempted | Max 120 | 60 Min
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
    correctOption: 'D'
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
    correctOption: 'D'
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
    correctOption: 'A'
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
    correctOption: 'D'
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
    correctOption: 'C'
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
    correctOption: 'B'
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
    correctOption: 'B'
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
    correctOption: 'D'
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
    correctOption: 'B'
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
    correctOption: 'C'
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
    correctOption: 'C'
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
    correctOption: 'B'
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
    correctOption: 'C'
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
    correctOption: 'B'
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
    correctOption: 'A'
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
    correctOption: 'D'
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
    correctOption: 'B'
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
    correctOption: 'A'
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
    correctOption: 'A'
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
    correctOption: 'C'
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
    correctOption: 'C'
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
    correctOption: 'B'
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
    correctOption: 'D'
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
    correctOption: 'B'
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
    correctOption: 'B'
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
    correctOption: 'C'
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
    correctOption: 'D'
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
    correctOption: 'D'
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
    correctOption: 'C'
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
    correctOption: 'D'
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
    correctOption: 'A'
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
    correctOption: 'D'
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
    correctOption: 'C'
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
    correctOption: 'B'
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
    correctOption: 'C'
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
    correctOption: 'D'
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
    correctOption: 'A'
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
    correctOption: 'A'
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
    correctOption: 'B'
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
    correctOption: 'A'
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

module.exports = {
  QUIZ_2027_META,
  QUIZ_2027_QUESTIONS,
  getStrippedQuestions
};
