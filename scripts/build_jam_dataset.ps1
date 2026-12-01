# Build IIT JAM Physics 2027 – Model Paper 1 dataset (60 Questions: 30 MCQ + 10 MSQ + 20 NAT)
# Outputs: data/iit-jam-2027-paper1.json and js/iit-jam-2027-paper1.js

$ErrorActionPreference = 'Stop'

function New-JamQ {
    param(
        [int]$Num,
        [string]$Question,
        [string[]]$Options = @(),
        [object]$Key,
        [int]$DecimalPlaces = -1,
        [bool]$IntegerOnly = $false
    )
    $cleanQ = ($Question -replace "`r`n", "`n").Trim()
    $cleanOpts = @($Options | ForEach-Object { ($_ -replace "`r`n", "`n").Trim() })

    if ($Num -le 10) {
        $part = 'Section A'
        $subj = 'Section A (MCQ · Q1–Q10)'
        $type = 'MCQ'
        $marks = 1
        $negThirds = 1
        $negMarks = [math]::Round(1.0 / 3.0, 6)
        $marksDisplay = '+1.00 / -1/3'
    } elseif ($Num -le 30) {
        $part = 'Section A'
        $subj = 'Section A (MCQ · Q11–Q30)'
        $type = 'MCQ'
        $marks = 2
        $negThirds = 2
        $negMarks = [math]::Round(2.0 / 3.0, 6)
        $marksDisplay = '+2.00 / -2/3'
    } elseif ($Num -le 40) {
        $part = 'Section B'
        $subj = 'Section B (MSQ · Q31–Q40)'
        $type = 'MSQ'
        $marks = 2
        $negThirds = 0
        $negMarks = 0
        $marksDisplay = '+2.00 / 0.00'
    } elseif ($Num -le 50) {
        $part = 'Section C'
        $subj = 'Section C (NAT · Q41–Q50)'
        $type = 'NAT'
        $marks = 1
        $negThirds = 0
        $negMarks = 0
        $marksDisplay = '+1.00 / 0.00'
    } else {
        $part = 'Section C'
        $subj = 'Section C (NAT · Q51–Q60)'
        $type = 'NAT'
        $marks = 2
        $negThirds = 0
        $negMarks = 0
        $marksDisplay = '+2.00 / 0.00'
    }

    $obj = [ordered]@{
        id = $Num
        number = $Num
        part = $part
        subj = $subj
        type = $type
        marks = $marks
        negMarks = $negMarks
        marksThirds = ($marks * 3)
        negThirds = $negThirds
        marksDisplay = $marksDisplay
        question = $cleanQ
    }

    if ($type -eq 'MCQ') {
        if ($cleanOpts.Count -ne 4) { throw "Q${Num} must have 4 options" }
        $k = [string]$Key
        $idx = @('A','B','C','D').IndexOf($k.Trim().ToUpper())
        if ($idx -lt 0) { throw "Invalid MCQ key '$k' for Q${Num}" }
        $obj.options = $cleanOpts
        $obj.correctAnswer = $k.Trim().ToUpper()
        $obj.correctIndex = $idx
    } elseif ($type -eq 'MSQ') {
        if ($cleanOpts.Count -ne 4) { throw "Q${Num} must have 4 options" }
        $arr = @($Key | ForEach-Object { ([string]$_).Trim().ToUpper() } | Sort-Object -Unique)
        if ($arr.Count -lt 1) { throw "MSQ Q${Num} needs at least one key" }
        $idxs = @($arr | ForEach-Object {
            $ix = @('A','B','C','D').IndexOf($_)
            if ($ix -lt 0) { throw "Invalid MSQ option '$_' for Q${Num}" }
            $ix
        } | Sort-Object)
        $obj.options = $cleanOpts
        $obj.correctAnswer = ($arr -join ', ')
        $obj.correctIndices = $idxs
    } else {
        $ansStr = ([string]$Key).Trim()
        $parsed = 0.0
        if (-not [double]::TryParse($ansStr, [System.Globalization.NumberStyles]::Float, [System.Globalization.CultureInfo]::InvariantCulture, [ref]$parsed)) {
            throw "Invalid NAT number '$ansStr' for Q${Num}"
        }
        $obj.options = @()
        $obj.correctAnswer = $ansStr
        if ($DecimalPlaces -ge 0) { $obj.decimalPlaces = $DecimalPlaces }
        if ($IntegerOnly) { $obj.integerOnly = $true }
    }

    return $obj
}

