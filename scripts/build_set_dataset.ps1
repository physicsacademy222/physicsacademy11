$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$dataDir = Join-Path $root 'data'
$jsDir = Join-Path $root 'js'
New-Item -ItemType Directory -Force -Path $dataDir, $jsDir | Out-Null

$rawMarkdown = @'
## Part A · Questions 1–50

**1.** A particle in a one-dimensional infinite well of width \(L\) is in its first excited state. A partition is inserted at a point where the wave function already has an internal node. At what distance from the left wall is the partition inserted?

(a) \(L/4\)  
(b) \(L/3\)  
(c) \(L/2\)  
(d) \(3L/4\)  

**Correct option (c)** · \(L/2\)

**2.** A normalized state is given by \(\displaystyle |\psi\rangle=\frac{|0\rangle+i\sqrt3\,|1\rangle}{2}\), where \(|0\rangle\) and \(|1\rangle\) are orthogonal energy eigenstates with distinct energies. What is the probability of measuring \(E_1\)?

(a) \(1/4\)  
(b) \(3/4\)  
(c) \(\sqrt3/2\)  
(d) \(1/2\)  

**Correct option (b)** · \(3/4\)

**3.** A Hamiltonian is invariant under spatial inversion. A nondegenerate energy eigenstate has even parity. Which expectation value must vanish in this state?

(a) \(\langle x^2\rangle\)  
(b) \(\langle p_x^2\rangle\)  
(c) \(\langle H^2\rangle\)  
(d) \(\langle x^3\rangle\)  

**Correct option (d)** · \(\langle x^3\rangle\)

**4.** A spin-\(\tfrac12\) particle is prepared in the state \(|+z\rangle\). Its spin is measured along an axis making an angle of \(60^\circ\) with the positive \(z\)-axis. What is the probability of obtaining \(+\hbar/2\)?

(a) \(3/4\)  
(b) \(1/4\)  
(c) \(1/2\)  
(d) \(\sqrt3/2\)  

**Correct option (a)** · \(3/4\)

**5.** A normalized trial state for a variational calculation is orthogonal to the exact ground state. The Hamiltonian has discrete, nondegenerate energies \(E_0<E_1<E_2<\cdots\). Which statement must hold for the trial energy \(E_{\mathrm{tr}}\)?

(a) \(E_{\mathrm{tr}}=E_0\)  
(b) \(E_{\mathrm{tr}}\le E_1\)  
(c) \(E_{\mathrm{tr}}\ge E_1\)  
(d) \(E_0<E_{\mathrm{tr}}<E_1\)  

**Correct option (c)** · \(E_{\mathrm{tr}}\ge E_1\)

**6.** Outside a localized scattering potential, the outgoing part of a wave function is \(\psi_{\mathrm{sc}}=f(\theta)e^{ikr}/r\). At a fixed angle where \(f(\theta)\ne0\), how does the radial probability current density vary with \(r\) at large distances?

(a) \(r^{-1}\)  
(b) \(r^{-2}\)  
(c) \(r^{-3}\)  
(d) \(r^0\)  

**Correct option (b)** · \(r^{-2}\)

**7.** A classical particle has two independent quadratic momentum terms and one independent quadratic position term in its Hamiltonian. At thermal equilibrium, what is their total mean contribution to its energy?

(a) \(\tfrac12 k_BT\)  
(b) \(k_BT\)  
(c) \(2k_BT\)  
(d) \(\tfrac32 k_BT\)  

**Correct option (d)** · \(\tfrac32 k_BT\)

**8.** A system has 12 equally probable accessible microstates. A constraint reduces their number to 3. What is the entropy change \(S_f-S_i\)?

(a) \(-k_B\ln4\)  
(b) \(k_B\ln4\)  
(c) \(-k_B\ln9\)  
(d) \(k_B\ln(3/4)\)  

**Correct option (a)** · \(-k_B\ln4\)

**9.** For a Fermi gas at \(T>0\), what is the occupation probability of a single-particle state whose energy equals the chemical potential?

(a) \(0\)  
(b) \(1/4\)  
(c) \(1/2\)  
(d) \(1\)  

**Correct option (c)** · \(1/2\)

**10.** A blackbody cavity expands from volume \(V\) to \(3V\) while its absolute temperature falls from \(T\) to \(T/2\). What is the ratio of the final equilibrium photon number to the initial photon number?

(a) \(3/2\)  
(b) \(3/8\)  
(c) \(1/8\)  
(d) \(3/16\)  

**Correct option (b)** · \(3/8\)

**11.** For a closed system of fixed composition, the Helmholtz free energy satisfies \(dF=-S\,dT-P\,dV\). Which relation follows?

(a) \(\displaystyle P=\left(\frac{\partial F}{\partial T}\right)_V\)  
(b) \(\displaystyle S=\left(\frac{\partial F}{\partial V}\right)_T\)  
(c) \(\displaystyle P=\left(\frac{\partial F}{\partial V}\right)_T\)  
(d) \(\displaystyle S=-\left(\frac{\partial F}{\partial T}\right)_V\)  

**Correct option (d)** · \(\displaystyle S=-\left(\frac{\partial F}{\partial T}\right)_V\)

**12.** A particle takes \(N\) independent steps along a straight line. Each step has length \(a\) and is equally likely to be to the right or left. What is the root-mean-square displacement?

(a) \(a\sqrt N\)  
(b) \(Na\)  
(c) \(a/\sqrt N\)  
(d) \(Na^2\)  

**Correct option (a)** · \(a\sqrt N\)

**13.** An ideal operational amplifier operates in its linear region with negative feedback. Its non-inverting input is held at \(0.30\ \mathrm V\). What is the voltage at its inverting input?

(a) \(-0.30\ \mathrm V\)  
(b) \(0\ \mathrm V\)  
(c) \(0.30\ \mathrm V\)  
(d) The positive supply voltage  

**Correct option (c)** · \(0.30\ \mathrm V\)

**14.** A logic circuit has output \(Y=\overline{A+\overline B}\). For which input pair \((A,B)\) is \(Y=1\)?

