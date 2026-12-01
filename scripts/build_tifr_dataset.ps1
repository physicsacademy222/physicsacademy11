# Build TIFR Physics 2027 – Expected Model Question Paper 1 dataset
# Outputs: data/tifr-physics-2027-paper1.json and js/tifr-physics-2027-paper1.js

$ErrorActionPreference = 'Stop'

$answerKeyMap = @{
    1='B';  2='D';  3='A';  4='C';  5='B';
    6='D';  7='A';  8='C';  9='D';  10='B';
    11='A'; 12='C'; 13='B'; 14='D'; 15='A';
    16='C'; 17='B'; 18='D'; 19='A'; 20='C';
    21='B'; 22='D'; 23='A'; 24='C'; 25='B';
    26='D'; 27='A'; 28='C'; 29='B'; 30='D';
    31='A'; 32='C'; 33='B'; 34='D'; 35='A';
    36='C'; 37='B'; 38='D'; 39='A'; 40='C'
}

function New-TifrQ {
    param(
        [int]$Num,
        [string]$Question,
        [string[]]$Options,
        [string]$InlineAns
    )
    $expectedKey = $answerKeyMap[$Num]
    if ($InlineAns.ToUpper() -ne $expectedKey) {
        throw "Answer key mismatch on Q${Num}: inline=$InlineAns expected=$expectedKey"
    }
    $ansIdx = switch ($expectedKey) {
        'A' { 0 }
        'B' { 1 }
        'C' { 2 }
        'D' { 3 }
        default { throw "Invalid key $expectedKey" }
    }
    $isPartA = ($Num -le 25)
    $part = if ($isPartA) { 'Part A' } else { 'Part B' }
    $subj = if ($isPartA) { 'Part A – Physics' } else { 'Part B – Advanced Physics' }
    $marks = if ($isPartA) { 3 } else { 5 }
    $negMarks = 1
    $marksDisplay = if ($isPartA) { '+3.00 / -1.00' } else { '+5.00 / -1.00' }

    # Ensure clean formatting: normalize CRLF to LF for JSON consistency
    $cleanQ = ($Question -replace "`r`n", "`n").Trim()
    $cleanOpts = @($Options | ForEach-Object { ($_ -replace "`r`n", "`n").Trim() })
    if ($cleanOpts.Count -ne 4) {
        throw "Q$Num does not have 4 options!"
    }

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
        correctAnswer = $expectedKey
        correctIndex = $ansIdx
    }
}

