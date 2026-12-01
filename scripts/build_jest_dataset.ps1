# Build JEST Physics 2027 — Original Practice Paper dataset (40 MCQs)
# Outputs: data/jest-physics-2027-paper1.json and js/jest-physics-2027-paper1.js

$ErrorActionPreference = 'Stop'

$questions = @()

function New-JestQ {
    param(
        [int]$Num,
        [string]$Question,
        [string[]]$Options,
        [string]$CorrectKey
    )
    $keyUpper = $CorrectKey.Trim().ToUpper()
    $ansIdx = switch ($keyUpper) {
        'A' { 0 }
        'B' { 1 }
        'C' { 2 }
        'D' { 3 }
        default { throw "Invalid key '$CorrectKey' for Q$Num" }
    }
    if ($Options.Count -ne 4) { throw "Q$Num must have exactly 4 options" }

    if ($Num -le 10) {
        $part = 'Part A'
        $subj = 'Part A (Q1–Q10)'
        $marks = 1
        $negMarks = 0.25
        $marksDisplay = '+1.00 / -0.25'
    } elseif ($Num -le 30) {
        $part = 'Part B'
        $subj = 'Part B (Q11–Q30)'
        $marks = 3
        $negMarks = 0.75
        $marksDisplay = '+3.00 / -0.75'
    } else {
        $part = 'Part C'
        $subj = 'Part C (Q31–Q40)'
        $marks = 5
        $negMarks = 1.25
        $marksDisplay = '+5.00 / -1.25'
    }

    $cleanQ = ($Question -replace "`r`n", "`n").Trim()
    $cleanOpts = @($Options | ForEach-Object { ($_ -replace "`r`n", "`n").Trim() })

    return [ordered]@{
        id = $Num
        number = $Num
        part = $part
        subj = $subj
        type = 'MCQ'
        marks = $marks
        negMarks = $negMarks
        marksDisplay = $marksDisplay
        question = $cleanQ
        options = $cleanOpts
        correctAnswer = $keyUpper
        correctIndex = $ansIdx
    }
}