(a) \((0,0)\)  
(b) \((0,1)\)  
(c) \((1,0)\)  
(d) \((1,1)\)  

**Correct option (b)** · \((0,1)\)

**15.** An ideal 8-bit ADC divides an input range of \(0\) to \(2.56\ \mathrm V\) into 256 equal intervals. What is the width of one interval?

(a) \(1\ \mathrm{mV}\)  
(b) \(5\ \mathrm{mV}\)  
(c) \(20\ \mathrm{mV}\)  
(d) \(10\ \mathrm{mV}\)  

**Correct option (d)** · \(10\ \mathrm{mV}\)

**16.** A sinusoidal carrier of frequency \(500\ \mathrm{kHz}\) is amplitude-modulated by a single tone of frequency \(4\ \mathrm{kHz}\). What is the separation between the lower and upper sidebands?

(a) \(8\ \mathrm{kHz}\)  
(b) \(4\ \mathrm{kHz}\)  
(c) \(2\ \mathrm{kHz}\)  
(d) \(16\ \mathrm{kHz}\)  

**Correct option (a)** · \(8\ \mathrm{kHz}\)

**17.** A voltmeter reads \(5.10\ \mathrm V\) when the reference voltage is \(5.00\ \mathrm V\). What is the magnitude of the percentage error relative to the reference voltage?

(a) \(0.2\%\)  
(b) \(1.0\%\)  
(c) \(2.0\%\)  
(d) \(5.0\%\)  

**Correct option (c)** · \(2.0\%\)

**18.** A transistor has a common-emitter current gain \(\beta=99\) in the active region. What is its common-base current gain \(\alpha\)?

(a) \(0.90\)  
(b) \(0.99\)  
(c) \(1.01\)  
(d) \(99\)  

**Correct option (b)** · \(0.99\)

**19.** A rigid diatomic molecule has rotational energies \(E_J=BJ(J+1)\), where \(B\) has units of energy. What photon energy is required for the transition \(J=2\to3\)?

(a) \(2B\)  
(b) \(4B\)  
(c) \(12B\)  
(d) \(6B\)  

**Correct option (d)** · \(6B\)

**20.** Which transition between hydrogen states satisfies the orbital selection rules for electric dipole radiation?

(a) \(3d\to2p\)  
(b) \(3s\to2s\)  
(c) \(3d\to1s\)  
(d) \(3p\to2p\)  

**Correct option (a)** · \(3d\to2p\)

**21.** A molecule with three atoms has a bent equilibrium geometry. How many independent normal modes of vibration does it have?

(a) \(2\)  
(b) \(4\)  
(c) \(3\)  
(d) \(5\)  

**Correct option (c)** · \(3\)

**22.** In a Stokes Raman scattering event, the molecule begins in its vibrational ground state and gains one vibrational quantum \(\hbar\Omega\). If the incident angular frequency is \(\omega_0\), what is the scattered angular frequency?

(a) \(\omega_0+\Omega\)  
(b) \(\omega_0-\Omega\)  
(c) \(\Omega-\omega_0\)  
(d) \(\omega_0\)  

**Correct option (b)** · \(\omega_0-\Omega\)

**23.** The conventional cubic cell of a crystal has identical atoms at the eight corners and at the centres of all six faces. How many atoms belong to one conventional cell?

(a) \(1\)  
(b) \(2\)  
(c) \(6\)  
(d) \(4\)  

**Correct option (d)** · \(4\)

**24.** For a band with dispersion \(E(k)=E_c+Ak^2\), where \(A>0\), what is the electron effective mass near \(k=0\)?

(a) \(\hbar^2/(2A)\)  
(b) \(2A/\hbar^2\)  
(c) \(\hbar^2/A\)  
(d) \(A/(2\hbar^2)\)  

**Correct option (a)** · \(\hbar^2/(2A)\)

**25.** At sufficiently low temperature, the heat capacity of an insulating three-dimensional crystal is dominated by acoustic phonons. If the temperature is increased from \(T\) to \(1.5T\) within the Debye regime, by what factor does the heat capacity increase?

(a) \(3/2\)  
(b) \(9/4\)  
(c) \(27/8\)  
(d) \(81/16\)  

**Correct option (c)** · \(27/8\)

**26.** A metal exhibits a negative Hall coefficient. Within the single-carrier Drude model, which statement follows?

(a) The carriers are positively charged.  
(b) The carriers are negatively charged.  
(c) The carrier concentration is zero.  
(d) The longitudinal conductivity is negative.  

**Correct option (b)** · The carriers are negatively charged.

**27.** A type-II superconductor is in an applied magnetic field satisfying \(H_{c1}<H<H_{c2}\). Which state is expected at equilibrium?

(a) A normal state throughout the sample  
(b) A state with complete flux expulsion throughout the bulk  
(c) A state with zero superconducting order parameter everywhere  
(d) A superconducting state containing quantized flux vortices  

**Correct option (d)** · A superconducting state containing quantized flux vortices.

**28.** Two nuclei have mass numbers \(A_1=16\) and \(A_2=128\). Using the nuclear radius law \(R=r_0A^{1/3}\), what is \(R_2/R_1\)?

(a) \(2\)  
(b) \(4\)  
(c) \(8\)  
(d) \(\sqrt8\)  

**Correct option (a)** · \(2\)

**29.** A nucleus in an excited \(2^+\) state decays directly to a \(0^+\) ground state by emitting one gamma photon. Which multipolarity is allowed?

(a) \(E1\)  
(b) \(M1\)  
(c) \(E2\)  
(d) \(M2\)  

**Correct option (c)** · \(E2\)

**30.** A meson has quark content \(u\bar s\). Taking the strangeness of an \(s\) quark to be \(-1\), what are the charge and strangeness of the meson?

(a) \(0,-1\)  
(b) \(+e,+1\)  
(c) \(+e,-1\)  
(d) \(-e,+1\)  

**Correct option (b)** · \(+e,+1\)