$questions = @(
    # ══ SECTION A — Single-Correct MCQs (Q1–Q10: +1 / -1/3) ══════════════════
    (New-JamQ 1 @'
Two square matrices \(A\) and \(B\) satisfy \(AB-BA=\lambda I_3\), where \(I_3\) is the \(3\times3\) identity matrix. What is \(\lambda\)?
'@ @('\(-1\)', '\(0\)', '\(1\)', '\(3\)') 'B'),

    (New-JamQ 2 @'
Two coherent beams of intensities \(I\) and \(9I\) have the same polarization. Their relative phase can be varied continuously. What is the visibility of the interference fringes?
'@ @('\(\tfrac15\)', '\(\tfrac13\)', '\(\tfrac35\)', '\(\tfrac45\)') 'C'),

    (New-JamQ 3 @'
A particle moves on a circle of radius \(R\). Its angular position is \(\theta(t)=bt^2\), where \(b>0\). At what time are its tangential and radial accelerations equal in magnitude?
'@ @('\(\dfrac{1}{\sqrt{2b}}\)', '\(\dfrac{1}{2\sqrt b}\)', '\(\sqrt{\dfrac{2}{b}}\)', '\(\dfrac{1}{\sqrt b}\)') 'A'),

    (New-JamQ 4 @'
A parallel-plate capacitor is charged and then disconnected from its battery. A dielectric of relative permittivity \(4\) completely fills the gap. If the initial stored energy was \(U\), what is the final stored energy?
'@ @('\(4U\)', '\(2U\)', '\(U/2\)', '\(U/4\)') 'D'),

    (New-JamQ 5 @'
An ideal gas is in thermal equilibrium at temperature \(T\). At what temperature will its most probable molecular speed equal its original root-mean-square speed?
'@ @('\(2T/3\)', '\(3T/2\)', '\(\sqrt{3/2}\,T\)', '\(3T\)') 'B'),

    (New-JamQ 6 @'
A particle in a one-dimensional infinite well is in the normalized state

\[
\psi=\frac{\phi_1+i\sqrt3\,\phi_2}{2},
\]

where \(\phi_1\) and \(\phi_2\) are orthonormal energy eigenstates. What is the probability that an energy measurement gives \(E_2\)?
'@ @('\(1/4\)', '\(1/2\)', '\(3/4\)', '\(\sqrt3/2\)') 'C'),

    (New-JamQ 7 @'
An ideal operational amplifier operates in its linear region with negative feedback. Its non-inverting input is held at \(0.30\,\mathrm V\). A voltmeter of infinite input resistance is connected between the inverting input and ground. What does it read?
'@ @('\(0\,\mathrm V\)', '\(-0.30\,\mathrm V\)', 'The positive supply voltage', '\(0.30\,\mathrm V\)') 'D'),

    (New-JamQ 8 @'
In a cubic crystal, a plane cuts the \(x\)- and \(z\)-axes at \(2a\) and \(a\), respectively, and is parallel to the \(y\)-axis. What are its Miller indices?
'@ @('\((102)\)', '\((201)\)', '\((120)\)', '\((210)\)') 'A'),

    (New-JamQ 9 @'
A source emits sound of frequency \(f\) in still air. An observer moves directly towards the stationary source at one-tenth of the speed of sound. What frequency does the observer hear?
'@ @('\(10f/11\)', '\(10f/9\)', '\(11f/10\)', '\(9f/10\)') 'C'),

    (New-JamQ 10 @'
A digital circuit has output \(Y=A\oplus(A\oplus B)\), where \(\oplus\) denotes the exclusive-OR operation. Which expression equals \(Y\)?
'@ @('\(A\)', '\(B\)', '\(\overline B\)', '\(AB\)') 'B'),

    # ══ SECTION A — Single-Correct MCQs (Q11–Q30: +2 / -2/3) ═════════════════
    (New-JamQ 11 @'
The motion of a unit-mass particle obeys

\[
\ddot x+4\dot x+4x=0.
\]

Initially \(x(0)=0\) and \(\dot x(0)=v_0>0\). At what time does the particle first reach its maximum displacement? The coefficients are in SI units.
'@ @('\(0.25\,\mathrm s\)', '\(1.00\,\mathrm s\)', '\(2.00\,\mathrm s\)', '\(0.50\,\mathrm s\)') 'D'),

    (New-JamQ 12 @'
A bead slides without friction along a straight horizontal rod rotating at constant angular speed \(\Omega\) about one end. The bead starts at radius \(r_0\) with zero radial speed relative to the rod. What is its radial speed when it reaches \(2r_0\)?
'@ @('\(\sqrt3\,\Omega r_0\)', '\(\Omega r_0\)', '\(2\Omega r_0\)', '\(3\Omega r_0\)') 'A'),

    (New-JamQ 13 @'
A solid cylinder of mass \(M\) and radius \(R\) rolls without slipping on a horizontal surface. A horizontal force \(F\) acts to the right at its centre. What is the static friction force exerted by the surface?
'@ @('\(F/3\) to the right', '\(F/2\) to the left', '\(F/3\) to the left', '\(2F/3\) to the right') 'C'),

    (New-JamQ 14 @'
A particle moves in the central potential

\[
V(r)=-\frac{k}{r}+\frac{\alpha}{r^2},
\qquad k,\alpha>0.
\]

For angular momentum magnitude \(L\) and particle mass \(m\), what is the radius of a circular orbit?
'@ @('\(\dfrac{L^2}{mk}\)', '\(\dfrac{L^2+2m\alpha}{mk}\)', '\(\dfrac{L^2-2m\alpha}{mk}\)', '\(\dfrac{L^2+m\alpha}{2mk}\)') 'B'),

    (New-JamQ 15 @'
A transverse wave travels along a uniform string under tension \(T\). A second wave on the same string has twice the frequency and half the displacement amplitude of the first. What is the ratio of their time-averaged powers \(P_2/P_1\)?
'@ @('\(1/4\)', '\(1/2\)', '\(2\)', '\(1\)') 'D'),

    (New-JamQ 16 @'
A double slit is illuminated normally with monochromatic light. Each slit has width \(a\), and the slit centres are separated by \(4a\). How many bright interference orders lie strictly between the first single-slit diffraction minima on either side of the centre? Include the central order.
'@ @('\(7\)', '\(5\)', '\(8\)', '\(9\)') 'A'),

    (New-JamQ 17 @'
Two thin converging lenses of focal lengths \(20\,\mathrm{cm}\) and \(30\,\mathrm{cm}\) are separated by \(10\,\mathrm{cm}\) in air. Parallel rays enter the \(20\,\mathrm{cm}\) lens first. How far beyond the second lens do they meet?
'@ @('\(6.0\,\mathrm{cm}\)', '\(10.0\,\mathrm{cm}\)', '\(7.5\,\mathrm{cm}\)', '\(15.0\,\mathrm{cm}\)') 'C'),

    (New-JamQ 18 @'
A spherical cavity of radius \(a\) is carved out of a uniformly charged insulating sphere. The original volume charge density was \(\rho>0\). The vector from the sphere's centre to the cavity's centre is \(\mathbf d\). What is the electric field at the centre of the empty cavity?
'@ @('\(\mathbf 0\)', '\(\dfrac{\rho\mathbf d}{3\varepsilon_0}\)', '\(-\dfrac{\rho\mathbf d}{3\varepsilon_0}\)', '\(\dfrac{\rho\mathbf d}{\varepsilon_0}\)') 'B'),

    (New-JamQ 19 @'
An initially uncharged capacitor is charged through a resistor by a constant-voltage battery. At the instant when the capacitor voltage reaches half the battery voltage, what fraction of the energy supplied by the battery <strong>up to that instant</strong> is stored in the capacitor?
'@ @('\(1/8\)', '\(1/2\)', '\(3/4\)', '\(1/4\)') 'D'),

    (New-JamQ 20 @'
A long coaxial cable carries current \(I\) along its solid inner conductor and return current \(-I\) along its outer conductor. The magnetic permeability in the gap \(a<r<b\) is \(\mu_0\). What is the magnetic energy per unit length stored in the gap?
'@ @('\(\dfrac{\mu_0I^2}{4\pi}\ln\!\dfrac ba\)', '\(\dfrac{\mu_0I^2}{2\pi}\ln\!\dfrac ba\)', '\(\dfrac{\mu_0I^2}{4\pi}\ln\!\dfrac ab\)', '\(\dfrac{\mu_0I^2}{8\pi}\left(\dfrac ba\right)^2\)') 'A'),

    (New-JamQ 21 @'
A series circuit has \(R=10\,\Omega\). At angular frequency \(\omega\), its inductive and capacitive reactances are \(20\,\Omega\) and \(5\,\Omega\), respectively. If the frequency is halved while the source rms voltage stays fixed, what is the ratio \(I_{\mathrm{new}}/I_{\mathrm{old}}\)?
'@ @('\(2/\sqrt{13}\)', '\(\sqrt5/2\)', '\(\sqrt{13}/2\)', '\(3/2\)') 'C'),

    (New-JamQ 22 @'
One mole of a monatomic ideal gas undergoes a quasistatic expansion along the path \(P=\alpha V\), where \(\alpha>0\) is constant. What is the molar heat capacity \(\delta Q/dT\) along this path?
'@ @('\(3R/2\)', '\(2R\)', '\(5R/2\)', '\(3R\)') 'B'),

    (New-JamQ 23 @'
Two identical bodies have constant heat capacity \(C\) each. Their initial temperatures are \(4T_0\) and \(T_0\). A reversible heat engine operates between them until they reach a common temperature. What is the maximum work obtainable?
'@ @('\(0\)', '\(CT_0/2\)', '\(3CT_0/2\)', '\(CT_0\)') 'D'),

    (New-JamQ 24 @'
A particle has a nondegenerate ground level of energy \(0\) and a threefold-degenerate excited level of energy \(\epsilon\). At what temperature are the probabilities of finding the particle in the ground level and in the excited level equal?
'@ @('\(\dfrac{\epsilon}{k_{\mathrm B}\ln 3}\)', '\(\dfrac{\epsilon\ln 3}{k_{\mathrm B}}\)', '\(\dfrac{\epsilon}{3k_{\mathrm B}}\)', '\(\dfrac{3\epsilon}{k_{\mathrm B}}\)') 'A'),

    (New-JamQ 25 @'
Two events occur at \(x_1=0\) and \(x_2=600\,\mathrm m\) in a laboratory frame. The second event occurs \(1.0\,\mu\mathrm s\) after the first. At what velocity must another inertial frame move along the \(x\)-axis for the events to be simultaneous? Use \(c=3.0\times10^8\,\mathrm{m\,s^{-1}}\).
'@ @('\(-0.50c\)', '\(+0.25c\)', '\(+0.50c\)', '\(+0.75c\)') 'C'),

    (New-JamQ 26 @'
A particle is in the ground state of an infinite well \(0<x<L\). The right wall is suddenly moved to \(2L\), leaving the wavefunction unchanged at that instant. What is the probability of measuring the <strong>second</strong> energy level of the enlarged well?
'@ @('\(1/4\)', '\(1/2\)', '\(8/(9\pi^2)\)', '\(1\)') 'B'),

    (New-JamQ 27 @'
A beam of photons of energy \(m_ec^2\) undergoes Compton scattering from electrons initially at rest. A scattered photon is detected at \(90^\circ\) to the incident beam. What fraction of its initial energy has the photon transferred to the electron?
'@ @('\(1/4\)', '\(1/3\)', '\(2/3\)', '\(1/2\)') 'D'),

    (New-JamQ 28 @'
At a certain temperature, a semiconductor has electron density \(n=2p\), where \(p\) is its hole density. Its electron mobility is three times its hole mobility. What fraction of the drift current is carried by holes in a weak uniform electric field?
'@ @('\(1/7\)', '\(1/6\)', '\(1/4\)', '\(1/3\)') 'A'),

    (New-JamQ 29 @'
An ideal inverting amplifier has input resistance \(R\). Its feedback network consists of a resistance \(R\) in parallel with a capacitor \(C\). At \(\omega=1/(RC)\), what is the magnitude of its voltage gain?
'@ @('\(1/2\)', '\(1\)', '\(1/\sqrt2\)', '\(\sqrt2\)') 'C'),

    (New-JamQ 30 @'
A real symmetric \(2\times2\) matrix \(M\) has eigenvalues \(1\) and \(3\). A unit vector \(\mathbf u\) makes an angle of \(30^\circ\) with the eigenvector of eigenvalue \(3\). What is \(\mathbf u^{\mathsf T}M\mathbf u\)?
'@ @('\(3/2\)', '\(5/2\)', '\(2\)', '\(3\)') 'B'),

    # ══ SECTION B — Multiple-Select Questions (Q31–Q40: +2 exact / 0) ═══════
    (New-JamQ 31 @'
A real function \(f(x)\) has period \(2\pi\) and satisfies

\[
f(-x)=-f(x),\qquad f(x+\pi)=-f(x).
\]

Which terms can have nonzero coefficients in its Fourier series?
'@ @('\(\sin x\)', '\(\cos 3x\)', '\(\sin 3x\)', '\(\sin 2x\)') @('A','C')),

    (New-JamQ 32 @'
A small satellite moves in an elliptical orbit about Earth under gravity alone. Which quantities are constant throughout one orbit? Treat Earth as a fixed point mass.
'@ @(
        'The satellite''s angular momentum about Earth''s centre',
        'Its linear speed',
        'Its areal velocity about Earth''s centre',
        'Its total mechanical energy'
    ) @('A','C','D')),

    (New-JamQ 33 @'
A string of length \(L\) is fixed at both ends and vibrates in the mode

\[
y(x,t)=A\sin\!\left(\frac{3\pi x}{L}\right)\cos(\omega t).
\]

Which statements are correct?
'@ @(
        'The string has three internal nodes.',
        'The points \(x=L/6\) and \(x=5L/6\) oscillate in phase.',
        'The point \(x=L/2\) is an antinode.',
        'The wavelength is \(2L/3\).'
    ) @('B','C','D')),

    (New-JamQ 34 @'
An ideal quarter-wave plate has perpendicular fast and slow axes. A fully polarized monochromatic plane wave is normally incident. Which statements are correct?
'@ @(
        'Linear polarization at \(45^\circ\) to the axes emerges circularly polarized.',
        'Circular polarization emerges linearly polarized.',
        'Linear polarization along the fast axis emerges along the slow axis.',
        'For every incident polarization, the plate reduces the transmitted intensity by half.'
    ) @('A','B')),

    (New-JamQ 35 @'
In a charge-free region of vacuum, an electrostatic potential is

\[
V(x,y,z)=a(x^2-y^2)+bz,
\]

where \(a\) and \(b\) are nonzero constants. Which statements are correct?
'@ @(
        'The electric field vanishes at the origin.',
        '\(\nabla\cdot\mathbf E=0\).',
        'The net electric flux through any closed surface lying entirely in the region is zero.',
        'A positive test charge moved from \((0,0,0)\) to \((s,s,0)\) has zero change in potential energy.'
    ) @('B','C','D')),

    (New-JamQ 36 @'
An initially uncharged capacitor \(C\) is connected in series with a resistor \(R\) and an ideal DC battery of emf \(V\). The switch is closed at \(t=0\). Which statements are correct?
'@ @(
        'Immediately after switching, the resistor voltage is \(V\).',
        'At \(t=RC\ln2\), the current is \(V/(2R)\).',
        'After complete charging, the battery has supplied energy \(CV^2/2\).',
        'Doubling \(R\) leaves the total Joule heat generated during complete charging unchanged.'
    ) @('A','B','D')),

    (New-JamQ 37 @'
A fixed amount of ideal gas expands freely into a vacuum inside an insulated rigid container. Its final equilibrium volume is twice its initial volume. Which statements are correct?
'@ @(
        'The final temperature equals the initial temperature.',
        'The gas performs positive external work.',
        'The entropy of the gas increases.',
        'The final pressure is half the initial pressure.'
    ) @('A','C','D')),

    (New-JamQ 38 @'
A one-dimensional quantum harmonic oscillator is in its first excited energy eigenstate. Which statements are correct?
'@ @(
        '\(\langle x\rangle=0\), with \(x=0\) at the potential minimum.',
        '\(\langle p^2\rangle=0\).',
        'The mean kinetic energy equals the mean potential energy.',
        'The position probability density vanishes at \(x=0\).'
    ) @('A','C','D')),

    (New-JamQ 39 @'
A monatomic face-centred cubic crystal has conventional lattice parameter \(a\). In the hard-sphere model, neighbouring atoms touch. Which statements are correct?
'@ @(
        'The nearest-neighbour distance is \(a/\sqrt2\).',
        'There are two atoms per conventional cubic cell.',
        'The atomic radius is \(a/(2\sqrt2)\).',
        'The coordination number is \(12\).'
    ) @('A','C','D')),

    (New-JamQ 40 @'
A quantity is calculated from \(Z=X^2/Y\), where \(X\) and \(Y\) have small, independent random uncertainties. Their relative standard uncertainties are \(3\%\) and \(4\%\), respectively. Which statements are correct under first-order uncertainty propagation?
'@ @(
        'The contribution from \(X\) to the relative standard uncertainty in \(Z\) is \(3\%\).',
        'The combined relative standard uncertainty in \(Z\) is \(10\%\).',
        'Doubling both relative input uncertainties multiplies the relative standard uncertainty in \(Z\) by four.',
        'The combined relative standard uncertainty in \(Z\) is \(\sqrt{52}\%\).'
    ) @('D')),

    # ══ SECTION C — Numerical Answer Questions (Q41–Q50: +1 / 0) ════════════
    (New-JamQ 41 @'
A real \(3\times3\) matrix \(A\) has eigenvalues \(-2,1,4\). What is \(\det(A^2+I_3)\)? Enter an integer.
'@ -Key '170' -IntegerOnly $true),

    (New-JamQ 42 @'
A wheel starts from rest with constant angular acceleration. It completes \(3\) revolutions during the first \(2\,\mathrm s\). How many revolutions does it complete during the <strong>next</strong> \(2\,\mathrm s\)?
'@ -Key '9'),

    (New-JamQ 43 @'
Two tuning forks of frequencies \(256\,\mathrm{Hz}\) and \(260\,\mathrm{Hz}\) vibrate together. At \(t=0\), their superposition gives a loudness maximum. After how many milliseconds does the first loudness minimum occur?
'@ -Key '125'),

    (New-JamQ 44 @'
Unpolarized light of intensity \(I_0\) passes through two ideal polarizers whose transmission axes differ by \(60^\circ\). What percentage of \(I_0\) emerges from the second polarizer?
'@ -Key '12.5'),

    (New-JamQ 45 @'
A cell of emf \(12\,\mathrm V\) and internal resistance \(1\,\Omega\) delivers power to a variable external resistance. What is the maximum power, in watts, that the external resistance can receive?
'@ -Key '36'),

    (New-JamQ 46 @'
One mole of a monatomic ideal gas is heated at constant pressure through \(20\,\mathrm K\). If the increase in internal energy is written as \(\Delta U=nR\alpha\), what is \(\alpha\) in kelvin?
'@ -Key '30'),

    (New-JamQ 47 @'
Two radioactive samples initially contain equal numbers of undecayed nuclei. Their half-lives are \(2\,\mathrm h\) and \(4\,\mathrm h\), respectively. After \(8\,\mathrm h\), what is the ratio of the number remaining in the longer-half-life sample to that in the shorter-half-life sample?
'@ -Key '4'),

    (New-JamQ 48 @'
A photon has energy \(3.10\,\mathrm{eV}\). What is its wavelength in nanometres? Use \(hc=1240\,\mathrm{eV\,nm}\).
'@ -Key '400'),

    (New-JamQ 49 @'
A silicon sample is in thermal equilibrium with \(n_i=10^{10}\,\mathrm{cm^{-3}}\) and electron density \(n=5.0\times10^{15}\,\mathrm{cm^{-3}}\). Write the hole density as \(p=\alpha\times10^4\,\mathrm{cm^{-3}}\). What is \(\alpha\)?
'@ -Key '2'),

    (New-JamQ 50 @'
An ideal inverting amplifier has an input resistor of \(5\,\mathrm{k\Omega}\) and a feedback resistor of \(40\,\mathrm{k\Omega}\). Its non-inverting input is grounded and it operates in the linear region. For an input of \(-0.25\,\mathrm V\), what is the output in volts?
'@ -Key '2'),

    # ══ SECTION C — Numerical Answer Questions (Q51–Q60: +2 / 0) ════════════
    (New-JamQ 51 @'
A point is chosen uniformly at random from the triangular region bounded by \(x=0\), \(y=0\), and \(x+y=2\). What is the probability that \(x+y<1\)? Give your answer to two decimal places.
'@ -Key '0.25' -DecimalPlaces 2),

    (New-JamQ 52 @'
A uniform slender rod of length \(1.20\,\mathrm m\) is hinged at one end and held horizontally. It is released from rest. When the rod first becomes vertical, what is the speed of its free end in \(\mathrm{m\,s^{-1}}\)? Use \(g=10\,\mathrm{m\,s^{-2}}\).
'@ -Key '6'),

    (New-JamQ 53 @'
Water flows steadily through a horizontal pipe that narrows from a cross-sectional area of \(6.0\,\mathrm{cm^2}\) to \(2.0\,\mathrm{cm^2}\). The pressure in the wider section exceeds that in the narrower section by \(4.0\,\mathrm{kPa}\). Assuming ideal incompressible flow with density \(1000\,\mathrm{kg\,m^{-3}}\), find the volume flow rate in \(\mathrm{cm^3\,s^{-1}}\).
'@ -Key '600'),

    (New-JamQ 54 @'
A Michelson interferometer uses light of vacuum wavelength \(600\,\mathrm{nm}\). An evacuated cell of length \(3.0\,\mathrm{cm}\) lies in one arm. Gas is admitted until its refractive index reaches \(1.00030\). How many complete fringes pass a fixed point during filling? The light traverses the cell twice in each round trip.
'@ -Key '30'),

    (New-JamQ 55 @'
A \(3.0\,\mu\mathrm F\) capacitor is charged to \(12\,\mathrm V\). A second capacitor of \(6.0\,\mu\mathrm F\) is charged to \(3.0\,\mathrm V\). The batteries are removed, and the capacitors are connected positive plate to positive plate and negative plate to negative plate. How much electrostatic energy, in \(\mu\mathrm J\), is lost before the final steady state?
'@ -Key '81'),

    (New-JamQ 56 @'
One mole of a monatomic ideal gas initially at \(300\,\mathrm K\) expands reversibly and adiabatically until its volume is eight times the initial volume. How much work, in joules, does the gas do? Use \(R=8.0\,\mathrm{J\,mol^{-1}K^{-1}}\).
'@ -Key '2700'),

    (New-JamQ 57 @'
A particle has a proper mean lifetime of \(2.0\,\mu\mathrm s\). A beam of these particles travels at \(0.80c\). At what distance, in metres, from the production point does the surviving fraction fall to \(e^{-1}\)? Use \(c=3.0\times10^8\,\mathrm{m\,s^{-1}}\).
'@ -Key '800'),

    (New-JamQ 58 @'
A particle is in the ground state of a one-dimensional infinite well extending from \(x=0\) to \(x=L\). What is the probability of finding it in the interval \(L/4<x<3L/4\)? Give your answer to three decimal places.
'@ -Key '0.818' -DecimalPlaces 3),

    (New-JamQ 59 @'
A cubic crystal gives a first-order Bragg reflection from its \((110)\) planes at a <strong>glancing angle</strong> of \(30^\circ\). The X-ray wavelength is \(0.200\,\mathrm{nm}\). Find the cubic lattice parameter in nanometres, rounded to three decimal places.
'@ -Key '0.283' -DecimalPlaces 3),

    (New-JamQ 60 @'
A source \(V_s\) feeds a node through a \(200\,\Omega\) resistor. An ideal \(6.0\,\mathrm V\) Zener diode and a \(600\,\Omega\) load are connected in parallel between the node and ground, with the diode reverse-biased. What is the minimum \(V_s\), in volts, that maintains a Zener current of at least \(5.0\,\mathrm{mA}\)?
'@ -Key '9.0')
)

$exportObj = [ordered]@{
    examTitle = 'IIT JAM Physics 2027 – Model Paper 1'
    paperKey = 'iit-jam-2027-paper1'
    category = 'IIT JAM Physics Examination'
    year = '2027'
    paperName = 'IIT JAM Physics 2027 – Model Paper 1'
    durationMinutes = 180
    totalQuestions = 60
    maxMarks = 100
    language = 'English'
    sections = @(
        [ordered]@{
            name = 'Section A'
            label = 'Section A (MCQ · Q1–Q30)'
            part = 'Section A'
            start = 0
            count = 30
            maxMarks = 50
            rule = 'Single-correct MCQs: Q1–Q10 carry +1 (−1/3); Q11–Q30 carry +2 (−2/3); unanswered = 0.'
        },
        [ordered]@{
            name = 'Section B'
            label = 'Section B (MSQ · Q31–Q40)'
            part = 'Section B'
            start = 30
            count = 10
            maxMarks = 20
            rule = 'Multiple-select questions: +2 marks only for the exact complete set of correct options; 0 otherwise.'
        },
        [ordered]@{
            name = 'Section C'
            label = 'Section C (NAT · Q41–Q60)'
            part = 'Section C'
            start = 40
            count = 20
            maxMarks = 30
            rule = 'Numerical answer questions: Q41–Q50 carry +1 mark; Q51–Q60 carry +2 marks; no negative marking.'
        }
    )
    questions = $questions
}

$workspace = 'c:\Users\munda\Desktop\physics academy antigravity'
$jsonPath = Join-Path $workspace 'data\iit-jam-2027-paper1.json'
$jsPath = Join-Path $workspace 'js\iit-jam-2027-paper1.js'

$json = $exportObj | ConvertTo-Json -Depth 10
[System.IO.File]::WriteAllText($jsonPath, $json, [System.Text.UTF8Encoding]::new($false))
Write-Output "Wrote JSON: $jsonPath ($((Get-Item $jsonPath).Length) bytes)"

$jsContent = "// IIT JAM Physics 2027 – Model Paper 1 Dataset (60 Questions)`nwindow.iitJam2027Paper1 = " + $json + ";`n"
[System.IO.File]::WriteAllText($jsPath, $jsContent, [System.Text.UTF8Encoding]::new($false))
Write-Output "Wrote JS:   $jsPath ($((Get-Item $jsPath).Length) bytes)"
