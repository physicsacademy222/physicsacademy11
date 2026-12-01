$ErrorActionPreference = 'Stop'
$utf8NoBom = [System.Text.UTF8Encoding]::new($false)

$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$rootDir = Split-Path -Parent $scriptDir
$outPublicJson = Join-Path $rootDir 'data\gate-physics-2027-paper1.json'
$outPublicJs   = Join-Path $rootDir 'js\gate-physics-2027-paper1.js'
$outKeysJson   = Join-Path $rootDir 'data\gate-physics-2027-paper1-keys.json'
$outKeysJs     = Join-Path $rootDir 'js\gate-physics-2027-paper1-keys.js'

New-Item -ItemType Directory -Force -Path (Split-Path $outPublicJson), (Split-Path $outPublicJs) | Out-Null

$optLetters = @('A','B','C','D')
$publicQuestions = [System.Collections.Generic.List[object]]::new()
$keysMap = [ordered]@{}

function Add-GateMcq {
  param(
    [int]$Num,
    [string]$Section,
    [double]$Marks,
    [string]$Question,
    [string[]]$Options,
    [string]$AnsLetter
  )
  if ($Options.Count -ne 4) { throw "Q$Num must have exactly 4 options" }
  $ansIdx = $optLetters.IndexOf($AnsLetter.ToUpper())
  if ($ansIdx -lt 0) { throw "Q$Num invalid MCQ answer letter '$AnsLetter'" }

  $marksThirds = [int][Math]::Round($Marks * 3)
  $negThirds = if ($Marks -eq 1) { 1 } elseif ($Marks -eq 2) { 2 } else { [int][Math]::Round(($Marks / 3.0) * 3) }
  $negDisplay = if ($negThirds -eq 1) { '1/3' } elseif ($negThirds -eq 2) { '2/3' } else { '{0:F2}' -f ($negThirds / 3.0) }
  $markWord = if ($Marks -eq 1) { '1 mark' } else { "$Marks marks" }

  $publicQuestions.Add([ordered]@{
    id             = $Num
    number         = $Num
    part           = $Section
    section        = $Section
    subj           = "$Section (MCQ · $markWord)"
    type           = 'MCQ'
    marks          = $Marks
    negMarks       = [Math]::Round($negThirds / 3.0, 6)
    marksThirds    = $marksThirds
    negThirds      = $negThirds
    marksDisplay   = ('+{0:F2} / -{1}' -f $Marks, $negDisplay)
    unit           = ''
    inputUnitLabel = ''
    question       = $Question
    options        = $Options
    status         = 'published'
  })

  $keysMap["$Num"] = [ordered]@{
    number        = $Num
    type          = 'MCQ'
    correctIndex  = $ansIdx
    correctAnswer = $AnsLetter.ToUpper()
  }
}

function Add-GateMsq {
  param(
    [int]$Num,
    [string]$Section,
    [double]$Marks,
    [string]$Question,
    [string[]]$Options,
    [string[]]$AnsLetters
  )
  if ($Options.Count -ne 4) { throw "Q$Num must have exactly 4 options" }
  $indices = @($AnsLetters | ForEach-Object {
    $idx = $optLetters.IndexOf($_.ToUpper())
    if ($idx -lt 0) { throw "Q$Num invalid MSQ answer '$_'" }
    $idx
  } | Sort-Object -Unique)
  if ($indices.Count -eq 0) { throw "Q$Num MSQ requires at least one correct option" }

  $sortedLetters = @($indices | ForEach-Object { $optLetters[$_] })
  $joined = if ($sortedLetters.Count -eq 1) {
    $sortedLetters[0]
  } elseif ($sortedLetters.Count -eq 2) {
    "$($sortedLetters[0]) and $($sortedLetters[1])"
  } else {
    "$($sortedLetters[0..($sortedLetters.Count - 2)] -join ', ') and $($sortedLetters[-1])"
  }
  $markWord = if ($Marks -eq 1) { '1 mark' } else { "$Marks marks" }

  $publicQuestions.Add([ordered]@{
    id             = $Num
    number         = $Num
    part           = $Section
    section        = $Section
    subj           = "$Section (MSQ · $markWord)"
    type           = 'MSQ'
    marks          = $Marks
    negMarks       = 0
    marksThirds    = [int][Math]::Round($Marks * 3)
    negThirds      = 0
    marksDisplay   = ('+{0:F2} / 0.00' -f $Marks)
    unit           = ''
    inputUnitLabel = ''
    question       = $Question
    options        = $Options
    status         = 'published'
  })

  $keysMap["$Num"] = [ordered]@{
    number         = $Num
    type           = 'MSQ'
    correctIndices = $indices
    correctAnswer  = $joined
  }
}