**31.** A radioactive sample initially contains \(N_0\) parent nuclei. After a time \(t\), \(N_0/8\) parent nuclei remain. What is the half-life?

(a) \(t/8\)  
(b) \(t/4\)  
(c) \(3t\)  
(d) \(t/3\)  

**Correct option (d)** · \(t/3\)

**32.** Which function is analytic at every finite point in the complex plane?

(a) \(e^{z^2}\)  
(b) \(|z|^2\)  
(c) \(1/(z-i)\)  
(d) \(\operatorname{Re}z\)  

**Correct option (a)** · \(e^{z^2}\)

**33.** A real symmetric matrix has two eigenvectors corresponding to distinct eigenvalues. Which property must these eigenvectors possess?

(a) Their norms must equal one.  
(b) They must have equal components.  
(c) Their inner product must vanish.  
(d) Their eigenvalues must be positive.  

**Correct option (c)** · Their inner product must vanish.

**34.** A real periodic function \(f(x)\) is odd about \(x=0\). Which terms can have nonzero coefficients in its Fourier series over \([-L,L]\)?

(a) Only the constant term  
(b) Only sine terms  
(c) Only cosine terms  
(d) The constant term and cosine terms  

**Correct option (b)** · Only sine terms.

**35.** A probability density is \(p(x)=Cx\) for \(0\le x\le2\) and zero elsewhere. What is \(C\)?

(a) \(2\)  
(b) \(1\)  
(c) \(1/4\)  
(d) \(1/2\)  

**Correct option (d)** · \(1/2\)

**36.** Which polynomial has the highest degree for which the composite Simpson \(1/3\) rule is guaranteed to give an exact integral on a uniform grid with an even number of subintervals?

(a) A cubic polynomial  
(b) A quadratic polynomial  
(c) A quartic polynomial  
(d) A fifth-degree polynomial  

**Correct option (a)** · A cubic polynomial.

**37.** A particle moves in the potential \(V(x,y)=\tfrac12kx^2\), with kinetic energy \(\tfrac12m(\dot x^2+\dot y^2)\). Which quantity is conserved because \(y\) is a cyclic coordinate?

(a) \(x\)  
(b) \(p_x\)  
(c) \(p_y\)  
(d) \(\dot x^2+\dot y^2\)  

**Correct option (c)** · \(p_y\)

**38.** For one canonical coordinate and momentum satisfying \(\{q,p\}=1\), what is \(\{q^2,p^2\}\)?

(a) \(2qp\)  
(b) \(4qp\)  
(c) \(0\)  
(d) \(q^2p^2\)  

**Correct option (b)** · \(4qp\)

**39.** A particle moves under an attractive central force. Its distance from the centre decreases from \(2r_0\) to \(r_0\). If its initial angular speed is \(\omega_0\), what is its final angular speed?

(a) \(\omega_0/4\)  
(b) \(\omega_0/2\)  
(c) \(2\omega_0\)  
(d) \(4\omega_0\)  

**Correct option (d)** · \(4\omega_0\)

**40.** An oscillator of mass \(m\) and spring constant \(k\) has period \(T\). The mass is changed to \(2m\) and the spring constant to \(8k\). What is the new period?

(a) \(T/2\)  
(b) \(T/4\)  
(c) \(2T\)  
(d) \(4T\)  

**Correct option (a)** · \(T/2\)

**41.** Two events occur at the same position in an inertial frame and are separated by a time \(\Delta\tau\). An observer moving at speed \(0.6c\) relative to that frame measures what time interval?

(a) \(0.60\Delta\tau\)  
(b) \(0.80\Delta\tau\)  
(c) \(1.25\Delta\tau\)  
(d) \(1.60\Delta\tau\)  

**Correct option (c)** · \(1.25\Delta\tau\)

**42.** A spherical conducting shell is in electrostatic equilibrium. Its closed cavity contains no charge. An external electric field is then applied, and equilibrium is restored. What is the electric field inside the cavity?

(a) Equal to the applied field  
(b) Zero everywhere  
(c) Zero only at the centre  
(d) Inversely proportional to the cavity radius  

**Correct option (b)** · Zero everywhere.

**43.** Two dielectric media meet at an interface carrying no free surface charge. Which pair of field components is continuous in electrostatics? Here \(n\) and \(t\) denote normal and tangential components.

(a) \(E_n\) and \(D_t\)  
(b) \(E_n\) and \(E_t\)  
(c) \(D_n\) and \(D_t\)  
(d) \(D_n\) and \(E_t\)  

**Correct option (d)** · \(D_n\) and \(E_t\)

**44.** A plane electromagnetic wave propagates in vacuum along \(+\hat y\). At a particular instant its electric field points along \(+\hat z\). In which direction does its magnetic field point?

(a) \(+\hat x\)  
(b) \(-\hat x\)  
(c) \(+\hat y\)  
(d) \(-\hat z\)  

**Correct option (a)** · \(+\hat x\)

**45.** A lossless transmission line of characteristic impedance \(75\ \Omega\) is terminated by a \(75\ \Omega\) resistor. What is the voltage reflection coefficient at the load?

(a) \(+1\)  
(b) \(-1\)  
(c) \(0\)  
(d) \(1/2\)  

**Correct option (c)** · \(0\)

**46.** An electric dipole of fixed magnitude \(p\) is placed in a uniform electric field of magnitude \(E\). Which orientation is a stable equilibrium?

(a) \(\theta=\pi/2\)  
(b) \(\theta=0\)  
(c) \(\theta=\pi\)  
(d) \(\theta=3\pi/4\)  

**Correct option (b)** · \(\theta=0\)

**47.** A circular loop of fixed area lies perpendicular to a spatially uniform magnetic field \(B(t)=B_0+\alpha t\), where \(\alpha>0\). How does the magnitude of the induced emf vary with time?

(a) It increases linearly.  
(b) It decreases exponentially.  
(c) It vanishes at all times.  
(d) It remains constant and nonzero.  

**Correct option (d)** · It remains constant and nonzero.