$questions = @(
    # ── PART A — Q1 to Q10 (+1 / -0.25, 10 raw marks) ────────────────────────
    (New-JestQ 1 @'
A particle moves in a plane under the potential \(V(x,y)=k(x-2y)^2\), where \(k>0\). Which quantity is conserved for every trajectory?
'@ @(
        '\(p_x-2p_y\)',
        '\(2p_x+p_y\)',
        '\(xp_y-yp_x\)',
        '\(p_x^2+p_y^2\)'
    ) 'B'),

    (New-JestQ 2 @'
A spin-\(\tfrac12\) particle is prepared in the state \(\lvert +z\rangle\). Its spin is measured along an axis making an angle of \(120^\circ\) with the positive \(z\)-axis. What is the probability of obtaining \(+\hbar/2\)?
'@ @(
        '\(\tfrac12\)',
        '\(\tfrac34\)',
        '\(\tfrac14\)',
        '\(\tfrac18\)'
    ) 'C'),

    (New-JestQ 3 @'
An ideal parallel-plate capacitor initially has capacitance \(C_0\) and contains air. A dielectric of relative permittivity \(3\) fills half the plate area and extends across the full plate separation. What is the new capacitance? Neglect edge effects.
'@ @(
        '\(2C_0\)',
        '\(\tfrac32 C_0\)',
        '\(3C_0\)',
        '\(\tfrac43 C_0\)'
    ) 'A'),

    (New-JestQ 4 @'
Two independent measurements \(X\) and \(Y\) each have standard deviation \(\sigma\). What is the standard deviation of \(2X-Y\)?
'@ @(
        '\(\sigma\)',
        '\(3\sigma\)',
        '\(5\sigma\)',
        '\(\sqrt5\,\sigma\)'
    ) 'D'),

    (New-JestQ 5 @'
A system has one state of energy \(0\) and two states of energy \(\varepsilon>0\). At what temperature is the probability of finding the system at energy \(\varepsilon\) equal to \(\tfrac12\)?
'@ @(
        '\(\dfrac{\varepsilon\ln 2}{k_{\mathrm B}}\)',
        '\(\dfrac{\varepsilon}{k_{\mathrm B}\ln 2}\)',
        '\(\dfrac{2\varepsilon}{k_{\mathrm B}\ln 2}\)',
        '\(\dfrac{\varepsilon}{2k_{\mathrm B}}\)'
    ) 'B'),

    (New-JestQ 6 @'
A plane wave has electric field

\[
\mathbf E=E_0(\hat{\mathbf x}+\hat{\mathbf y})\cos(kz-\omega t)
\]

in vacuum. Along which direction does the magnetic field point at an instant and position where the cosine equals \(+1\)?
'@ @(
        '\(\hat{\mathbf x}+\hat{\mathbf y}\)',
        '\(\hat{\mathbf x}-\hat{\mathbf y}\)',
        '\(-\hat{\mathbf x}+\hat{\mathbf y}\)',
        '\(-\hat{\mathbf x}-\hat{\mathbf y}\)'
    ) 'C'),

    (New-JestQ 7 @'
A real \(3\times3\) matrix represents a rotation through \(120^\circ\) about a fixed axis in three-dimensional space. What is its trace?
'@ @(
        '\(0\)',
        '\(1\)',
        '\(-1\)',
        '\(2\)'
    ) 'A'),

    (New-JestQ 8 @'
A beam of particles has de Broglie wavelength \(\lambda\). A second beam consists of particles of twice the mass but the same nonrelativistic kinetic energy. What is its de Broglie wavelength?
'@ @(
        '\(2\lambda\)',
        '\(\lambda/2\)',
        '\(\sqrt2\,\lambda\)',
        '\(\lambda/\sqrt2\)'
    ) 'D'),

    (New-JestQ 9 @'
Three identical ideal capacitors, each of capacitance \(C\), form the three sides of a triangle. What capacitance is measured between two vertices when the third vertex is left electrically isolated?
'@ @(
        '\(\tfrac23 C\)',
        '\(\tfrac32 C\)',
        '\(2C\)',
        '\(3C\)'
    ) 'B'),

    (New-JestQ 10 @'
A particle in a one-dimensional infinite square well \(0<x<L\) is in the state with quantum number \(n=3\). What is the probability of finding it in \(0<x<L/3\)?
'@ @(
        '\(\tfrac19\)',
        '\(\tfrac16\)',
        '\(\tfrac13\)',
        '\(\tfrac12\)'
    ) 'C'),

    # ── PART B — Q11 to Q30 (+3 / -0.75, 60 raw marks) ──────────────────────
    (New-JestQ 11 @'
A particle moves in the central potential \(V(r)=ar^4\), where \(a>0\). It follows a circular orbit with angular frequency \(\Omega\). A small radial displacement is applied without changing the angular momentum. What is the frequency of the resulting small radial oscillations?
'@ @(
        '\(2\Omega\)',
        '\(\sqrt6\,\Omega\)',
        '\(\sqrt3\,\Omega\)',
        '\(3\Omega\)'
    ) 'B'),

    (New-JestQ 12 @'
A thin uniform rod of mass \(M\) and length \(L\) hangs from a frictionless pivot at one end. A point mass \(M\) is attached to the free end. What is the angular frequency of small oscillations about the downward vertical?
'@ @(
        '\(\sqrt{\dfrac{3g}{2L}}\)',
        '\(\sqrt{\dfrac{3g}{4L}}\)',
        '\(\sqrt{\dfrac{8g}{9L}}\)',
        '\(\sqrt{\dfrac{9g}{8L}}\)'
    ) 'D'),

    (New-JestQ 13 @'
A particle of mass \(m\) and energy \(E\) approaches a potential step of height \(V_0\) from the left, where \(E>V_0>0\). The transmitted de Broglie wavelength is twice the incident wavelength. What fraction of the incident probability current is reflected?
'@ @(
        '\(\tfrac19\)',
        '\(\tfrac13\)',
        '\(\tfrac14\)',
        '\(\tfrac18\)'
    ) 'A'),

    (New-JestQ 14 @'
A harmonic oscillator is prepared in the state

\[
\lvert\psi(0)\rangle=\frac{\lvert0\rangle+i\lvert1\rangle}{\sqrt2}.
\]

With the usual real oscillator eigenfunctions, what is \(\langle x\rangle\) at \(t=\pi/(2\omega)\)?
'@ @(
        '\(0\)',
        '\(-\sqrt{\dfrac{\hbar}{2m\omega}}\)',
        '\(+\sqrt{\dfrac{\hbar}{2m\omega}}\)',
        '\(+\sqrt{\dfrac{2\hbar}{m\omega}}\)'
    ) 'C'),

    (New-JestQ 15 @'
A capacitor of capacitance \(C\) holds charge \(Q\) and is disconnected from its battery. It is connected through a resistor to an initially uncharged capacitor of capacitance \(2C\). What fraction of the initial electrostatic energy is dissipated in the resistor?
'@ @(
        '\(\tfrac13\)',
        '\(\tfrac23\)',
        '\(\tfrac12\)',
        '\(\tfrac34\)'
    ) 'B'),

    (New-JestQ 16 @'
A thin spherical shell of radius \(R\) carries surface charge density \(\sigma(\theta)=\sigma_0\cos\theta\), where \(\theta\) is measured from the positive \(z\)-axis. What is the electric field at the centre?
'@ @(
        '\(+\dfrac{\sigma_0}{3\varepsilon_0}\hat{\mathbf z}\)',
        '\(-\dfrac{\sigma_0}{2\varepsilon_0}\hat{\mathbf z}\)',
        '\(0\)',
        '\(-\dfrac{\sigma_0}{3\varepsilon_0}\hat{\mathbf z}\)'
    ) 'D'),

    (New-JestQ 17 @'
An ideal gas has heat-capacity ratio \(\gamma=\tfrac53\). Starting at \((P_0,V_0)\), it expands reversibly and adiabatically to volume \(8V_0\). It is then heated at constant volume until its pressure returns to \(P_0\). What is the ratio of the final temperature to the temperature immediately after the adiabatic expansion?
'@ @(
        '\(32\)',
        '\(8\)',
        '\(16\)',
        '\(4\)'
    ) 'A'),

    (New-JestQ 18 @'
A classical particle moves in one dimension with Hamiltonian

\[
H=\frac{p^2}{2m}+ax^4,\qquad a>0.
\]

What is its mean total energy in canonical equilibrium at temperature \(T\)?
'@ @(
        '\(\tfrac12 k_{\mathrm B}T\)',
        '\(k_{\mathrm B}T\)',
        '\(\tfrac34 k_{\mathrm B}T\)',
        '\(\tfrac54 k_{\mathrm B}T\)'
    ) 'C'),

    (New-JestQ 19 @'
The contour \(|z|=2\) is traversed once anticlockwise. What is the value of

\[
\frac{1}{2\pi i}\oint_{|z|=2}\frac{e^z}{z(z-1)}\,dz?
\]
'@ @(
        '\(e+1\)',
        '\(e-1\)',
        '\(1-e\)',
        '\(e\)'
    ) 'B'),

    (New-JestQ 20 @'
A periodic signal is given by

\[
v(t)=V_0\big[\cos(\omega t)+2\sin(2\omega t)\big].
\]

What is its root-mean-square voltage over one full period, assuming \(V_0>0\)?
'@ @(
        '\(\dfrac{3V_0}{\sqrt2}\)',
        '\(\sqrt5\,V_0\)',
        '\(\dfrac{\sqrt5}{2}V_0\)',
        '\(\sqrt{\dfrac52}\,V_0\)'
    ) 'D'),

    (New-JestQ 21 @'
A particle moves along the positive \(x\)-axis at speed \(3c/5\) in the laboratory. In its rest frame, it emits a photon along the positive \(y\)-axis. What angle does the photon make with the positive \(x\)-axis in the laboratory?
'@ @(
        '\(\tan^{-1}(4/3)\)',
        '\(\tan^{-1}(3/4)\)',
        '\(90^\circ\)',
        '\(\tan^{-1}(5/3)\)'
    ) 'A'),

    (New-JestQ 22 @'
An ideal op-amp has its non-inverting input grounded. A resistor \(R\) connects the input voltage to the inverting terminal. A resistor \(R\) and a capacitor \(C\) are connected in parallel between the output and the inverting terminal. What is the magnitude of the voltage gain at angular frequency \(\omega=1/(RC)\)?
'@ @(
        '\(1\)',
        '\(\sqrt2\)',
        '\(\tfrac1{\sqrt2}\)',
        '\(\tfrac12\)'
    ) 'C'),

    (New-JestQ 23 @'
In a one-dimensional crystal, an electron band has dispersion

\[
E(k)=E_0-2t\cos(ka),\qquad t>0.
\]

What is the ratio of the effective mass at \(k=\pi/(3a)\) to the effective mass at \(k=0\)?
'@ @(
        '\(\tfrac12\)',
        '\(2\)',
        '\(-2\)',
        '\(\sqrt3\)'
    ) 'B'),

    (New-JestQ 24 @'
Two distinguishable spin-\(\tfrac12\) particles interact through

\[
H=\frac{J}{\hbar^2}\,\mathbf S_1\cdot\mathbf S_2,\qquad J>0.
\]

At temperature \(T\), what is the probability that the pair is in the singlet state? Take \(\beta=1/(k_{\mathrm B}T)\).
'@ @(
        '\(\dfrac{1}{1+e^{-\beta J}}\)',
        '\(\dfrac{3}{3+e^{-\beta J}}\)',
        '\(\dfrac{1}{1+3e^{\beta J}}\)',
        '\(\dfrac{1}{1+3e^{-\beta J}}\)'
    ) 'D'),

    (New-JestQ 25 @'
A radioactive parent \(P\) decays into a radioactive daughter \(D\). Their decay constants are \(\lambda\) and \(2\lambda\), respectively. Initially, the sample contains only \(P\). At what time is the number of daughter nuclei greatest?
'@ @(
        '\(\dfrac{\ln2}{\lambda}\)',
        '\(\dfrac{1}{2\lambda}\)',
        '\(\dfrac{2\ln2}{\lambda}\)',
        '\(\dfrac{\ln3}{2\lambda}\)'
    ) 'A'),

    (New-JestQ 26 @'
A diffraction grating is illuminated at normal incidence. The third-order principal maximum for wavelength \(\lambda\) occurs at \(30^\circ\). What is the highest positive diffraction order for wavelength \(1.1\lambda\)?
'@ @(
        '\(3\)',
        '\(4\)',
        '\(5\)',
        '\(6\)'
    ) 'C'),

    (New-JestQ 27 @'
A particle moves in one dimension with Lagrangian

\[
L=\frac12m\dot x^2+bx\dot x-\frac12kx^2,
\]

where \(b\) and \(k\) are constants. Using the canonical momentum \(p\), which expression gives the Hamiltonian?
'@ @(
        '\(\dfrac{(p+bx)^2}{2m}+\dfrac12kx^2\)',
        '\(\dfrac{(p-bx)^2}{2m}+\dfrac12kx^2\)',
        '\(\dfrac{p^2}{2m}+\dfrac12kx^2\)',
        '\(\dfrac{(p-bx)^2}{2m}-\dfrac12kx^2\)'
    ) 'B'),

    (New-JestQ 28 @'
A gas of noninteracting spinless fermions at \(T=0\) is confined to a two-dimensional region of fixed area. The single-particle energy is \(E=\hbar^2k^2/(2m)\). In the thermodynamic limit, how does the total ground-state energy change when the particle number is doubled?
'@ @(
        'It increases by a factor of \(2\).',
        'It increases by a factor of \(2^{3/2}\).',
        'It increases by a factor of \(8\).',
        'It increases by a factor of \(4\).'
    ) 'D'),

    (New-JestQ 29 @'
A beam of unpolarized light with intensity \(I_0\) passes through three ideal linear polarizers. The first and third transmission axes are perpendicular. The middle axis makes an angle \(\theta\) with the first. What is the maximum possible transmitted intensity as \(\theta\) varies?
'@ @(
        '\(I_0/8\)',
        '\(I_0/4\)',
        '\(I_0/16\)',
        '\(I_0/2\)'
    ) 'A'),

    (New-JestQ 30 @'
A detector records events according to a Poisson process with a constant rate. The probability of recording zero events in a time interval \(\tau\) is \(\tfrac12\). What is the probability of recording exactly one event in a time interval \(2\tau\)?
'@ @(
        '\(\ln2\)',
        '\(\dfrac{\ln2}{4}\)',
        '\(\dfrac{\ln2}{2}\)',
        '\(\dfrac14\)'
    ) 'C'),

    # ── PART C — Q31 to Q40 (+5 / -1.25, 50 raw marks) ──────────────────────
    (New-JestQ 31 @'
Two identical masses \(m\) slide on a frictionless line between fixed walls. Each mass is connected to its nearest wall by a spring of constant \(k\). A third spring, also of constant \(k\), connects the masses. Initially, the left mass is displaced by \(A\), the right mass is at equilibrium, and both are released from rest. Taking rightward displacements as positive and defining \(\omega_0=\sqrt{k/m}\), what is the displacement of the right mass at \(t=\pi/\omega_0\)?
'@ @(
        '\(\dfrac A2[1-\cos(\sqrt3\,\pi)]\)',
        '\(-\dfrac A2[1+\cos(\sqrt3\,\pi)]\)',
        '\(-A\cos(\sqrt3\,\pi)\)',
        '\(\dfrac A2[\cos(\sqrt3\,\pi)-1]\)'
    ) 'B'),

    (New-JestQ 32 @'
A particle is in the ground state of a one-dimensional harmonic oscillator of angular frequency \(\omega\). The frequency is suddenly changed to \(4\omega\), with the mass and equilibrium position fixed. What is the probability that an immediate measurement gives the ground-state energy of the new oscillator?
'@ @(
        '\(\tfrac{16}{25}\)',
        '\(\tfrac25\)',
        '\(\tfrac{2}{\sqrt5}\)',
        '\(\tfrac45\)'
    ) 'D'),

    (New-JestQ 33 @'
A point charge \(q\) is placed a distance \(2a\) from the centre of an isolated, electrically neutral conducting sphere of radius \(a\). Take the radial direction from the centre towards the charge as positive. What is the radial component of the electrostatic force on \(q\)? Let \(k_{\mathrm e}=1/(4\pi\varepsilon_0)\).
'@ @(
        '\(-\dfrac{7k_{\mathrm e}q^2}{72a^2}\)',
        '\(-\dfrac{2k_{\mathrm e}q^2}{9a^2}\)',
        '\(+\dfrac{k_{\mathrm e}q^2}{8a^2}\)',
        '\(-\dfrac{5k_{\mathrm e}q^2}{72a^2}\)'
    ) 'A'),

    (New-JestQ 34 @'
Three distinguishable, noninteracting particles can each occupy a nondegenerate level of energy \(0\), \(\varepsilon\), or \(2\varepsilon\). The total energy is exactly \(3\varepsilon\), and all compatible microstates are equally likely. What is the probability that a specified particle has energy \(\varepsilon\)?
'@ @(
        '\(\tfrac13\)',
        '\(\tfrac27\)',
        '\(\tfrac37\)',
        '\(\tfrac12\)'
    ) 'C'),

    (New-JestQ 35 @'
A quantum system has three orthonormal basis states. In this basis its Hamiltonian is

\[
H=
\begin{pmatrix}
0&0&v\\
0&0&v\\
v&v&\Delta
\end{pmatrix},
\qquad \Delta>0,\qquad 0<|v|\ll\Delta,
\]

where \(v\) is real. Which pair gives the two lowest energies through order \(v^2/\Delta\)?
'@ @(
        '\(-v^2/\Delta,\;-v^2/\Delta\)',
        '\(-2v^2/\Delta,\;0\)',
        '\(0,\;2v^2/\Delta\)',
        '\(-\sqrt2\,|v|,\;0\)'
    ) 'B'),

    (New-JestQ 36 @'
A bead of mass \(m\) slides without friction on a circular hoop of radius \(R\). The hoop rotates at constant angular speed \(\Omega\) about its vertical diameter. Let \(\theta\) be measured from the lowest point. For \(\Omega^2>g/R\), the bead has an equilibrium position satisfying

\[
\cos\theta_0=\frac{g}{R\Omega^2}.
\]

What is the angular frequency of small oscillations in \(\theta\) about this position?
'@ @(
        '\(\Omega\cos\theta_0\)',
        '\(\sqrt{g/R}\,\sin\theta_0\)',
        '\(\Omega\sqrt{1+\cos^2\theta_0}\)',
        '\(\Omega|\sin\theta_0|\)'
    ) 'D'),

    (New-JestQ 37 @'
Two identical spin-\(\tfrac12\) fermions move independently in a one-dimensional infinite square well. The one-particle energies are \(E_n=n^2\varepsilon\), where \(n=1,2,\ldots\). A measurement finds the total energy to be \(50\varepsilon\). Counting distinct antisymmetric states, including spin, what is the degeneracy of this energy?
'@ @(
        '\(5\)',
        '\(4\)',
        '\(6\)',
        '\(8\)'
    ) 'A'),

    (New-JestQ 38 @'
An ideal lossless transmission line has characteristic impedance \(Z_0\) and length \(\ell\). Its far end is terminated by a resistor \(R\). Two measurements are made at different frequencies. At the first frequency, \(\ell=\lambda_1/4\). At the second, \(\ell=\lambda_2/2\). The input resistance at the first frequency is four times that at the second. What is \(R\)?
'@ @(
        '\(2Z_0\)',
        '\(Z_0/4\)',
        '\(Z_0/2\)',
        '\(4Z_0\)'
    ) 'C'),

    (New-JestQ 39 @'
An ideal photon gas initially occupies a cavity of volume \(V\) at temperature \(T\). It expands freely into an evacuated region, doubling its available volume. The combined cavity is thermally isolated, its outer walls are rigid, and the radiation eventually returns to blackbody equilibrium. Given \(U=aVT^4\) and \(S=\tfrac43aVT^3\), what is the ratio of the final entropy to the initial entropy?
'@ @(
        '\(2^{3/4}\)',
        '\(2^{1/4}\)',
        '\(2^{1/3}\)',
        '\(1\)'
    ) 'B'),

    (New-JestQ 40 @'
A particle of rest mass \(M\), initially at rest, decays into two photons and a third particle of rest mass \(M/2\). In the parent rest frame, the photons have equal energies \(E\), and their momenta make an angle of \(120^\circ\). What is the energy of each photon?
'@ @(
        '\(\dfrac{Mc^2}{4}\)',
        '\(\dfrac{4+\sqrt7}{6}Mc^2\)',
        '\(\dfrac{2-\sqrt3}{2}Mc^2\)',
        '\(\dfrac{4-\sqrt7}{6}Mc^2\)'
    ) 'D')
)