function Add-GateNat {
  param(
    [int]$Num,
    [string]$Section,
    [double]$Marks,
    [string]$Question,
    [string]$AnsValue,
    [string]$Unit = '',
    [string]$InputUnitLabel = '',
    [string]$DisplayHtml = ''
  )
  $markWord = if ($Marks -eq 1) { '1 mark' } else { "$Marks marks" }
  $inLabel = if ($InputUnitLabel) { $InputUnitLabel } else { $Unit }

  $publicQuestions.Add([ordered]@{
    id             = $Num
    number         = $Num
    part           = $Section
    section        = $Section
    subj           = "$Section (NAT · $markWord)"
    type           = 'NAT'
    marks          = $Marks
    negMarks       = 0
    marksThirds    = [int][Math]::Round($Marks * 3)
    negThirds      = 0
    marksDisplay   = ('+{0:F2} / 0.00' -f $Marks)
    unit           = $Unit
    inputUnitLabel = $inLabel
    question       = $Question
    options        = @()
    status         = 'published'
  })

  $k = [ordered]@{
    number        = $Num
    type          = 'NAT'
    correctAnswer = $AnsValue
    numericValue  = [double]$AnsValue
    unit          = $Unit
  }
  if ($DisplayHtml) { $k.correctAnswerDisplay = $DisplayHtml }
  $keysMap["$Num"] = $k
}

# ==============================================================================
# General Aptitude · MCQ · 1 mark each (Q1 - Q5)
# ==============================================================================
Add-GateMcq 1 'General Aptitude' 1 `
  'A laboratory repeated the measurement to ______ the surprising result. Which word best completes the sentence?' `
  @('Conceal', 'Verify', 'Postpone', 'Resemble') 'B'

Add-GateMcq 2 'General Aptitude' 1 `
  'The first five entries of a sequence are \(3,5,9,15,23\). If the successive differences continue to increase by 2, what is the seventh entry?' `
  @('33', '35', '43', '45') 'D'

Add-GateMcq 3 'General Aptitude' 1 `
  'A drawer contains red, blue and green pens, with at least ten of each colour. How many pens must be drawn without looking to guarantee four of the same colour?' `
  @('9', '10', '11', '12') 'B'

Add-GateMcq 4 'General Aptitude' 1 `
  'How many three-digit even numbers can be formed from \(1,2,3,4\) without repeating a digit?' `
  @('8', '10', '12', '16') 'C'

Add-GateMcq 5 'General Aptitude' 1 `
  'Of 60 students, 34 study optics, 29 study electronics and 11 study neither. How many study both?' `
  @('3', '12', '14', '25') 'C'

# ==============================================================================
# General Aptitude · MCQ · 2 marks each (Q6 - Q10)
# ==============================================================================
Add-GateMcq 6 'General Aptitude' 2 `
  ('A report says, ' + [char]0x201C + 'Whenever the reference clock fails, the instrument records a warning.' + [char]0x201D + ' Which conclusion follows logically?') `
  @('Every warning proves that the clock failed.', 'If no warning was recorded, the reference clock did not fail.', 'If the clock operated normally, no warning was recorded.', 'The clock fails whenever the instrument starts.') 'B'

Add-GateMcq 7 'General Aptitude' 2 `
  'A solid cube is painted on all six faces and cut into \(5\times5\times5\) identical small cubes. One small cube is selected uniformly at random. What is the probability that exactly one of its faces is painted?' `
  @('\(36/125\)', '\(48/125\)', '\(54/125\)', '\(60/125\)') 'C'

Add-GateMcq 8 'General Aptitude' 2 `
  'A robot moves on a square grid from \((0,0)\) to \((3,2)\), taking only unit steps east or north. How many possible routes avoid the point \((1,1)\)?' `
  @('3', '4', '5', '6') 'B'

Add-GateMcq 9 'General Aptitude' 2 `
  'Two pumps together fill a tank in 6 hours. Pump P alone takes 10 hours. Both run for 2 hours, after which P stops. How many additional hours does the other pump need to fill the tank?' `
  @('6', '8', '10', '12') 'C'

Add-GateMcq 10 'General Aptitude' 2 `
  'A circular disc of radius \(r\) rolls without slipping along the outside of a fixed circular disc of radius \(3r\). How many complete turns about its own axis does the rolling disc make, relative to the laboratory, during one trip around the fixed disc?' `
  @('2', '3', '4', '6') 'C'