**48.** A quantum harmonic oscillator is in its ground state. Which pair gives \(\langle x\rangle\) and \(\langle x^2\rangle\), respectively?

(a) \(\displaystyle 0,\ \frac{\hbar}{2m\omega}\)  
(b) \(\displaystyle 0,\ \frac{\hbar}{m\omega}\)  
(c) \(\displaystyle \sqrt{\frac{\hbar}{2m\omega}},\ 0\)  
(d) \(\displaystyle 0,\ 0\)  

**Correct option (a)** · \(\displaystyle 0,\ \frac{\hbar}{2m\omega}\)

**49.** A normalized pure state has density operator \(\rho\). Which pair gives \(\operatorname{Tr}\rho\) and \(\operatorname{Tr}\rho^2\), respectively?

(a) \(0,1\)  
(b) \(1,0\)  
(c) \(1,1\)  
(d) \(1,1/2\)  

**Correct option (c)** · \(1,1\)

**50.** Two identical spin-\(\tfrac12\) fermions occupy the same spatial orbital. Which spin state is allowed?

(a) \(|\uparrow\uparrow\rangle\)  
(b) \(\displaystyle \frac{|\uparrow\downarrow\rangle-|\downarrow\uparrow\rangle}{\sqrt2}\)  
(c) \(\displaystyle \frac{|\uparrow\downarrow\rangle+|\downarrow\uparrow\rangle}{\sqrt2}\)  
(d) \(|\downarrow\downarrow\rangle\)  

**Correct option (b)** · The antisymmetric spin singlet.

## Part B · Questions 51–100