$questions = @(
    # ── PART A – PHYSICS (Q1–Q25, +3 / -1, Max 75) ─────────────────────────
    (New-TifrQ 1 @'
A particle of mass \(m\) moves in a one-dimensional potential given by

\[ V(x)=V_0\left[1-\cos\left(\frac{x}{a}\right)\right], \]

where \(V_0>0\). The angular frequency of small oscillations about \(x=0\) is
'@ @(
        '\(\displaystyle \sqrt{\frac{2V_0}{ma^2}}\)',
        '\(\displaystyle \sqrt{\frac{V_0}{ma^2}}\)',
        '\(\displaystyle \sqrt{\frac{V_0}{2ma^2}}\)',
        '\(\displaystyle \sqrt{\frac{3V_0}{ma^2}}\)'
    ) 'b'),

    (New-TifrQ 2 @'
A quantum particle is confined in a one-dimensional infinite potential well extending from \(x=0\) to \(x=L\). If the particle is in its second excited state, the expectation value of its position is
'@ @(
        '\(\displaystyle \frac{L}{3}\)',
        '\(\displaystyle \frac{3L}{4}\)',
        '\(\displaystyle \frac{L}{6}\)',
        '\(\displaystyle \frac{L}{2}\)'
    ) 'd'),

    (New-TifrQ 3 @'
An isolated conducting spherical shell of outer radius \(R\) carries a total charge \(Q\). A point charge \(q\) is placed at its centre. The electrostatic potential of the shell relative to infinity is
'@ @(
        '\(\displaystyle \frac{Q+q}{4\pi\varepsilon_0R}\)',
        '\(\displaystyle \frac{Q-q}{4\pi\varepsilon_0R}\)',
        '\(\displaystyle \frac{Q}{4\pi\varepsilon_0R}\)',
        '\(\displaystyle \frac{q}{4\pi\varepsilon_0R}\)'
    ) 'a'),

    (New-TifrQ 4 @'
A system consists of three distinguishable, non-interacting particles. Each particle can occupy either a state of energy zero or a state of energy \(\varepsilon\), where

\[ \beta=\frac{1}{k_BT}. \]

The canonical partition function of the system is
'@ @(
        '\(\displaystyle 1+3e^{-\beta\varepsilon}\)',
        '\(\displaystyle 3(1+e^{-\beta\varepsilon})\)',
        '\(\displaystyle (1+e^{-\beta\varepsilon})^3\)',
        '\(\displaystyle 1+e^{-3\beta\varepsilon}\)'
    ) 'c'),

    (New-TifrQ 5 @'
The eigenvalues of the Hermitian matrix

\[ M=\begin{pmatrix} 3&2i\\ -2i&3 \end{pmatrix} \]

are
'@ @(
        '\(3,\;3\)',
        '\(5,\;1\)',
        '\(3+2i,\;3-2i\)',
        '\(7,\;-1\)'
    ) 'b'),

    (New-TifrQ 6 @'
A spin-\(\frac12\) particle is prepared in the eigenstate of \(S_x\) corresponding to the eigenvalue \(+\hbar/2\). If \(S_z\) is measured, the probability of obtaining the eigenvalue \(-\hbar/2\) is
'@ @(
        '\(0\)',
        '\(\displaystyle \frac14\)',
        '\(1\)',
        '\(\displaystyle \frac12\)'
    ) 'd'),

    (New-TifrQ 7 @'
An electromagnetic plane wave propagates through a lossless, non-magnetic dielectric medium having relative permittivity \(\varepsilon_r=9\). If its electric field amplitude is \(E_0\), the magnetic field amplitude is
'@ @(
        '\(\displaystyle \frac{3E_0}{c}\)',
        '\(\displaystyle \frac{E_0}{3c}\)',
        '\(\displaystyle \frac{9E_0}{c}\)',
        '\(\displaystyle \frac{E_0}{c}\)'
    ) 'a'),

    (New-TifrQ 8 @'
A radioactive sample contains two independent isotopes with decay constants \(\lambda\) and \(2\lambda\). Initially, both isotopes contain the same number of nuclei. The ratio of their activities after a time

\[ t=\frac{\ln 2}{\lambda} \]

is
'@ @(
        '\(1:2\)',
        '\(2:1\)',
        '\(1:1\)',
        '\(4:1\)'
    ) 'c'),

    (New-TifrQ 9 @'
An ideal operational amplifier is connected in the inverting configuration. The input resistance is \(5\,\mathrm{k}\Omega\), and the feedback resistance is \(40\,\mathrm{k}\Omega\). If the input voltage is \(0.25\,\mathrm V\), the output voltage is
'@ @(
        '\(+2\,\mathrm V\)',
        '\(-0.5\,\mathrm V\)',
        '\(+0.5\,\mathrm V\)',
        '\(-2\,\mathrm V\)'
    ) 'd'),

    (New-TifrQ 10 @'
The complex function

\[ f(z)=\frac{z+2}{(z-1)^2} \]

has a pole at \(z=1\). The residue of the function at this pole is
'@ @(
        '\(3\)',
        '\(1\)',
        '\(2\)',
        '\(0\)'
    ) 'b'),

    (New-TifrQ 11 @'
A uniform solid sphere rolls without slipping down an inclined plane making an angle \(\theta\) with the horizontal. Its acceleration along the inclined plane is
'@ @(
        '\(\displaystyle \frac57g\sin\theta\)',
        '\(\displaystyle \frac23g\sin\theta\)',
        '\(\displaystyle \frac25g\sin\theta\)',
        '\(\displaystyle \frac75g\sin\theta\)'
    ) 'a'),

    (New-TifrQ 12 @'
The dispersion relation of electrons in a one-dimensional crystal is

\[ E(k)=E_0-2t\cos(ka), \]

where \(t>0\). The effective mass of an electron at the bottom of the energy band is
'@ @(
        '\(\displaystyle \frac{\hbar^2}{4ta^2}\)',
        '\(\displaystyle \frac{\hbar^2}{ta^2}\)',
        '\(\displaystyle \frac{\hbar^2}{2ta^2}\)',
        '\(\displaystyle -\frac{\hbar^2}{2ta^2}\)'
    ) 'c'),

    (New-TifrQ 13 @'
A quantum harmonic oscillator of angular frequency \(\omega\) is in the normalized state

\[ |\psi\rangle=\frac{1}{\sqrt5}\left(|0\rangle+2|2\rangle\right). \]

The expectation value of its energy is
'@ @(
        '\(\displaystyle \frac32\hbar\omega\)',
        '\(\displaystyle \frac{21}{10}\hbar\omega\)',
        '\(\displaystyle \frac52\hbar\omega\)',
        '\(\displaystyle \frac{13}{10}\hbar\omega\)'
    ) 'b'),

    (New-TifrQ 14 @'
A particle moves with speed \(0.8c\) relative to an observer. If the rest-frame mean lifetime of the particle is \(6\,\mu\mathrm s\), its mean lifetime measured by the observer is
'@ @(
        '\(3.6\,\mu\mathrm s\)',
        '\(7.5\,\mu\mathrm s\)',
        '\(4.8\,\mu\mathrm s\)',
        '\(10\,\mu\mathrm s\)'
    ) 'd'),

    (New-TifrQ 15 @'
A circular conducting loop of radius \(a\) is placed in a spatially uniform magnetic field

\[ \vec B(t)=B_0\cos(\omega t)\hat z. \]

The plane of the loop is perpendicular to the magnetic field. The maximum magnitude of the induced electromotive force is
'@ @(
        '\(\pi a^2B_0\omega\)',
        '\(2\pi a^2B_0\omega\)',
        '\(\displaystyle \frac{\pi a^2B_0\omega}{2}\)',
        '\(4\pi a^2B_0\omega\)'
    ) 'a'),

    (New-TifrQ 16 @'
According to the Debye model, the low-temperature lattice specific heat of a three-dimensional insulating crystalline solid is proportional to
'@ @(
        '\(T\)',
        '\(T^2\)',
        '\(T^3\)',
        '\(T^4\)'
    ) 'c'),

    (New-TifrQ 17 @'
A digital circuit has the Boolean output

\[ Y=\overline{A}B+A\overline{B}. \]

The circuit is equivalent to
'@ @(
        'NAND gate',
        'XOR gate',
        'NOR gate',
        'XNOR gate'
    ) 'b'),

    (New-TifrQ 18 @'
The normalized probability density of a particle is

\[ P(x)=\begin{cases} Ax^2,&0\leq x\leq L,\\ 0,&\text{otherwise}. \end{cases} \]

The probability of finding the particle in the region \(0\leq x\leq L/2\) is
'@ @(
        '\(\displaystyle \frac12\)',
        '\(\displaystyle \frac14\)',
        '\(\displaystyle \frac38\)',
        '\(\displaystyle \frac18\)'
    ) 'd'),

    (New-TifrQ 19 @'
A blackbody at temperature \(T\) radiates a total power \(P\). If its absolute temperature is increased by \(50\%\), keeping its surface area unchanged, the new radiated power is
'@ @(
        '\(\displaystyle \frac{81}{16}P\)',
        '\(\displaystyle \frac94P\)',
        '\(\displaystyle \frac{27}{8}P\)',
        '\(\displaystyle \frac32P\)'
    ) 'a'),

    (New-TifrQ 20 @'
The electric field in a certain region of vacuum is

\[ \vec E=\alpha x\hat x+\alpha y\hat y-2\alpha z\hat z, \]

where \(\alpha\) is a constant. The volume charge density in this region is
'@ @(
        '\(2\varepsilon_0\alpha\)',
        '\(-2\varepsilon_0\alpha\)',
        '\(0\)',
        '\(4\varepsilon_0\alpha\)'
    ) 'c'),

    (New-TifrQ 21 @'
An electron in a hydrogen atom is in a state characterized by the quantum numbers

\[ n=4,\qquad l=2,\qquad m=-1. \]

The magnitude of its orbital angular momentum is
'@ @(
        '\(2\hbar\)',
        '\(\sqrt6\hbar\)',
        '\(\sqrt{20}\hbar\)',
        '\(\hbar\)'
    ) 'b'),

    (New-TifrQ 22 @'
A series \(RC\) circuit is connected to an ideal sinusoidal voltage source. The output voltage is measured across the capacitor. At the angular frequency

\[ \omega=\frac{1}{RC}, \]

the ratio of the output voltage amplitude to the input voltage amplitude is
'@ @(
        '\(\displaystyle \frac12\)',
        '\(1\)',
        '\(\sqrt2\)',
        '\(\displaystyle \frac{1}{\sqrt2}\)'
    ) 'd'),

    (New-TifrQ 23 @'
A non-relativistic particle of mass \(m\) and charge \(q\) moves in a uniform magnetic field of magnitude \(B\). Its initial velocity makes an angle of \(60^\circ\) with the magnetic field. If the speed of the particle is \(v\), the pitch of the resulting helical trajectory is
'@ @(
        '\(\displaystyle \frac{\pi mv}{|q|B}\)',
        '\(\displaystyle \frac{2\pi mv}{|q|B}\)',
        '\(\displaystyle \frac{\sqrt3\pi mv}{|q|B}\)',
        '\(\displaystyle \frac{mv}{2|q|B}\)'
    ) 'a'),

    (New-TifrQ 24 @'
Consider the real-valued function

\[ f(x)=x^4-4x^2+3. \]

The number of local minima of this function on the real axis is
'@ @(
        '\(0\)',
        '\(1\)',
        '\(2\)',
        '\(3\)'
    ) 'c'),

    (New-TifrQ 25 @'
A beam of unpolarized light of intensity \(I_0\) passes successively through three ideal polarizers. The transmission axes of the polarizers make angles \(0^\circ\), \(45^\circ\) and \(90^\circ\), respectively, with the horizontal direction. The final transmitted intensity is
'@ @(
        '\(\displaystyle \frac{I_0}{4}\)',
        '\(\displaystyle \frac{I_0}{8}\)',
        '\(\displaystyle \frac{I_0}{16}\)',
        '\(0\)'
    ) 'b'),

    # ── PART B – ADVANCED PHYSICS (Q26–Q40, +5 / -1, Max 75) ──────────────
    (New-TifrQ 26 @'
A particle of mass \(m\) moving in one dimension is described by the Lagrangian

\[ L=\frac12m(1+\alpha x^2)\dot{x}^{\,2}-\frac12kx^2, \]

where \(\alpha>0\) and \(k>0\) are constants. If \(p\) is the canonical momentum conjugate to \(x\), the Hamiltonian of the system is
'@ @(
        '\(\displaystyle H=\frac{p^2(1+\alpha x^2)}{2m}+\frac12kx^2\)',
        '\(\displaystyle H=\frac{p^2}{2m}-\frac12kx^2\)',
        '\(\displaystyle H=\frac{p^2}{2m(1+\alpha x^2)}-\frac12kx^2\)',
        '\(\displaystyle H=\frac{p^2}{2m(1+\alpha x^2)}+\frac12kx^2\)'
    ) 'd'),

    (New-TifrQ 27 @'
A one-dimensional quantum harmonic oscillator of angular frequency \(\omega_0\) is initially in its ground state. It is subjected to a weak time-dependent perturbation

\[ V(x,t)=Ax^4\cos(\omega t), \]

where \(A\) is a constant. Within first-order time-dependent perturbation theory, absorption resonances occur at
'@ @(
        '\(\omega=2\omega_0,\;4\omega_0\)',
        '\(\omega=\omega_0,\;3\omega_0\)',
        '\(\omega=\omega_0,\;2\omega_0,\;3\omega_0,\;4\omega_0\)',
        '\(\omega=4\omega_0\) only'
    ) 'a'),

    (New-TifrQ 28 @'
A point charge \(q\) is placed at a distance \(2R\) from the centre of a grounded conducting sphere of radius \(R\). The magnitude of the electrostatic force acting on the point charge is
'@ @(
        '\(\displaystyle \frac{q^2}{16\pi\varepsilon_0R^2}\)',
        '\(\displaystyle \frac{q^2}{9\pi\varepsilon_0R^2}\)',
        '\(\displaystyle \frac{q^2}{18\pi\varepsilon_0R^2}\)',
        '\(\displaystyle \frac{q^2}{8\pi\varepsilon_0R^2}\)'
    ) 'c'),

    (New-TifrQ 29 @'
A quantum system has energy eigenvalues

\[ E_n=n\varepsilon,\qquad n=0,1,2,\ldots \]

with degeneracy

\[ g_n=(n+1)^2. \]

If

\[ x=e^{-\beta\varepsilon}, \qquad \beta=\frac{1}{k_BT}, \]

the canonical partition function of the system is
'@ @(
        '\(\displaystyle \frac{1}{(1-x)^2}\)',
        '\(\displaystyle \frac{1+x}{(1-x)^3}\)',
        '\(\displaystyle \frac{x}{(1-x)^3}\)',
        '\(\displaystyle \frac{1+x^2}{(1-x)^2}\)'
    ) 'b'),

    (New-TifrQ 30 @'
A spin-\(\frac12\) particle is initially in the state

\[ |\psi(0)\rangle=\frac{1}{\sqrt2}\begin{pmatrix} 1\\ 1 \end{pmatrix}. \]

The Hamiltonian governing its time evolution is

\[ H=\frac{\hbar\Omega}{2}\sigma_z, \]

where \(\sigma_z\) is the Pauli spin matrix. At time

\[ t=\frac{\pi}{2\Omega}, \]

the expectation value of \(S_y\) is
'@ @(
        '\(\displaystyle -\frac{\hbar}{2}\)',
        '\(0\)',
        '\(\displaystyle \frac{\hbar}{4}\)',
        '\(\displaystyle +\frac{\hbar}{2}\)'
    ) 'd'),

    (New-TifrQ 31 @'
A complex-valued multivalued function is defined by

\[ f(z)=\frac{(z-1)^{1/3}(z+1)^{1/4}}{z^{1/2}}. \]

At a generic point \(z\neq0,\pm1\), the number of distinct values of this function is
'@ @(
        '\(12\)',
        '\(24\)',
        '\(9\)',
        '\(6\)'
    ) 'a'),

    (New-TifrQ 32 @'
Two identical particles, each of mass \(m\), are connected by a spring of spring constant \(k\). Each particle is also connected to a separate rigid wall by an identical spring of spring constant \(k\). The particles are constrained to move along the line joining them.

The ratio of the higher normal-mode angular frequency to the lower normal-mode angular frequency is
'@ @(
        '\(2\)',
        '\(\sqrt2\)',
        '\(\sqrt3\)',
        '\(3\)'
    ) 'c'),

    (New-TifrQ 33 @'
An oscillating electric dipole has a time-dependent dipole moment

\[ \vec p(t)=p_0\cos(\omega t)\hat z. \]

The fraction of the total time-averaged radiated power emitted within the angular region

\[ 0\leq\theta\leq\frac{\pi}{3}, \]

\[ 0\leq\phi\leq2\pi \]

is
'@ @(
        '\(\displaystyle \frac14\)',
        '\(\displaystyle \frac5{32}\)',
        '\(\displaystyle \frac38\)',
        '\(\displaystyle \frac{11}{32}\)'
    ) 'b'),

    (New-TifrQ 34 @'
A three-dimensional ideal gas consists of \(N\) non-interacting particles obeying the dispersion relation

\[ E=Ap^4, \]

where \(A\) is a positive constant and \(p\) is the magnitude of the momentum. In the classical limit, the constant-volume heat capacity of the gas is
'@ @(
        '\(\displaystyle \frac32Nk_B\)',
        '\(3Nk_B\)',
        '\(\displaystyle \frac43Nk_B\)',
        '\(\displaystyle \frac34Nk_B\)'
    ) 'd'),

    (New-TifrQ 35 @'
An electron in a hydrogen-like atom is initially in the normalized state

\[ |\psi\rangle=\frac{1}{\sqrt{30}}\left[2|3,2,-2\rangle+3i|3,2,0\rangle+(1+4i)|3,2,2\rangle\right]. \]

Here, \(|n,l,m\rangle\) denotes a simultaneous eigenstate of the hydrogenic Hamiltonian, \(L^2\) and \(L_z\).

The expectation value of the \(z\)-component of the orbital angular momentum is
'@ @(
        '\(\displaystyle \frac{13}{15}\hbar\)',
        '\(\displaystyle \frac7{15}\hbar\)',
        '\(\displaystyle \frac{17}{15}\hbar\)',
        '\(\displaystyle \frac{26}{15}\hbar\)'
    ) 'a'),

    (New-TifrQ 36 @'
A particle of rest mass \(m\) is initially at rest and decays into two particles. One decay product is a photon, and the other has rest mass \(m/2\). The energy of the emitted photon is
'@ @(
        '\(\displaystyle \frac{mc^2}{2}\)',
        '\(\displaystyle \frac{mc^2}{4}\)',
        '\(\displaystyle \frac{3mc^2}{8}\)',
        '\(\displaystyle \frac{5mc^2}{8}\)'
    ) 'c'),

    (New-TifrQ 37 @'
An ideal inverting summing amplifier has \(n\) input terminals. The voltage and resistance associated with the \(j\)-th input terminal are

\[ V_j=j^2V, \]

\[ R_j=\frac{R}{j}, \]

where

\[ j=1,2,3,\ldots,n. \]

If the output voltage is measured to be

\[ V_o=-V, \]

the feedback resistance \(R_f\) must be
'@ @(
        '\(\displaystyle \frac{6R}{n(n+1)(2n+1)}\)',
        '\(\displaystyle \frac{4R}{n^2(n+1)^2}\)',
        '\(\displaystyle \frac{2R}{n(n+1)}\)',
        '\(\displaystyle \frac{R}{n^3}\)'
    ) 'b'),

    (New-TifrQ 38 @'
The low-temperature heat capacities of two metallic samples A and B are given by

\[ C_A=\gamma_AT+\beta_AT^3 \]

and

\[ C_B=\gamma_BT+\beta_BT^3. \]

Experimental measurements show that

\[ \gamma_A=2\gamma_B \]

and

\[ \beta_A=8\beta_B. \]

Both samples contain the same number of atoms. Assuming the validity of the Sommerfeld and Debye models, the ratios of their electronic densities of states at their respective Fermi energies and their Debye temperatures are
'@ @(
        '\(\displaystyle \frac{D_A(E_{F,A})}{D_B(E_{F,B})}=\frac12,\qquad \frac{\Theta_A}{\Theta_B}=2\)',
        '\(\displaystyle \frac{D_A(E_{F,A})}{D_B(E_{F,B})}=2,\qquad \frac{\Theta_A}{\Theta_B}=2\)',
        '\(\displaystyle \frac{D_A(E_{F,A})}{D_B(E_{F,B})}=\frac12,\qquad \frac{\Theta_A}{\Theta_B}=\frac12\)',
        '\(\displaystyle \frac{D_A(E_{F,A})}{D_B(E_{F,B})}=2,\qquad \frac{\Theta_A}{\Theta_B}=\frac12\)'
    ) 'd'),

    (New-TifrQ 39 @'
A hydrogen-like atom with nuclear charge \(Ze\) contains an electron in its ground state. Due to a sudden nuclear transformation, the nuclear charge changes from \(Ze\) to \(2Ze\).

Assuming that the transformation is sufficiently rapid for the sudden approximation to be valid, and neglecting nuclear recoil, the probability that the electron remains in the ground state of the new atom is
'@ @(
        '\(\displaystyle \frac{512}{729}\)',
        '\(\displaystyle \frac{256}{729}\)',
        '\(\displaystyle \frac89\)',
        '\(\displaystyle \frac{64}{81}\)'
    ) 'a'),

    (New-TifrQ 40 @'
A quantum particle of mass \(m\) moves in a one-dimensional attractive delta-function potential

\[ V(x)=-\alpha\delta(x), \]

where \(\alpha>0\).

The particle is initially in its normalized bound state. The strength of the potential is suddenly changed from \(\alpha\) to \(3\alpha\), so that the new potential becomes

\[ V'(x)=-3\alpha\delta(x). \]

Within the sudden approximation, the probability that the particle is found in the bound state of the new potential is
'@ @(
        '\(\displaystyle \frac14\)',
        '\(\displaystyle \frac12\)',
        '\(\displaystyle \frac34\)',
        '\(\displaystyle \frac9{16}\)'
    ) 'c')
)