# ==============================================================================
# Physics · MCQ · 1 mark each (Q11 - Q23)
# ==============================================================================
Add-GateMcq 11 'Physics' 1 `
  'A resistance is calculated using \(R=V/I\). The independent relative standard uncertainties in \(V\) and \(I\) are \(3\%\) and \(4\%\), respectively. To first order, what is the relative standard uncertainty in \(R\)?' `
  @('\(1\%\)', '\(3.5\%\)', '\(5\%\)', '\(7\%\)') 'C'

Add-GateMcq 12 'Physics' 1 `
  'A plane electromagnetic wave travels in vacuum in the \(+\hat{\mathbf y}\) direction. At one event, its electric field is \(E_0\hat{\mathbf z}\), where \(E_0>0\). What is its magnetic field at the same event?' `
  @('\((E_0/c)\hat{\mathbf x}\)', '\(-(E_0/c)\hat{\mathbf x}\)', '\((E_0/c)\hat{\mathbf y}\)', '\(-(E_0/c)\hat{\mathbf z}\)') 'A'

Add-GateMcq 13 'Physics' 1 `
  'Let \(A\) and \(B\) be Hermitian matrices of the same size. Which matrix is always Hermitian?' `
  @('\(AB\)', '\(AB-BA\)', '\(i(AB+BA)\)', '\(i(AB-BA)\)') 'D'

Add-GateMcq 14 'Physics' 1 `
  'For the vector field \(\mathbf F=(-y,x,0)\), what is the circulation around the unit circle in the \(xy\)-plane, traversed anticlockwise as viewed from \(+z\)?' `
  @('\(0\)', '\(\pi\)', '\(2\pi\)', '\(4\pi\)') 'C'

Add-GateMcq 15 'Physics' 1 `
  'A particle of mass \(m\) moves under the force \(\mathbf F=-b\mathbf v\), with \(b>0\). If its initial kinetic energy is \(K_0>0\), when does its kinetic energy first equal \(K_0/2\)?' `
  @('\(\dfrac{m\ln 2}{2b}\)', '\(\dfrac{m\ln 2}{b}\)', '\(\dfrac{2m\ln 2}{b}\)', '\(\dfrac{m}{2b\ln 2}\)') 'A'

Add-GateMcq 16 'Physics' 1 `
  'An ideal gas expands reversibly at constant temperature \(T_0\), absorbing heat \(Q>0\). On a graph with entropy \(S\) on the horizontal axis and temperature \(T\) on the vertical axis, which path represents the process?' `
  @('A vertical line upwards', 'A horizontal line to the right', 'A horizontal line to the left', 'A vertical line downwards') 'B'

Add-GateMcq 17 'Physics' 1 `
  'At a fixed point, a monochromatic electric field has components \(E_x=E_0\cos\omega t\) and \(E_y=2E_0\sin\omega t\). What is its polarisation?' `
  @('Linear along \(y=2x\)', 'Circular', 'Elliptical with the major axis along \(y\)', 'Elliptical with the major axis along \(x\)') 'C'

Add-GateMcq 18 'Physics' 1 `
  'A system in thermal equilibrium has a nondegenerate ground level of energy \(0\) and a doubly degenerate excited level of energy \(\epsilon>0\). At what temperature are the total populations of the two energy levels equal?' `
  @('\(\epsilon/k_B\)', '\(\epsilon/(k_B\ln 2)\)', '\(2\epsilon/k_B\)', '\(\epsilon\ln 2/k_B\)') 'B'

Add-GateMcq 19 'Physics' 1 `
  @'
Two spin-\(\tfrac12\) particles are prepared in the state
\[
\frac{|\uparrow\downarrow\rangle+|\downarrow\uparrow\rangle}{\sqrt2}.
\]
What is the result of measuring the square of their total spin?
'@.Trim() `
  @('\(0\)', '\(3\hbar^2/4\)', '\(\hbar^2\)', '\(2\hbar^2\)') 'D'

Add-GateMcq 20 'Physics' 1 `
  'An electron band has dispersion \(E(k)=E_c+A(k-k_0)^2\), where \(A>0\). What is the effective mass at \(k=k_0\)?' `
  @('\(A/\hbar^2\)', '\(2A/\hbar^2\)', '\(\hbar^2/(2A)\)', '\(\hbar^2/A\)') 'C'

Add-GateMcq 21 'Physics' 1 `
  'Ignoring spin, which transition between hydrogenic states satisfies the electric-dipole selection rules for light linearly polarised along \(z\)?' `
  @('\(2s,m=0\to3s,m=0\)', '\(2p,m=0\to3d,m=0\)', '\(2p,m=1\to3p,m=1\)', '\(2s,m=0\to3d,m=0\)') 'B'