$exportObj = [ordered]@{
    examTitle = 'JEST Physics 2027 — Original Practice Paper'
    paperKey = 'jest-physics-2027-paper1'
    category = 'JEST Physics Examination'
    year = '2027'
    paperName = 'JEST Physics 2027 — Original Practice Paper'
    durationMinutes = 180
    totalQuestions = 40
    maxRawMarks = 120
    maxMarks = 100
    scaleNumerator = 100
    scaleDenominator = 120
    language = 'English'
    sections = @(
        [ordered]@{
            name = 'Part A'
            label = 'Part A (Q1–Q10)'
            part = 'Part A'
            start = 0
            count = 10
            marks = 1
            negMarks = 0.25
            maxMarks = 10
            rule = '+1 for a correct answer, −0.25 for an incorrect answer, 0 if unanswered.'
        },
        [ordered]@{
            name = 'Part B'
            label = 'Part B (Q11–Q30)'
            part = 'Part B'
            start = 10
            count = 20
            marks = 3
            negMarks = 0.75
            maxMarks = 60
            rule = '+3 for a correct answer, −0.75 for an incorrect answer, 0 if unanswered.'
        },
        [ordered]@{
            name = 'Part C'
            label = 'Part C (Q31–Q40)'
            part = 'Part C'
            start = 30
            count = 10
            marks = 5
            negMarks = 1.25
            maxMarks = 50
            rule = '+5 for a correct answer, −1.25 for an incorrect answer, 0 if unanswered.'
        }
    )
    questions = $questions
}

$workspace = 'c:\Users\munda\Desktop\physics academy antigravity'
$jsonPath = Join-Path $workspace 'data\jest-physics-2027-paper1.json'
$jsPath = Join-Path $workspace 'js\jest-physics-2027-paper1.js'

$json = $exportObj | ConvertTo-Json -Depth 10
[System.IO.File]::WriteAllText($jsonPath, $json, [System.Text.UTF8Encoding]::new($false))
Write-Output "Wrote JSON: $jsonPath ($((Get-Item $jsonPath).Length) bytes)"

$jsContent = "// JEST Physics 2027 — Original Practice Paper Dataset (40 Questions)`nwindow.jestPhysics2027Paper1 = " + $json + ";`n"
[System.IO.File]::WriteAllText($jsPath, $jsContent, [System.Text.UTF8Encoding]::new($false))
Write-Output "Wrote JS:   $jsPath ($((Get-Item $jsPath).Length) bytes)"