**51.** A particle in the ground state of an infinite well \(0<x<L\) is subjected to a weak perturbation \(H'=\lambda(x-L/4)\). What is the first-order energy correction?

(a) \(0\)  
(b) \(\lambda L/2\)  
(c) \(-\lambda L/4\)  
(d) \(\lambda L/4\)  

**Correct option (d)** · \(\lambda L/4\)

**52.** Two degenerate states of energy \(E_0\) are coupled by a perturbation whose matrix in the degenerate subspace is \(\begin{pmatrix}2u&u\\u&2u\end{pmatrix}\), with \(u>0\). What are the first-order corrected energies?

(a) \(E_0+u,\ E_0+3u\)  
(b) \(E_0-u,\ E_0+u\)  
(c) \(E_0,\ E_0+4u\)  
(d) \(E_0+2u,\ E_0+2u\)  

**Correct option (a)** · \(E_0+u,\ E_0+3u\)

**53.** In an infinite well of width \(L\), a particle makes a transition from \(n=3\) to \(n=2\). A second well of width \(2L\) contains an identical particle making the same transition. What is the ratio of the emitted wavelengths \(\lambda_{2L}/\lambda_L\)?

(a) \(1/4\)  
(b) \(2\)  
(c) \(4\)  
(d) \(1/2\)  

**Correct option (c)** · \(4\)

**54.** A beam is prepared entirely in \(|+z\rangle\). It passes through two ideal spin filters in sequence. The first transmits only \(|+x\rangle\), and the second transmits only \(|-z\rangle\). What fraction of the incident beam emerges?

(a) \(0\)  
(b) \(1/4\)  
(c) \(1/2\)  
(d) \(1/8\)  

**Correct option (b)** · \(1/4\)

**55.** A particle tunnels through a rectangular barrier of width \(a\). In the thick-barrier limit the transmission probability is \(T(a)\propto e^{-2\kappa a}\). If the barrier width increases by \(\Delta a=\ln 2/\kappa\), with its height and the particle energy unchanged, what is \(T(a+\Delta a)/T(a)\)?

(a) \(1/2\)  
(b) \(2\)  
(c) \(1/8\)  
(d) \(1/4\)  

**Correct option (d)** · \(1/4\)

**56.** A harmonic oscillator is prepared in \(|n=2\rangle\). What is the matrix element \(\langle 0|x^2|2\rangle\), using \(x=\sqrt{\hbar/(2m\omega)}(a+a^\dagger)\) and the standard number-state phases?

(a) \(\displaystyle \frac{\sqrt2\,\hbar}{2m\omega}\)  
(b) \(\displaystyle \frac{3\hbar}{2m\omega}\)  
(c) \(0\)  
(d) \(\displaystyle \frac{\sqrt6\,\hbar}{2m\omega}\)  

**Correct option (a)** · \(\displaystyle \frac{\sqrt2\,\hbar}{2m\omega}\)

**57.** A system has a nondegenerate ground state of energy zero and a threefold-degenerate excited level of energy \(\varepsilon\). At what temperature are the total populations of the two energy levels equal?

(a) \(\varepsilon\ln3/k_B\)  
(b) \(3\varepsilon/k_B\)  
(c) \(\varepsilon/(k_B\ln3)\)  
(d) \(\varepsilon/(3k_B)\)  

**Correct option (c)** · \(\varepsilon/(k_B\ln3)\)

**58.** Two distinguishable, noninteracting particles can each occupy a state of energy \(0\) or \(\varepsilon\). At a temperature for which \(e^{-\varepsilon/(k_BT)}=1/2\), what is the probability that the total energy is exactly \(\varepsilon\)?

(a) \(2/9\)  
(b) \(4/9\)  
(c) \(1/3\)  
(d) \(1/9\)  

**Correct option (b)** · \(4/9\)

**59.** Four identical bosons occupy three distinguishable, nondegenerate single-particle states. If there is no restriction on the total energy, how many occupation-number configurations are possible?

(a) \(12\)  
(b) \(18\)  
(c) \(81\)  
(d) \(15\)  

**Correct option (d)** · \(15\)

**60.** A monatomic ideal gas undergoes a reversible adiabatic expansion from volume \(V\) to \(8V\). If its initial temperature is \(400\ \mathrm K\), what is its final temperature?

(a) \(100\ \mathrm K\)  
(b) \(50\ \mathrm K\)  
(c) \(200\ \mathrm K\)  
(d) \(25\ \mathrm K\)  

**Correct option (a)** · \(100\ \mathrm K\)

**61.** A three-dimensional ideal Fermi gas at zero temperature has Fermi energy \(E_F\). What fraction of the particles have energies below \(E_F/4\)?

(a) \(1/2\)  
(b) \(1/4\)  
(c) \(1/8\)  
(d) \(1/16\)  

**Correct option (c)** · \(1/8\)

**62.** A paramagnetic ion has only two allowed energies, \(-\mu B\) and \(+\mu B\), each nondegenerate. If \(2\mu B=k_BT\ln3\), what fraction of ions occupy the lower level at equilibrium?

(a) \(1/4\)  
(b) \(3/4\)  
(c) \(2/3\)  
(d) \(1/2\)  

**Correct option (b)** · \(3/4\)

**63.** An ideal inverting summing amplifier has feedback resistance \(30\ \mathrm{k\Omega}\). Inputs \(+0.20\ \mathrm V\) and \(-0.10\ \mathrm V\) are applied through \(10\ \mathrm{k\Omega}\) and \(30\ \mathrm{k\Omega}\), respectively. The non-inverting terminal is grounded. What is the output voltage in the linear region?

(a) \(+0.50\ \mathrm V\)  
(b) \(-0.70\ \mathrm V\)  
(c) \(+0.70\ \mathrm V\)  
(d) \(-0.50\ \mathrm V\)  

**Correct option (d)** · \(-0.50\ \mathrm V\)

**64.** A \(9.0\ \mathrm V\) supply feeds a series resistor of \(1.0\ \mathrm{k\Omega}\) connected to a regulated output node. A \(5.0\ \mathrm V\) Zener diode and a \(2.5\ \mathrm{k\Omega}\) load are connected in parallel from that node to ground. Assuming ideal Zener regulation, what current flows through the Zener diode?

(a) \(2.0\ \mathrm{mA}\)  
(b) \(4.0\ \mathrm{mA}\)  
(c) \(6.0\ \mathrm{mA}\)  
(d) \(1.0\ \mathrm{mA}\)  

**Correct option (a)** · \(2.0\ \mathrm{mA}\)

**65.** A first-order RC low-pass filter has unity DC gain. At a frequency where its output amplitude is one-half the input amplitude, what is \(f/f_c\), where \(f_c\) is the cutoff frequency?

(a) \(1/\sqrt3\)  
(b) \(2\)  
(c) \(\sqrt3\)  
(d) \(\sqrt2\)  

**Correct option (c)** · \(\sqrt3\)

**66.** Three ideal toggle flip-flops are connected in cascade so that each divides its input frequency by two. A \(1.6\ \mathrm{MHz}\) clock drives the first stage. What is the frequency at the output of the third stage?

(a) \(100\ \mathrm{kHz}\)  
(b) \(200\ \mathrm{kHz}\)  
(c) \(400\ \mathrm{kHz}\)  
(d) \(800\ \mathrm{kHz}\)  

**Correct option (b)** · \(200\ \mathrm{kHz}\)

**67.** A resistance is calculated from \(R=V/I\). The voltage and current measurements have independent relative standard uncertainties of \(3\%\) and \(4\%\), respectively. Using first-order uncertainty propagation, what is the relative standard uncertainty in \(R\)?

(a) \(1\%\)  
(b) \(7\%\)  
(c) \(12\%\)  
(d) \(5\%\)  

**Correct option (d)** · \(5\%\)

**68.** The rotational constant of a diatomic molecule is \(B\). Isotopic substitution increases its reduced mass by \(25\%\) while leaving its equilibrium bond length unchanged. What is the new rotational constant?

(a) \(0.80B\)  
(b) \(1.25B\)  
(c) \(0.64B\)  
(d) \(\sqrt{1.25}\,B\)  

**Correct option (a)** · \(0.80B\)

**69.** A hydrogen atom emits one photon in a transition from \(n=4\) to \(n=2\). What is the ratio of this photon's frequency to that of the \(n=2\to1\) photon in hydrogen?

(a) \(1/2\)  
(b) \(1/3\)  
(c) \(1/4\)  
(d) \(3/4\)  

**Correct option (c)** · \(1/4\)

**70.** An atomic level has \(L=1\), \(S=\tfrac12\) and \(J=\tfrac32\). In the weak-field Zeeman regime, what is the energy separation between adjacent \(m_J\) sublevels? Use the LS-coupling Landé factor.

(a) \(\tfrac23\mu_BB\)  
(b) \(\tfrac43\mu_BB\)  
(c) \(\tfrac32\mu_BB\)  
(d) \(2\mu_BB\)  

**Correct option (b)** · \(\tfrac43\mu_BB\)

**71.** A laser operates in a linear vacuum cavity of length \(0.30\ \mathrm m\). Taking \(c=3.0\times10^8\ \mathrm{m\,s^{-1}}\), what is the frequency spacing between adjacent longitudinal modes?

(a) \(250\ \mathrm{MHz}\)  
(b) \(1.0\ \mathrm{GHz}\)  
(c) \(100\ \mathrm{MHz}\)  
(d) \(500\ \mathrm{MHz}\)  

**Correct option (d)** · \(500\ \mathrm{MHz}\)

**72.** In a monoatomic body-centred cubic crystal, the first allowed powder diffraction peak is the \((110)\) reflection. If this peak occurs at Bragg angle \(\theta_1\), what is \(\sin^2\theta_2/\sin^2\theta_1\) for the next allowed peak at the same wavelength?

(a) \(2\)  
(b) \(4/3\)  
(c) \(3/2\)  
(d) \(3\)  

**Correct option (a)** · \(2\)

**73.** A one-dimensional band has dispersion \(E(k)=E_0-2t\cos(ka)\), where \(t>0\). At \(k=\pi/(3a)\), what is the group velocity?

(a) \(ta/\hbar\)  
(b) \(2ta/\hbar\)  
(c) \(\sqrt3\,ta/\hbar\)  
(d) \(ta/(\sqrt3\,\hbar)\)  

**Correct option (c)** · \(\sqrt3\,ta/\hbar\)

**74.** For an intrinsic semiconductor, the effective densities of states satisfy \(N_v/N_c=4\). In the nondegenerate approximation, where is the intrinsic Fermi level relative to the middle of the band gap?

(a) \(k_BT\ln2\) below midgap  
(b) \(k_BT\ln2\) above midgap  
(c) \(k_BT\ln4\) above midgap  
(d) Exactly at midgap  

**Correct option (b)** · \(k_BT\ln2\) above midgap.

**75.** The low-temperature molar heat capacity of a metal is \(C=\gamma T+\beta T^3\), where \(\gamma=4.0\ \mathrm{mJ\,mol^{-1}K^{-2}}\) and \(\beta=0.25\ \mathrm{mJ\,mol^{-1}K^{-4}}\). At what nonzero temperature are the electronic and lattice contributions equal?

(a) \(2\ \mathrm K\)  
(b) \(8\ \mathrm K\)  
(c) \(16\ \mathrm K\)  
(d) \(4\ \mathrm K\)  

**Correct option (d)** · \(4\ \mathrm K\)

**76.** A superconducting ring encloses an effective area of \(2.0\times10^{-12}\ \mathrm{m^2}\). Neglecting screening corrections, what change in uniform perpendicular magnetic field changes the enclosed flux by one flux quantum? Take \(\Phi_0=2.07\times10^{-15}\ \mathrm{Wb}\).

(a) \(1.04\ \mathrm{mT}\)  
(b) \(0.104\ \mathrm{mT}\)  
(c) \(10.4\ \mathrm{mT}\)  
(d) \(1.04\ \mathrm{\mu T}\)  

**Correct option (a)** · Approximately \(1.04\ \mathrm{mT}\).

**77.** A nucleus initially at rest emits a gamma photon of energy \(1.0\ \mathrm{MeV}\). If the residual nucleus has rest energy \(Mc^2=1.0\times10^5\ \mathrm{MeV}\), what is its approximate nonrelativistic recoil energy?

(a) \(0.5\ \mathrm{eV}\)  
(b) \(50\ \mathrm{eV}\)  
(c) \(5\ \mathrm{eV}\)  
(d) \(500\ \mathrm{eV}\)  

**Correct option (c)** · \(5\ \mathrm{eV}\)

**78.** A nucleus undergoes two successive \(\beta^-\) decays followed by one \(\alpha\) decay. If the parent has mass number \(A\) and atomic number \(Z\), what are the final mass number and atomic number?

(a) \(A-4,\ Z-4\)  
(b) \(A-4,\ Z\)  
(c) \(A,\ Z+2\)  
(d) \(A-2,\ Z\)  

**Correct option (b)** · \(A-4,\ Z\)

**79.** An unpaired neutron occupies a \(1f_{7/2}\) orbital outside an even-even nuclear core of spin and parity \(0^+\). What ground-state spin and parity does the single-particle shell model predict?

(a) \(\tfrac72^+\)  
(b) \(\tfrac52^-\)  
(c) \(\tfrac32^-\)  
(d) \(\tfrac72^-\)  

**Correct option (d)** · \(J^\pi=\tfrac72^-\)

**80.** A radioactive parent has two independent decay channels. If each channel acting alone would give a half-life of \(12\ \mathrm h\), what is the observed half-life when both channels are open?

(a) \(6\ \mathrm h\)  
(b) \(12\ \mathrm h\)  
(c) \(24\ \mathrm h\)  
(d) \(3\ \mathrm h\)  

**Correct option (a)** · \(6\ \mathrm h\)

**81.** A positively oriented circular contour is defined by \(|z|=2\). What is the value of \(\displaystyle\oint_{|z|=2}\frac{z+1}{z(z-3)}\,dz\)?

(a) \(2\pi i/3\)  
(b) \(-2\pi i\)  
(c) \(-2\pi i/3\)  
(d) \(0\)  

**Correct option (c)** · \(-2\pi i/3\)

**82.** The Fourier transform is defined by \(F(k)=\int_{-\infty}^{\infty}f(x)e^{-ikx}\,dx\). For real \(a\), what is the Fourier transform of \(g(x)=f(x-a)+f(x+a)\)?

(a) \(2i\sin(ka)F(k)\)  
(b) \(2\cos(ka)F(k)\)  
(c) \(e^{-2ika}F(k)\)  
(d) \(\cos^2(ka)F(k)\)  

**Correct option (b)** · \(2\cos(ka)F(k)\)

**83.** A \(3\times3\) matrix \(A\) has eigenvalues \(1,2,4\). What is \(\det(A^2+I)\), where \(I\) is the identity matrix?

(a) \(65\)  
(b) \(85\)  
(c) \(144\)  
(d) \(170\)  

**Correct option (d)** · \(170\)

**84.** Let \(G(x,x_0)\) satisfy \(\dfrac{d^2G}{dx^2}-\alpha^2G=-2\delta(x-x_0)\), with \(G\) continuous at \(x_0\). What is the derivative jump \(G'(x_0^+)-G'(x_0^-)\)?

(a) \(-2\)  
(b) \(+2\)  
(c) \(-2\alpha\)  
(d) \(0\)  

**Correct option (a)** · \(-2\)

**85.** A quantity \(y(x)\) is known to be a quadratic polynomial. Measurements give \(y(1)=3\), \(y(2)=7\) and \(y(3)=13\). What value does quadratic interpolation give at \(x=1.5\)?

(a) \(4.25\)  
(b) \(4.50\)  
(c) \(4.75\)  
(d) \(5.00\)  

**Correct option (c)** · \(4.75\)

**86.** A numerical method has leading error \(Ch^2\), where \(h\) is the grid spacing. It gives \(I(h)=2.08\) and \(I(h/2)=2.02\). What estimate follows on eliminating the leading error by Richardson extrapolation?

(a) \(1.98\)  
(b) \(2.00\)  
(c) \(2.04\)  
(d) \(2.06\)  

**Correct option (b)** · \(2.00\)

**87.** Two equal masses \(m\) lie on a frictionless line between fixed walls. Three identical springs of constant \(k\) connect the left wall to mass 1, mass 1 to mass 2, and mass 2 to the right wall. What is the ratio of the higher to the lower normal-mode angular frequency?

(a) \(3\)  
(b) \(2\)  
(c) \(\sqrt2\)  
(d) \(\sqrt3\)  

**Correct option (d)** · \(\sqrt3\)

**88.** A particle of mass \(m\) moves in the potential \(V(x)=ax^4-bx^2\), with \(a,b>0\). What is the angular frequency of small oscillations about either minimum?

(a) \(2\sqrt{b/m}\)  
(b) \(\sqrt{2b/m}\)  
(c) \(\sqrt{b/m}\)  
(d) \(2\sqrt{a/m}\)  

**Correct option (a)** · \(2\sqrt{b/m}\)

**89.** For \(q>0\), let \(Q=q^2\) and \(P=p/(2q)\), where \(\{q,p\}=1\). Which statement is correct?

(a) \(\{Q,P\}=2q\), so the transformation is noncanonical.  
(b) \(\{Q,P\}=0\), so the transformation is canonical.  
(c) \(\{Q,P\}=1\), so the transformation is canonical.  
(d) \(\{Q,P\}=1/2\), so the transformation is noncanonical.  

**Correct option (c)** · \(\{Q,P\}=1\), so the transformation is canonical.

**90.** A particle moves in a circular orbit of radius \(r_0\) under the attractive force \(F(r)=-kr\), with \(k>0\). If \(\omega_\phi\) is its orbital angular frequency, what is the angular frequency of small radial oscillations at fixed angular momentum?

(a) \(\omega_\phi\)  
(b) \(2\omega_\phi\)  
(c) \(\sqrt2\,\omega_\phi\)  
(d) \(\omega_\phi/2\)  

**Correct option (b)** · \(2\omega_\phi\)

**91.** A spacecraft moves at \(0.60c\) relative to Earth. It launches a probe forwards at \(0.50c\) relative to the spacecraft. What is the probe's speed relative to Earth?

(a) \(0.55c\)  
(b) \(0.75c\)  
(c) \(1.10c\)  
(d) \(\dfrac{11}{13}c\)  

**Correct option (d)** · \(\dfrac{11}{13}c\)

**92.** A bead of mass \(m\) moves radially outwards at speed \(v\) relative to a platform rotating with \(\boldsymbol\Omega=\Omega\hat z\). At the instant the bead is on the positive \(x\)-axis, what is the Coriolis force in the rotating frame?

(a) \(-2m\Omega v\,\hat y\)  
(b) \(+2m\Omega v\,\hat y\)  
(c) \(-m\Omega v\,\hat x\)  
(d) \(+m\Omega v\,\hat x\)  

**Correct option (a)** · \(-2m\Omega v\,\hat y\)

**93.** A solid sphere of radius \(R\) carries a spherically symmetric volume charge density \(\rho(r)=Ar\), with \(A>0\). What is the magnitude of the electric field at \(r=R/2\)?

(a) \(\dfrac{AR^2}{4\varepsilon_0}\)  
(b) \(\dfrac{AR^2}{8\varepsilon_0}\)  
(c) \(\dfrac{AR^2}{16\varepsilon_0}\)  
(d) \(\dfrac{AR^2}{32\varepsilon_0}\)  

**Correct option (c)** · \(\dfrac{AR^2}{16\varepsilon_0}\)

**94.** A parallel-plate capacitor of vacuum capacitance \(C_0\) is filled with two dielectric slabs of equal thickness along the field direction. Their relative permittivities are 2 and 6. Neglecting fringing, what is the new capacitance?

(a) \(2C_0\)  
(b) \(3C_0\)  
(c) \(4C_0\)  
(d) \(6C_0\)  

**Correct option (b)** · \(3C_0\)

**95.** A long coaxial cable carries current \(+I\) uniformly over its inner solid conductor of radius \(a\). The return current flows on a thin outer shell of radius \(b>a\). What is the magnetic field magnitude at \(r=a/2\), assuming permeability \(\mu_0\)?

(a) \(\dfrac{\mu_0I}{\pi a}\)  
(b) \(\dfrac{\mu_0I}{2\pi a}\)  
(c) \(0\)  
(d) \(\dfrac{\mu_0I}{4\pi a}\)  

**Correct option (d)** · \(\dfrac{\mu_0I}{4\pi a}\)

**96.** A plane wave is normally incident from vacuum onto a lossless, nonmagnetic dielectric of refractive index \(n=3\). What fraction of the incident time-averaged power is reflected?

(a) \(1/4\)  
(b) \(1/2\)  
(c) \(1/9\)  
(d) \(3/4\)  

**Correct option (a)** · \(1/4\)

**97.** A lossless \(50\ \Omega\) transmission line is terminated by a purely resistive \(150\ \Omega\) load. What is the voltage standing-wave ratio?

(a) \(1.5\)  
(b) \(2\)  
(c) \(3\)  
(d) \(4\)  

**Correct option (c)** · \(3\)

**98.** An empty rectangular waveguide has internal dimensions \(a=3.0\ \mathrm{cm}\) and \(b=1.0\ \mathrm{cm}\). What is the cutoff frequency of the \(\mathrm{TE}_{10}\) mode? Take \(c=3.0\times10^8\ \mathrm{m\,s^{-1}}\).

(a) \(2.5\ \mathrm{GHz}\)  
(b) \(5.0\ \mathrm{GHz}\)  
(c) \(10.0\ \mathrm{GHz}\)  
(d) \(15.0\ \mathrm{GHz}\)  

**Correct option (b)** · \(5.0\ \mathrm{GHz}\)

**99.** A particle is confined to a two-dimensional square infinite well of side \(L\). Its energies are \(E_{n_x,n_y}=E_*(n_x^2+n_y^2)\), with positive integers \(n_x,n_y\). Ignoring spin, how many independent spatial eigenstates have energy \(50E_*\)?

(a) \(1\)  
(b) \(2\)  
(c) \(4\)  
(d) \(3\)  

**Correct option (d)** · \(3\)

**100.** Six noninteracting spin-\(\tfrac12\) fermions occupy the ground configuration of a one-dimensional harmonic trap of angular frequency \(\omega\). The single-particle energies are \(E_n=(n+\tfrac12)\hbar\omega\), with \(n=0,1,2,\ldots\). What is the total ground-state energy of the six-particle system?

(a) \(9\hbar\omega\)  
(b) \(6\hbar\omega\)  
(c) \(\tfrac{15}{2}\hbar\omega\)  
(d) \(12\hbar\omega\)  

**Correct option (a)** · \(9\hbar\omega\)
'@

$letters = @('a', 'b', 'c', 'd')
$lines = $rawMarkdown -split "`r?`n"
$currentPart = 'Part A'
$questions = New-Object System.Collections.Generic.List[object]
$keysMap = [ordered]@{}

$curNum = 0
$curStem = New-Object System.Collections.Generic.List[string]
$curOpts = @{}
$curAnsLetter = $null
$curAnsText = ''

function Flush-Question {
  if ($curNum -le 0) { return }
  $partName = if ($curNum -le 50) { 'Part A' } else { 'Part B' }
  $qId = "set-physics-2027-q$curNum"
  $optArr = @($curOpts['a'], $curOpts['b'], $curOpts['c'], $curOpts['d'])
  $optIds = @("$qId-a", "$qId-b", "$qId-c", "$qId-d")
  $cIdx = [array]::IndexOf($letters, $curAnsLetter)
  if ($cIdx -lt 0 -or $cIdx -gt 3) { throw "Missing valid answer for Q$curNum" }
  foreach ($o in $optArr) {
    if ([string]::IsNullOrWhiteSpace($o)) { throw "Empty option on Q$curNum" }
  }
  $stemStr = ($curStem -join "`n").Trim()
  $questions.Add([ordered]@{
    id = $qId
    questionId = $qId
    number = $curNum
    part = $partName
    section = $partName
    subj = $partName
    type = 'MCQ'
    marks = 4
    negMarks = 1
    marksDisplay = '+4 / -1'
    question = $stemStr
    options = $optArr
    optionIds = $optIds
  })
  $keysMap[$qId] = [ordered]@{
    questionId = $qId
    number = $curNum
    part = $partName
    correctIndex = $cIdx
    correctOptionId = $optIds[$cIdx]
    correctLabel = "($($letters[$cIdx]))"
    answerText = $curAnsText
    justification = ''
  }
}

foreach ($ln in $lines) {
  $t = $ln.Trim()
  if ($t -match '^##\s+(Part\s+[AB])') {
    $currentPart = $matches[1]
    continue
  }
  if ($t -match '^\*\*(\d+)\.\*\*\s*(.+)$') {
    Flush-Question
    $curNum = [int]$matches[1]
    $curStem = New-Object System.Collections.Generic.List[string]
    $curStem.Add($matches[2].Trim())
    $curOpts = @{}
    $curAnsLetter = $null
    $curAnsText = ''
    continue
  }
  if ($t -match '^\(([a-d])\)\s*(.+)$') {
    $curOpts[$matches[1]] = $matches[2].TrimEnd()
    continue
  }
  if ($t -match '^\*\*Correct option \(([a-d])\)\*\*\s*(.+)$') {
    $curAnsLetter = $matches[1]
    $restAns = $matches[2].Trim()
    # Strip separator dot/pipe if present
    $idxDot = $restAns.IndexOf(' ')
    if ($restAns.StartsWith([string][char]0x00B7) -or $restAns.StartsWith('|') -or -not ($restAns[0] -match '[a-zA-Z0-9\\(]')) {
      $restAns = ($restAns -replace '^[^a-zA-Z0-9\\(\-]+', '').Trim()
    }
    $curAnsText = $restAns
    continue
  }
  if (-not [string]::IsNullOrWhiteSpace($t) -and $curNum -gt 0 -and $curOpts.Count -eq 0) {
    $curStem.Add($t)
  }
}
Flush-Question

if ($questions.Count -ne 100) {
  throw "Expected 100 questions, got $($questions.Count)"
}

$publicDataset = [ordered]@{
  examTitle = 'SET Physics 2027'
  paperKey = 'set-physics-2027'
  category = 'SET Physics'
  totalQuestions = 100
  durationMinutes = 120
  maxMarks = 400
  correctMark = 4
  incorrectMark = 1
  language = 'English'
  sections = @(
    [ordered]@{ name = 'Part A'; label = 'Part A (Q1–Q50)'; part = 'Part A'; start = 0; count = 50; maxMarks = 200 },
    [ordered]@{ name = 'Part B'; label = 'Part B (Q51–Q100)'; part = 'Part B'; start = 50; count = 50; maxMarks = 200 }
  )
  questions = $questions
}

$keysDataset = [ordered]@{
  paperKey = 'set-physics-2027'
  keys = $keysMap
}

$utf8NoBom = New-Object System.Text.UTF8Encoding($false)
$pubJson = $publicDataset | ConvertTo-Json -Depth 10
$keysJson = $keysDataset | ConvertTo-Json -Depth 10

[System.IO.File]::WriteAllText((Join-Path $dataDir 'set-physics-2027.json'), $pubJson, $utf8NoBom)
[System.IO.File]::WriteAllText((Join-Path $jsDir 'set-physics-2027.js'), "window.setPhysics2027 = $pubJson;`n", $utf8NoBom)
[System.IO.File]::WriteAllText((Join-Path $dataDir 'set-physics-2027-keys.json'), $keysJson, $utf8NoBom)
[System.IO.File]::WriteAllText((Join-Path $jsDir 'set-physics-2027-keys.js'), "window.setPhysics2027Keys = ($keysJson).keys;`n", $utf8NoBom)

Write-Output "BUILT SET PHYSICS 2027: Title='$($publicDataset.examTitle)', Total=$($questions.Count) Qs, MaxMarks=$($publicDataset.maxMarks), Keys=$($keysMap.Count)"