Add-GateMcq 22 'Physics' 1 `
  'An ideal inverting amplifier has an input resistance of \(5\,\mathrm{k\Omega}\), a feedback resistance of \(20\,\mathrm{k\Omega}\) and a grounded non-inverting input. For an input of \(-0.30\,\mathrm V\), what is the output in the linear regime?' `
  @('\(-1.20\,\mathrm V\)', '\(-0.075\,\mathrm V\)', '\(+0.075\,\mathrm V\)', '\(+1.20\,\mathrm V\)') 'D'

Add-GateMcq 23 'Physics' 1 `
  'Which fundamental interaction can change the strangeness of a hadron in its decay?' `
  @('Strong interaction', 'Electromagnetic interaction', 'Weak interaction', 'Gravitational interaction') 'C'

# ==============================================================================
# Physics · Multiple-select questions (MSQ) · 1 mark each (Q24 - Q27)
# ==============================================================================
Add-GateMsq 24 'Physics' 1 `
  'A small resistor is measured using a four-terminal arrangement with an ideal current source and an ideal voltmeter. Which statements are correct?' `
  @(
    'The voltmeter draws zero current.',
    'The voltage measured between the sense contacts includes the full voltage drop along both current leads.',
    'The measured voltage divided by the supplied current gives the resistance between the sense contacts.',
    'The arrangement requires equal resistances in all four leads.'
  ) @('A','C')

Add-GateMsq 25 'Physics' 1 `
  'A one-dimensional harmonic oscillator is perturbed by \(H''=\lambda x^2\), where \(\lambda\ne0\). For which states \(|n\rangle\) is the matrix element \(\langle n|H''|2\rangle\) nonzero?' `
  @('\(|0\rangle\)', '\(|1\rangle\)', '\(|2\rangle\)', '\(|4\rangle\)') @('A','C','D')

Add-GateMsq 26 'Physics' 1 `
  'Which functions satisfy \(\partial_x^2u+\partial_y^2u=0\) everywhere in the \(xy\)-plane?' `
  @('\(u=x^2+y^2\)', '\(u=xy\)', '\(u=e^x\cos y\)', '\(u=x^3-3xy^2\)') @('B','C','D')

Add-GateMsq 27 'Physics' 1 `
  'For a finite canonical system with temperature-independent energy levels at \(T>0\), which statements always hold?' `
  @(
    '\(C_V=\dfrac{\langle E^2\rangle-\langle E\rangle^2}{k_BT^2}\).',
    '\(C_V<0\) whenever the ground state is degenerate.',
    '\(\langle E^2\rangle\geq\langle E\rangle^2\).',
    'Every microstate has equal probability at every temperature.'
  ) @('A','C')

# ==============================================================================
# Physics · Numerical answer questions (NAT) · 1 mark each (Q28 - Q35)
# ==============================================================================
Add-GateNat 28 'Physics' 1 `
  'A screw gauge advances \(0.50\,\mathrm{mm}\) in one full turn. Its circular scale has 50 equal divisions, and the zero error is zero. The main scale reads \(3.00\,\mathrm{mm}\) and the circular scale reads 27 divisions. What is the measured length in millimetres?' `
  '3.27' '\(\mathrm{mm}\)' '\(\mathrm{mm}\)' '\(3.27\,\mathrm{mm}\)'

Add-GateNat 29 'Physics' 1 `
  'A spacecraft moves at \(0.8c\) relative to Earth. Two events at the same point inside the spacecraft occur \(6.0\,\mu\mathrm s\) apart on its clock. What is the time interval in the Earth frame, in microseconds?' `
  '10.0' '\(\mu\mathrm{s}\)' '\(\mu\mathrm{s}\)' '\(10.0\,\mu\mathrm s\)'

Add-GateNat 30 'Physics' 1 `
  'A uniformly charged, nonconducting solid sphere of radius \(R\) produces an electric field of magnitude \(E_s\) at its surface. What is the ratio \(E(R/4)/E_s\)?' `
  '0.25'

Add-GateNat 31 'Physics' 1 `
  'In a Michelson interferometer, one mirror moves through \(0.150\,\mathrm{mm}\) along the beam direction. How many fringes pass a fixed reference point for light of wavelength \(600\,\mathrm{nm}\)?' `
  '500' 'fringes' 'fringes' '500 fringes'

Add-GateNat 32 'Physics' 1 `
  'A monatomic face-centred cubic crystal has lattice constant \(0.400\,\mathrm{nm}\). What is its atomic number density in units of \(10^{28}\,\mathrm{m^{-3}}\)?' `
  '6.25' '' '\(\times 10^{28}\,\mathrm{m^{-3}}\)' '\(6.25\)'