$exportObj = [ordered]@{
    examTitle = 'TIFR Physics 2027 – Expected Model Question Paper 1'
    paperKey = 'tifr-physics-2027-paper1'
    category = 'TIFR Physics'
    year = '2027'
    paperName = 'Expected Model Question Paper – 1'
    durationMinutes = 180
    totalQuestions = 40
    maxMarks = 150
    language = 'English'
    sections = @(
        [ordered]@{
            name = 'Part A – Physics'
            part = 'Part A'
            start = 0
            count = 25
            marks = 3
            negMarks = 1
            maxMarks = 75
        },
        [ordered]@{
            name = 'Part B – Advanced Physics'
            part = 'Part B'
            start = 25
            count = 15
            marks = 5
            negMarks = 1
            maxMarks = 75
        }
    )
    questions = $questions
}

$workspace = 'c:\Users\munda\Desktop\physics academy antigravity'
$jsonPath = Join-Path $workspace 'data\tifr-physics-2027-paper1.json'
$jsPath = Join-Path $workspace 'js\tifr-physics-2027-paper1.js'

$json = $exportObj | ConvertTo-Json -Depth 10
[System.IO.File]::WriteAllText($jsonPath, $json, [System.Text.UTF8Encoding]::new($false))
Write-Output "Wrote JSON: $jsonPath ($((Get-Item $jsonPath).Length) bytes)"

$jsContent = "// TIFR Physics 2027 – Expected Model Question Paper 1 Dataset (40 Questions)`nwindow.tifrPhysics2027Paper1 = " + $json + ";`n"
[System.IO.File]::WriteAllText($jsPath, $jsContent, [System.Text.UTF8Encoding]::new($false))
Write-Output "Wrote JS:   $jsPath ($((Get-Item $jsPath).Length) bytes)"
