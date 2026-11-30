# build_barc_dataset.ps1 — Parse all 100 BARC Physics MCQs into JSON & JS dataset

$ErrorActionPreference = 'Stop'
Set-Location (Split-Path $MyInvocation.MyCommand.Path -Parent | Split-Path -Parent)

$sourceFile = "C:\Users\munda\.gemini\antigravity\brain\368b7520-3aba-48b7-ac55-f13c0f640d04\scratch\user_prompt_barc.txt"
$rawText = [System.IO.File]::ReadAllText($sourceFile, [System.Text.Encoding]::UTF8)

# Find where Q1 starts
$q1Idx = $rawText.IndexOf("### **Q1.")
if ($q1Idx -lt 0) { $q1Idx = $rawText.IndexOf("### Q1.") }
$examText = $rawText.Substring($q1Idx)

# Helper to categorize subject
function Get-SubjectCategory {
    param([string]$text)
    if ($text -match 'wavefunction|commutator|eigenstate|Hamiltonian|harmonic oscillator|bra|ket|spin-|Schrödinger|uncertainty|Born approximation|degeneracy|Fermi energy|quarks|parity') {
        return "Quantum Mechanics"
    } elseif ($text -match 'Lagrangian|Hamiltonian|planetary|Kepler|torque|angular velocity|pendulum|Morse potential|normal mode|moment of inertia|central force|canonical|orbit|conservative force|resistive force') {
        return "Classical Mechanics"
    } elseif ($text -match 'electric field|magnetic field|dielectric|capacit|inductor|Poynting|vector potential|electromagnetic|cyclotron|Biot|Coulomb|Faraday|Maxwell|polarization vector|Lorentz|charge distribution|conducting sheet|conducting sphere') {
        return "Electromagnetic Theory"
    } elseif ($text -match 'matrix|eigenvalue|differential equation|Fourier|singularity|contour integral|residue|vector|Taylor|Laplace|commutator|normal line|derivative|probability|die is thrown') {
        return "Mathematical Physics"
    } elseif ($text -match 'partition function|Fermi gas|Bose|entropy|isothermal|Carnot|heat engine|Helmholtz|free energy|Debye|specific heat|Maxwell–Boltzmann|ideal gas|temperature|chemical potential') {
        return "Thermodynamics & Statistical Physics"
    } elseif ($text -match 'nuclear|radioactive|alpha-decay|half-life|deuteron|magic number|gamma-ray|multipole|gauge boson|SU\(n\)|elementary particle|quark|gluon') {
        return "Nuclear & Particle Physics"
    } elseif ($text -match 'crystal|Bragg|lattice|FCC|BCC|orthorhombic|tetragonal|superconductor|Meissner|interplanar|reciprocal lattice|semiconductor|intrinsic') {
        return "Solid State Physics"
    } elseif ($text -match 'Landé|hyperfine|Zeeman|term symbol|vibrational|overtone|diatomic|spectroscopy|L–S coupling|Bohr radius|fine-structure') {
        return "Atomic & Molecular Physics"
    } elseif ($text -match 'op-amp|operational amplifier|Zener|transistor|common-emitter|Boolean|logic circuit|NPN|diode|amplifier') {
        return "Electronics & Experimental Physics"
    } else {
        return "Core Physics"
    }
}

$questions = @()

for ($n = 1; $n -le 100; $n++) {
    # Find start of Q{n}
    $patternCurrent = "(?:### \*\*|### )Q$n\.\s*"
    $mCurrent = [regex]::Match($examText, $patternCurrent)
    if (!$mCurrent.Success) {
        Write-Error "Could not find Question $n"
    }
    $startIdx = $mCurrent.Index

    # Find end of Q{n} (either start of Q{n+1} or end of text for Q100)
    if ($n -lt 100) {
        $nextN = $n + 1
        $patternNext = "(?:### \*\*|### )Q$nextN\.\s*"
        $mNext = [regex]::Match($examText, $patternNext)
        if (!$mNext.Success) {
            Write-Error "Could not find start of Question $nextN"
        }
        $endIdx = $mNext.Index
        $qBlock = $examText.Substring($startIdx, $endIdx - $startIdx)
    } else {
        # For Q100, read up to end of options/answer or next section
        $qBlock = $examText.Substring($startIdx)
        # trim after Correct option
        $mEnd = [regex]::Match($qBlock, "(?s)(Correct option:\s*\([A-D]\)[^\r\n]*)")
        if ($mEnd.Success) {
            $qBlock = $qBlock.Substring(0, $mEnd.Index + $mEnd.Length)
        }
    }

    # Extract Question Statement (from after "Q{n}." up to "(A)")
    $qBodyMatch = [regex]::Match($qBlock, "(?s)(?:### \*\*|### )Q$n\.\s*(.*?)(?=\([A-D]\))")
    if (!$qBodyMatch.Success) {
        Write-Error "Failed to extract body for Question $n"
    }
    $qBody = $qBodyMatch.Groups[1].Value.Trim()
    
    # Clean up formatting artifacts in question body
    # Remove HTML entities like &#x20;
    $qBody = $qBody.Replace('&#x20;', ' ')
    # Clean outer markdown bold from header if leaked
    $qBody = $qBody.Replace('**', '')
    # Normalize multiple line breaks
    $qBody = $qBody -replace '\n{3,}', "`n`n"
    $qBody = $qBody.Trim()

    # Extract Options A, B, C, D
    $optMatches = [regex]::Matches($qBlock, "(?s)\(([A-D])\)\s*(.*?)(?=\([A-D]\)|(?:\*\*|)?Correct option:)")
    if ($optMatches.Count -ne 4) {
        Write-Error "Question $n has $($optMatches.Count) options instead of 4"
    }

    $options = @()
    foreach ($om in $optMatches) {
        $optVal = $om.Groups[2].Value.Trim()
        # Clean formatting
        $optVal = $optVal.Replace('&#x20;', ' ')
        $optVal = $optVal.Replace('**', '')
        $optVal = $optVal.Trim()
        $options += $optVal
    }

    # Extract Correct Answer
    $ansMatch = [regex]::Match($qBlock, "(?i)Correct option:\s*\(?([A-D])\)?")
    if (!$ansMatch.Success) {
        Write-Error "Failed to extract correct option for Question $n"
    }
    $correctAnswer = $ansMatch.Groups[1].Value.ToUpper()
    $correctIndex = [int](([char]$correctAnswer[0]) - [char]'A')

    $subj = Get-SubjectCategory "$qBody $($options -join ' ')"

    $qObj = [PSCustomObject]@{
        id            = $n
        number        = $n
        exam          = "BARC Physics 2027"
        subj          = $subj
        type          = "MCQ"
        marks         = 3.0
        negMarks      = 1.0
        marksDisplay  = "+3.00 / -1.00"
        question      = $qBody
        options       = $options
        correctAnswer = $correctAnswer
        correctIndex  = $correctIndex
        solution      = "The officially verified correct answer for BARC Physics Question $n is ($correctAnswer)."
        difficulty    = if ($n -le 35) { "Moderate" } elseif ($n -le 75) { "Standard" } else { "Advanced" }
    }

    $questions += $qObj
}