Add-GateNat 33 'Physics' 1 `
  'A sample has heat capacity \(C_V=\alpha T\) between \(10\,\mathrm K\) and \(30\,\mathrm K\), with \(\alpha=0.20\,\mathrm{J\,K^{-2}}\). What is its entropy increase at fixed volume, in \(\mathrm{J\,K^{-1}}\)?' `
  '4.0' '\(\mathrm{J\,K^{-1}}\)' '\(\mathrm{J\,K^{-1}}\)' '\(4.0\,\mathrm{J\,K^{-1}}\)'

Add-GateNat 34 'Physics' 1 `
  'A laser of wavenumber \(20\,000\,\mathrm{cm^{-1}}\) excites a vibrational Raman shift of \(800\,\mathrm{cm^{-1}}\). What is the wavenumber of the first Stokes line?' `
  '19200' '\(\mathrm{cm^{-1}}\)' '\(\mathrm{cm^{-1}}\)' '\(19\,200\,\mathrm{cm^{-1}}\)'

Add-GateNat 35 'Physics' 1 `
  'A radioactive sample initially contains \(8.0\times10^6\) parent nuclei. On average, how many million parent nuclei remain after three half-lives?' `
  '1.0' 'million' 'million' '\(1.0\) million'

# ==============================================================================
# Physics · MCQ · 2 marks each (Q36 - Q49)
# ==============================================================================
Add-GateMcq 36 'Physics' 2 `
  @'
The contour \(|z|=2\) is traversed once anticlockwise. What is the value of
\[
\frac{1}{2\pi i}\oint_{|z|=2}\frac{e^z}{z^2(z-3)}\,dz?
\]
'@.Trim() `
  @('\(-4/9\)', '\(-1/3\)', '\(1/9\)', '\(4/9\)') 'A'

Add-GateMcq 37 'Physics' 2 `
  'A spin-\(\tfrac12\) particle starts in \(|+z\rangle\) and evolves under \(H=\hbar\Omega\sigma_x/2\), with \(\Omega>0\). What is the probability of measuring \(S_z=-\hbar/2\) at \(t=\pi/(3\Omega)\)?' `
  @('\(1/8\)', '\(1/4\)', '\(1/2\)', '\(3/4\)') 'B'

Add-GateMcq 38 'Physics' 2 `
  'A stationary nucleus emits an alpha particle of kinetic energy \(6.00\,\mathrm{MeV}\). The daughter nucleus is in its ground state and has 50 times the mass of the alpha particle. Using nonrelativistic recoil, what is the decay energy \(Q\)?' `
  @('\(5.88\,\mathrm{MeV}\)', '\(6.00\,\mathrm{MeV}\)', '\(6.12\,\mathrm{MeV}\)', '\(6.24\,\mathrm{MeV}\)') 'C'

Add-GateMcq 39 'Physics' 2 `
  'Two equal masses \(m\) move along a line between two fixed walls. Each mass is connected to its nearest wall by a spring of stiffness \(k\). A spring of stiffness \(2k\) joins the masses. What is the ratio of the higher to the lower normal-mode frequency?' `
  @('\(\sqrt2\)', '\(\sqrt3\)', '\(2\)', '\(\sqrt5\)') 'D'

Add-GateMcq 40 'Physics' 2 `
  'An orbital angular momentum \(l=1\) is coupled to a spin \(s=\tfrac12\). The system is in the product state \(|m_l=0,m_s=+\tfrac12\rangle\). What is the probability that a measurement of \(J^2\) yields the value corresponding to \(j=\tfrac32\)?' `
  @('\(1/3\)', '\(1/2\)', '\(2/3\)', '\(1\)') 'C'

Add-GateMcq 41 'Physics' 2 `
  'A particle occupies a two-dimensional harmonic trap with \(\omega_x=\omega\) and \(\omega_y=2\omega\). Ignoring spin, what is the degeneracy of the energy level \(11\hbar\omega/2\)?' `
  @('2', '3', '4', '5') 'B'

Add-GateMcq 42 'Physics' 2 `
  'Two identical, noninteracting spinless bosons occupy three distinct one-particle states of the same energy. All allowed two-particle states are equally likely. What is the entropy?' `
  @('\(k_B\ln 3\)', '\(k_B\ln 6\)', '\(k_B\ln 8\)', '\(k_B\ln 9\)') 'B'

Add-GateMcq 43 'Physics' 2 `
  'An ideal op-amp has output saturation levels \(\pm10\,\mathrm V\). A resistive divider feeds one quarter of the output voltage to its non-inverting input. A slowly rising signal drives its inverting input. Starting from an output of \(+10\,\mathrm V\), at what input voltage does the output switch?' `
  @('\(-10\,\mathrm V\)', '\(-2.5\,\mathrm V\)', '\(+2.5\,\mathrm V\)', '\(+10\,\mathrm V\)') 'C'

Add-GateMcq 44 'Physics' 2 `
  'Two positive-edge-triggered D flip-flops share one clock. Their input connections are \(D_1=\overline{Q_2}\) and \(D_2=Q_1\). Starting with \((Q_1,Q_2)=(0,0)\), what is the state immediately after the third rising edge?' `
  @('\((0,0)\)', '\((0,1)\)', '\((1,0)\)', '\((1,1)\)') 'B'

Add-GateMcq 45 'Physics' 2 `
  'One mole of a monatomic ideal gas expands reversibly and adiabatically from volume \(V\) to \(8V\). What is the ratio of final to initial pressure?' `
  @('\(1/8\)', '\(1/16\)', '\(1/32\)', '\(1/64\)') 'C'

Add-GateMcq 46 'Physics' 2 `
  @'
A particle has the Lagrangian
\[
L=\frac{m\dot q^2}{2}-V(q)+\alpha q\dot q,
\]
where \(\alpha\) is constant. In terms of the canonical momentum \(p\), what is the Hamiltonian?
'@.Trim() `
  @('\(\dfrac{p^2}{2m}+V(q)\)', '\(\dfrac{(p-\alpha q)^2}{2m}+V(q)\)', '\(\dfrac{(p+\alpha q)^2}{2m}+V(q)\)', '\(\dfrac{p^2}{2m}+\alpha qp+V(q)\)') 'B'

Add-GateMcq 47 'Physics' 2 `
  'An infinite coaxial cable has positive charge per unit length \(\lambda\) on its inner conductor and carries current \(I>0\) along \(+z\) there. The outer conductor carries the return current. What is the Poynting vector at radius \(r\) in the vacuum between the conductors?' `
  @('\(\dfrac{\lambda I}{4\pi^2\epsilon_0r^2}\hat{\mathbf z}\)', '\(-\dfrac{\lambda I}{4\pi^2\epsilon_0r^2}\hat{\mathbf z}\)', '\(\dfrac{\lambda I}{4\pi^2\epsilon_0r^2}\hat{\mathbf r}\)', '\(\dfrac{\lambda I}{2\pi\epsilon_0r}\hat{\boldsymbol\phi}\)') 'A'

Add-GateMcq 48 'Physics' 2 `
  'A point charge \(q\) is held a distance \(d\) above an infinite grounded conducting plane in vacuum. How much work must an external agent do to move it slowly from height \(d\) to height \(2d\)?' `
  @('\(\dfrac{q^2}{8\pi\epsilon_0d}\)', '\(\dfrac{q^2}{16\pi\epsilon_0d}\)', '\(\dfrac{q^2}{32\pi\epsilon_0d}\)', '\(\dfrac{q^2}{64\pi\epsilon_0d}\)') 'C'

Add-GateMcq 49 'Physics' 2 `
  'A bead of mass \(m\) slides without friction on a straight radial rod rotating horizontally at constant angular speed \(\Omega\). At one instant, the bead moves outward with speed \(u>0\) relative to the rod. Taking the direction of rotation as positive, what tangential force does the rod exert on the bead?' `
  @('\(0\)', '\(+m\Omega u\)', '\(+2m\Omega u\)', '\(-2m\Omega u\)') 'C'

# ==============================================================================
# Physics · Multiple-select questions (MSQ) · 2 marks each (Q50 - Q56)
# ==============================================================================
Add-GateMsq 50 'Physics' 2 `
  'A complex \(2\times2\) matrix \(M\) satisfies \(M^2=I\). Which statements must hold?' `
  @('Every eigenvalue is \(+1\) or \(-1\).', '\(M\) is diagonalizable over \(\mathbb C\).', '\(M\) is Hermitian.', '\(\det M\) is \(+1\) or \(-1\).') @('A','B','D')

Add-GateMsq 51 'Physics' 2 `
  'Let \(P=|\psi\rangle\langle\psi|\), where \(|\psi\rangle\) is normalised. For real \(\theta\), define \(U=e^{i\theta P}\). Which statements are correct?' `
  @('\(P^2=P\).', '\(U=I+(e^{i\theta}-1)P\).', 'For every \(\theta\), \(U\) multiplies every vector orthogonal to \(|\psi\rangle\) by \(e^{i\theta}\).', '\(U^\dagger U=I\).') @('A','B','D')

Add-GateMsq 52 'Physics' 2 `
  'Two mutually coherent beams of the same frequency and polarisation have intensities \(I\) and \(4I\). Their relative phase can be varied continuously. Which statements are correct?' `
  @('The maximum intensity is \(5I\).', 'The minimum intensity is \(I\).', 'The fringe visibility is \(4/5\).', 'The intensity averaged uniformly over a full cycle of relative phase is \(5I\).') @('B','C','D')