Write-Host "Successfully parsed $($questions.Count) questions!" -ForegroundColor Green

# Build root dataset structure
$dataset = [PSCustomObject]@{
    examTitle        = "BARC Physics 2027 – Full-Length Model Examination"
    paperKey         = "barc-physics-2027"
    category         = "BARC Physics"
    durationMinutes  = 120
    totalQuestions   = 100
    maxMarks         = 300.0
    correctMark      = 3.0
    incorrectMark    = 1.0
    markingScheme    = "+3.00 for correct, -1.00 for incorrect, 0 for unattempted"
    language         = "English"
    sections         = @(
        [PSCustomObject]@{
            name  = "Physics (100 Questions)"
            start = 0
            count = 100
            marks = 3.0
            neg   = 1.0
        }
    )
    questions        = $questions
}

# Serialize to JSON with proper LaTeX escaping
$jsonText = $dataset | ConvertTo-Json -Depth 10

# Correct double-escaping produced by ConvertTo-Json
$jsonText = $jsonText -replace '\\\\\\\\([(\)\[\]])', '\\$1'
$latexPattern = 'frac|sqrt|dfrac|tfrac|cfrac|alpha|beta|gamma|delta|epsilon|varepsilon|zeta|eta|theta|vartheta|iota|kappa|lambda|mu|nu|xi|pi|varpi|rho|varrho|sigma|varsigma|tau|upsilon|phi|varphi|chi|psi|omega|Gamma|Delta|Theta|Lambda|Xi|Pi|Sigma|Upsilon|Phi|Psi|Omega|partial|nabla|infty|pm|mp|times|div|cdot|circ|bullet|leq|geq|neq|approx|equiv|sim|simeq|propto|left|right|langle|rangle|lvert|rvert|lVert|rVert|begin|end|text|mathrm|mathbf|mathit|mathcal|mathbb|vec|hat|tilde|bar|dot|ddot|int|iint|iiint|oint|sum|prod|lim|max|min|sup|inf|sin|cos|tan|cot|sec|csc|arcsin|arccos|arctan|exp|log|ln|det|tr|ker|dim|forall|exists|hbar|ell|quad|qquad|over|under|underbrace|overbrace|pmatrix|bmatrix|vmatrix|Vmatrix|matrix|cases|align|equation|gather|Re|Im|to|rightarrow|leftarrow|Rightarrow|Leftarrow|leftrightarrow|Leftrightarrow|uparrow|downarrow|oplus|otimes|odot|bra|ket|braket|not|setminus|subset|supset|cup|cap|in|notin|emptyset'
$jsonText = $jsonText -replace "\\\\\\\\($latexPattern)", '\\$1'
$jsonText = $jsonText -replace '\\\\\\\\([{}])', '\\$1'

# Write data/barc-physics-2027.json
[System.IO.File]::WriteAllText('data/barc-physics-2027.json', $jsonText, [System.Text.Encoding]::UTF8)
Write-Host "Wrote data/barc-physics-2027.json (size: $($jsonText.Length) chars)" -ForegroundColor Green

# Write js/barc-physics-2027.js
$jsText = "// BARC Physics 2027 Full-Length Examination Dataset (100 Questions)`nwindow.barcPhysics2027 = $jsonText;"
[System.IO.File]::WriteAllText('js/barc-physics-2027.js', $jsText, [System.Text.Encoding]::UTF8)
Write-Host "Wrote js/barc-physics-2027.js (size: $($jsText.Length) chars)" -ForegroundColor Green