Add-GateMsq 53 'Physics' 2 `
  'A classical ideal gas undergoes free expansion into an evacuated chamber inside an insulated rigid vessel. Its accessible volume doubles. Which statements are correct for the initial and final equilibrium states?' `
  @('The gas temperature is the same in both states.', 'The entropy change of \(n\) moles is \(nR\ln 2\).', 'The gas does positive boundary work on the vacuum.', 'The internal energy is the same in both states.') @('A','B','D')

Add-GateMsq 54 'Physics' 2 `
  'A three-dimensional intrinsic semiconductor has parabolic bands, nondegenerate carrier statistics and a temperature-independent band gap \(E_g\). Let \(N_c\) and \(N_v\) denote the effective densities of states in the conduction and valence bands. Which statements are correct?' `
  @('The equilibrium electron and hole concentrations are equal.', 'The intrinsic chemical potential lies exactly at midgap for every pair of effective masses.', 'At fixed temperature and fixed effective densities of states, increasing \(E_g\) lowers the intrinsic carrier concentration.', 'The intrinsic carrier concentration is \(n_i=\sqrt{N_cN_v}\,e^{-E_g/(2k_BT)}\).') @('A','C','D')

Add-GateMsq 55 'Physics' 2 `
  'A torque-free rigid body has three distinct principal moments of inertia \(I_1<I_2<I_3\). Which statements are correct?' `
  @('The angular momentum vector is constant in the inertial frame.', 'The rotational kinetic energy is constant.', 'Steady rotation about the intermediate principal axis is stable against small generic perturbations.', 'The angular velocity vector must always be parallel to the angular momentum.') @('A','B')

Add-GateMsq 56 'Physics' 2 `
  'A stationary free neutron undergoes beta decay according to \(n\to p+e^-+\bar\nu_e\). Which statements are correct?' `
  @('The final total baryon number is 1.', 'The final total electric charge is zero.', 'The electron has a unique kinetic energy fixed by the particle masses.', 'The electron and electron antineutrino together carry zero net electron-family lepton number.') @('A','B','D')

# ==============================================================================
# Physics · Numerical answer questions (NAT) · 2 marks each (Q57 - Q65)
# ==============================================================================
Add-GateNat 57 'Physics' 2 `
  'A lock-in amplifier multiplies the signal \(v_s(t)=8\cos(\omega t+60^\circ)\,\mathrm{mV}\) by the dimensionless reference \(r(t)=\cos\omega t\). An ideal low-pass filter retains only the DC component. With unity gain and no additional normalisation, what is the output in millivolts?' `
  '2' '\(\mathrm{mV}\)' '\(\mathrm{mV}\)' '\(2\,\mathrm{mV}\)'

Add-GateNat 58 'Physics' 2 `
  ('A lossless plane-parallel Fabry' + [char]0x2013 + 'Perot etalon has mirror separation \(1.00\,\mathrm{mm}\), refractive index \(1.50\) and finesse 100. At normal incidence, what is the full width at half maximum of a transmission peak in GHz? Take \(c=3.00\times10^8\,\mathrm{m\,s^{-1}}\) and neglect dispersion.') `
  '1.00' '\(\mathrm{GHz}\)' '\(\mathrm{GHz}\)' '\(1.00\,\mathrm{GHz}\)'

Add-GateNat 59 'Physics' 2 `
  @'
In a twofold degenerate subspace of unperturbed energy \(E_0\), the perturbation matrix is
\[
H'=\begin{pmatrix}3&4i\\-4i&-3\end{pmatrix}\mathrm{meV}.
\]
What is the first-order separation between the two perturbed energy levels, in meV?
'@.Trim() `
  '10' '\(\mathrm{meV}\)' '\(\mathrm{meV}\)' '\(10\,\mathrm{meV}\)'

Add-GateNat 60 'Physics' 2 `
  'A photodiode drives an ideal transimpedance amplifier with feedback resistance \(250\,\mathrm{k\Omega}\). Its output is digitised by an ideal 12-bit ADC with a total input span of \(4.096\,\mathrm V\). Using an ADC bin width equal to the full span divided by \(2^{12}\), what photocurrent change corresponds to one bin, in nA?' `
  '4' '\(\mathrm{nA}\)' '\(\mathrm{nA}\)' '\(4\,\mathrm{nA}\)'

Add-GateNat 61 'Physics' 2 `
  'A circular parallel-plate capacitor of plate radius \(R\) charges at \(3.0\,\mathrm A\). The displacement current density is uniform between the plates, and fringing is negligible. What displacement current passes through a concentric circular area of radius \(R/\sqrt3\) parallel to the plates?' `
  '1.0' '\(\mathrm{A}\)' '\(\mathrm{A}\)' '\(1.0\,\mathrm A\)'

Add-GateNat 62 'Physics' 2 `
  'A rigid diatomic molecule has rotational energies \(E_J=hcBJ(J+1)\), with \(B=1.50\,\mathrm{cm^{-1}}\). What is the difference in wavenumber between the third and first lines of its pure rotational absorption spectrum, counting from the lowest wavenumber?' `
  '6.00' '\(\mathrm{cm^{-1}}\)' '\(\mathrm{cm^{-1}}\)' '\(6.00\,\mathrm{cm^{-1}}\)'

Add-GateNat 63 'Physics' 2 `
  'A three-dimensional free-electron gas at \(T=0\) has a Fermi energy of \(4.00\,\mathrm{eV}\). Its number density increases by a factor of \(27/8\), with the electron mass unchanged. What is the new Fermi energy in eV?' `
  '9.00' '\(\mathrm{eV}\)' '\(\mathrm{eV}\)' '\(9.00\,\mathrm{eV}\)'

Add-GateNat 64 'Physics' 2 `
  @'
A particle of mass \(m\) moves in the central potential
\[
V(r)=-\frac ar+\frac b{r^2},\qquad a,b>0.
\]
A circular orbit has angular momentum \(L\) satisfying \(L^2=2mb\). Let \(\omega_r\) be the frequency of small radial oscillations about the circular orbit and \(\omega_\phi\) its orbital angular frequency, both expressed in radians per second. What is \((\omega_r/\omega_\phi)^2\)?
'@.Trim() `
  '2' '' '' '\(2\)'

Add-GateNat 65 'Physics' 2 `
  @'
A particle occupies the ground state of a one-dimensional infinite potential well extending from \(x=0\) to \(x=L\). A weak perturbation
\[
H'=\lambda\,\delta(x-L/3),\qquad \lambda>0,
\]
is applied. If the first-order energy shift is written as \(\Delta E_1^{(1)}=C\lambda/L\), what is the dimensionless coefficient \(C\)?
'@.Trim() `
  '1.50' '' '' '\(1.50\)'

# Assemble separated student-facing paper & isolated key bundle
$publicPaper = [ordered]@{
  examTitle       = 'GATE Physics 2027 — Original Practice Paper'
  paperKey        = 'gate-physics-2027-paper1'
  category        = 'GATE 2027 Physics Examination'
  year            = '2027'
  paperName       = 'GATE Physics 2027 — Original Practice Paper'
  durationMinutes = 180
  totalQuestions  = $publicQuestions.Count
  maxMarks        = 100
  language        = 'English'
  sections        = @(
    [ordered]@{ name = 'General Aptitude'; label = 'General Aptitude (Q1–Q10)'; part = 'General Aptitude'; start = 0; count = 10; maxMarks = 15 },
    [ordered]@{ name = 'Physics'; label = 'Physics (Q11–Q65)'; part = 'Physics'; start = 10; count = 55; maxMarks = 85 }
  )
  questions       = $publicQuestions
}

$keysPayload = [ordered]@{
  paperKey = 'gate-physics-2027-paper1'
  keys     = $keysMap
}

$publicJsonStr = $publicPaper | ConvertTo-Json -Depth 8
$keysJsonStr   = $keysPayload | ConvertTo-Json -Depth 8

[System.IO.File]::WriteAllText($outPublicJson, $publicJsonStr, $utf8NoBom)
[System.IO.File]::WriteAllText($outPublicJs, "window.gatePhysics2027Paper1 = $publicJsonStr;`n", $utf8NoBom)
[System.IO.File]::WriteAllText($outKeysJson, $keysJsonStr, $utf8NoBom)
[System.IO.File]::WriteAllText($outKeysJs, "window.gatePhysics2027Paper1Keys = $($keysMap | ConvertTo-Json -Depth 6);`n", $utf8NoBom)

$gaSum = ($publicQuestions | Where-Object { $_['section'] -eq 'General Aptitude' } | ForEach-Object { [double]$_['marks'] } | Measure-Object -Sum).Sum
$phSum = ($publicQuestions | Where-Object { $_['section'] -eq 'Physics' } | ForEach-Object { [double]$_['marks'] } | Measure-Object -Sum).Sum
$totSum = ($publicQuestions | ForEach-Object { [double]$_['marks'] } | Measure-Object -Sum).Sum
Write-Output ("BUILT GATE 2027 PAPER 1: Total=$($publicQuestions.Count) Qs, GA=$gaSum marks, Physics=$phSum marks, GrandTotal=$totSum marks")
