# fix_dataset.ps1 — Fix math escaping and option contamination in csir-net-2027-mock1.json
# Run from project root: powershell -File scripts/fix_dataset.ps1

$ErrorActionPreference = 'Stop'
Set-Location (Split-Path $MyInvocation.MyCommand.Path -Parent | Split-Path -Parent)

Write-Host "Loading dataset..." -ForegroundColor Cyan
$raw = [System.IO.File]::ReadAllText('data/csir-net-2027-mock1.json', [System.Text.Encoding]::UTF8)
$data = $raw | ConvertFrom-Json

# ─── Helper: fix LaTeX escaping in a string ──────────────────────────────────
# The dataset was produced by PowerShell ConvertTo-Json which double-escaped everything.
# In the JSON file, \\\\ becomes \\ in the parsed JS object at runtime.
# KaTeX needs bare \( \) \[ \] and single-backslash commands like \frac \sqrt etc.
# 
# Stored in JSON:  \\\\(   → parsed to JS string: \\(  → KaTeX sees \\( (WRONG, needs \()
# Stored in JSON:  \\(     → parsed to JS string: \(   → KaTeX sees \(  (CORRECT)
#
# Fix: in the JSON string values, replace patterns like \\frac with \frac etc.
# i.e. collapse double-escaped LaTeX commands back to single-escaped.
# We do this on the RAW JSON text so we can be precise.

function Fix-LatexEscaping {
    param([string]$text)

    # 1. Fix delimiters: \\\\( → \\( and \\\\[ → \\[ (in raw JSON: 4 slashes → 2 slashes)
    #    After JSON parse: \\( → \(  which KaTeX understands.
    #    We're working on the JSON string values (already within quotes).
    
    # In the raw JSON text:
    #   "\\\\(" means JSON string value is \\(  → JS runtime: \\( → KaTeX: WRONG
    #   "\\("   means JSON string value is \(   → JS runtime: \(  → KaTeX: CORRECT
    # So we need to halve the backslashes on the delimiter tokens.

    # Pattern: 4 backslashes + ( or ) or [ or ] → 2 backslashes + delimiter
    $text = $text -replace '\\\\\\\\([(\)\[\]])', '\\$1'
    
    # 2. Fix LaTeX commands: \\\\frac → \\frac, \\\\sqrt → \\sqrt, etc.
    #    In JSON: \\\\frac = 4 backslashes + frac → JS string: \\frac → KaTeX: WRONG (needs \frac)
    #    We want: \\frac = 2 backslashes + frac → JS string: \frac → KaTeX: CORRECT
    $latexCmds = @(
        'frac','sqrt','dfrac','tfrac','cfrac',
        'alpha','beta','gamma','delta','epsilon','varepsilon','zeta','eta','theta','vartheta',
        'iota','kappa','lambda','mu','nu','xi','pi','varpi','rho','varrho',
        'sigma','varsigma','tau','upsilon','phi','varphi','chi','psi','omega',
        'Gamma','Delta','Theta','Lambda','Xi','Pi','Sigma','Upsilon','Phi','Psi','Omega',
        'partial','nabla','infty','pm','mp','times','div','cdot','circ','bullet',
        'leq','geq','neq','approx','equiv','sim','simeq','propto',
        'left','right','langle','rangle','lvert','rvert','lVert','rVert',
        'begin','end','text','mathrm','mathbf','mathit','mathcal','mathbb','vec','hat','tilde','bar','dot','ddot',
        'int','iint','iiint','oint','sum','prod','lim','max','min','sup','inf',
        'sin','cos','tan','cot','sec','csc','arcsin','arccos','arctan',
        'exp','log','ln','det','tr','ker','dim',
        'forall','exists','in','notin','subset','supset','cup','cap','setminus','emptyset',
        'to','rightarrow','leftarrow','Rightarrow','Leftarrow','leftrightarrow','Leftrightarrow',
        'uparrow','downarrow','updownarrow',
        'oplus','otimes','odot','oslash',
        'hbar','ell','Re','Im','wp','mho',
        'quad','qquad',',',';','!',
        'over','under','underbrace','overbrace',
        'bra','ket','braket','langle','rangle',
        'pmatrix','bmatrix','vmatrix','Vmatrix','matrix',
        'cases','align','equation','gather',
        'dd','partial'
    )
    foreach ($cmd in $latexCmds) {
        # Replace \\\\cmd (4 backslashes) with \\cmd (2 backslashes) in JSON text
        # Careful: we do literal string replace
        $text = $text.Replace("\\\\\\\\$cmd", "\\\\$cmd")
    }
    
    # 3. Also fix \\\\{ and \\\\} → \\{ and \\} for escaped braces inside LaTeX
    $text = $text -replace '\\\\\\\\([{}])', '\\$1'
    
    return $text
}

# ─── Helper: clean contamination from option text ────────────────────────────
function Clean-Option {
    param([string]$opt)
    
    # Remove everything from first section-heading or instruction marker onwards
    $markers = @(
        "# PART ",
        "PART A",
        "PART B", 
        "PART C",
        "Questions \d+",
        "Each correct answer",
        "marks will be deducted",
        "GENERAL APTITUDE",
        "PHYSICAL SCIENCES",
        "ADVANCED PHYSICAL"
    )
    
    foreach ($marker in $markers) {
        $matchIdx = [regex]::Match($opt, $marker).Index
        if ($matchIdx -ge 0 -and [regex]::IsMatch($opt, $marker)) {
            # Find position and trim there
            $pos = [regex]::Match($opt, $marker).Index
            if ($pos -gt 0) {
                $opt = $opt.Substring(0, $pos)
            }
        }
    }
    
    # Trim whitespace and markdown noise
    $opt = $opt.Trim()
    $opt = $opt -replace '^\*+\s*', ''
    $opt = $opt -replace '\s*\*+$', ''
    $opt = $opt.Trim()
    
    return $opt
}

# ─── Helper: clean general markdown noise from text ──────────────────────────
function Clean-Markdown {
    param([string]$text)
    
    # Remove ### ** headings but preserve content (not question content, only stray headings)
    $text = $text -replace '(?m)^#{1,6}\s+\*{0,3}', ''
    $text = $text -replace '(?m)^#{1,6}\s+', ''
    
    # Remove bold/italic markdown around non-math content (careful not to strip * in math)
    # Only remove asterisks that are formatting (double/triple), not multiplication
    # Strategy: remove ** or *** that are not surrounded by digits/math
    $text = $text -replace '\*{3}([^*]+)\*{3}', '$1'
    $text = $text -replace '\*{2}([^*]+)\*{2}', '$1'
    
    # Remove backtick code formatting
    $text = $text -replace '`{3}[^`]*`{3}', ''
    $text = $text -replace '`([^`]+)`', '$1'
    
    # Remove horizontal rules
    $text = $text -replace '(?m)^-{3,}\s*$', ''
    $text = $text -replace '(?m)^\*{3,}\s*$', ''
    
    # Clean up excessive blank lines (keep max 1)
    $text = $text -replace '\n{3,}', "`n`n"
    
    # Trim
    $text = $text.Trim()
    
    return $text
}

# ─── Process each question ────────────────────────────────────────────────────
Write-Host "Processing $($data.questions.Count) questions..." -ForegroundColor Cyan

$fixedCount = 0
foreach ($q in $data.questions) {
    $changed = $false
    
    # Clean question text
    $cleanQ = Clean-Markdown $q.question
    if ($cleanQ -ne $q.question) {
        $q.question = $cleanQ
        $changed = $true
    }
    
    # Clean each option
    for ($i = 0; $i -lt $q.options.Count; $i++) {
        $cleanOpt = Clean-Option (Clean-Markdown $q.options[$i])
        if ($cleanOpt -ne $q.options[$i]) {
            Write-Host "  Q$($q.number) Option $('ABCD'[$i]): truncated contamination" -ForegroundColor Yellow
            $q.options[$i] = $cleanOpt
            $changed = $true
        }
    }
    
    if ($changed) { $fixedCount++ }
}

Write-Host "Questions with content fixes: $fixedCount" -ForegroundColor Green

# ─── Serialize back to JSON (with proper single-level LaTeX escaping) ─────────
Write-Host "Serializing to JSON..." -ForegroundColor Cyan

# ConvertTo-Json with depth to preserve structure
$newJson = $data | ConvertTo-Json -Depth 10 -Compress:$false

# Now fix the double-escaping that ConvertTo-Json introduces
# After ConvertTo-Json: \frac becomes \\frac (correct for JSON), 
# \( becomes \\( (correct), etc.
# The issue is ConvertTo-Json on a string that already had \\frac 
# will produce \\\\frac (double-escaped). 
# Since our $data object already has clean strings (after Clean-Option removed garbage),
# and the original strings in $data.questions[*].question already have \\( etc.
# (because they were loaded from a JSON that stored \\( as the two-char sequence),
# ConvertTo-Json will see \( at runtime and serialize to \\( in JSON — which is correct!
# 
# Wait — let's think carefully:
# Original JSON file had: "\\\\(" in it = 4 chars: \ \ ( 
# When parsed: JSON "\\\\(" → JS string "\\(" (2 chars: backslash + paren)
# PowerShell ConvertFrom-Json does same: "\\\\(" → PS string "\\(" (backslash + paren)
# When we re-serialize with ConvertTo-Json: "\\(" → JSON "\\\\(" again (double-escape!)
# So the new file will have same double-escaping. 
# 
# To fix: before writing, we need to halve the backslashes in delimiter patterns.
# We'll do string replacement on the generated JSON text.

Write-Host "Fixing LaTeX escaping in JSON output..." -ForegroundColor Cyan

# In the JSON output, \\\\( means the JSON value is \\( which at runtime is \\(
# We want JSON value \( which at runtime is \( for KaTeX
# So in the JSON text: replace \\\\( with \\( (halve the backslashes on delimiters)
# This is a 4-char sequence (\ \ \ \ () → 2-char sequence (\ \ ()... no wait:
# In the generated JSON text file:
#   "\\\\("   = 5 chars: " \ \ \ \ (  " ... hmm let me count
#   JSON spec: each \ in a string is written as \\ 
#   So \\( in the runtime string = \\\\( in the JSON text file (4 backslash chars in file)

# Replace in JSON text: 4 consecutive backslashes followed by delimiter → 2 backslashes + delimiter
$newJson = $newJson -replace '\\\\\\\\([(\)\[\]])', '\\$1'

# Also fix double-escaped LaTeX commands
# In file: \\\\frac = 4 backslashes → runtime \\frac (wrong, need \frac)
# Fix: → \\frac = 2 backslashes → runtime \frac (correct)
$latexPattern = 'frac|sqrt|dfrac|tfrac|cfrac|alpha|beta|gamma|delta|epsilon|varepsilon|zeta|eta|theta|vartheta|iota|kappa|lambda|mu|nu|xi|pi|varpi|rho|varrho|sigma|varsigma|tau|upsilon|phi|varphi|chi|psi|omega|Gamma|Delta|Theta|Lambda|Xi|Pi|Sigma|Upsilon|Phi|Psi|Omega|partial|nabla|infty|pm|mp|times|div|cdot|circ|bullet|leq|geq|neq|approx|equiv|sim|simeq|propto|left|right|langle|rangle|lvert|rvert|lVert|rVert|begin|end|text|mathrm|mathbf|mathit|mathcal|mathbb|vec|hat|tilde|bar|dot|ddot|int|iint|iiint|oint|sum|prod|lim|max|min|sup|inf|sin|cos|tan|cot|sec|csc|arcsin|arccos|arctan|exp|log|ln|det|tr|ker|dim|forall|exists|hbar|ell|quad|qquad|over|under|underbrace|overbrace|pmatrix|bmatrix|vmatrix|Vmatrix|matrix|cases|align|equation|gather|Re|Im|to|rightarrow|leftarrow|Rightarrow|Leftarrow|leftrightarrow|Leftrightarrow|uparrow|downarrow|oplus|otimes'

$newJson = $newJson -replace "\\\\\\\\($latexPattern)", '\\$1'

# Fix escaped braces too: \\\\{ → \\{  and \\\\} → \\}
$newJson = $newJson -replace '\\\\\\\\([{}])', '\\$1'

# Write JSON
[System.IO.File]::WriteAllText('data/csir-net-2027-mock1.json', $newJson, [System.Text.Encoding]::UTF8)
Write-Host "JSON file written." -ForegroundColor Green

# ─── Generate JS wrapper ──────────────────────────────────────────────────────
$jsContent = "// CSIR NET Physical Sciences 2027 – Advanced Mock Test 01 Dataset`nwindow.csirNet2027Mock1 = $newJson;"
[System.IO.File]::WriteAllText('js/csir-net-2027-mock1.js', $jsContent, [System.Text.Encoding]::UTF8)
Write-Host "JS file written." -ForegroundColor Green

Write-Host ""
Write-Host "Done! Verifying..." -ForegroundColor Cyan

# Quick verification
$verify = Get-Content 'data/csir-net-2027-mock1.json' -Raw | ConvertFrom-Json
Write-Host "Questions: $($verify.questions.Count)"
$q7v = $verify.questions | Where-Object { $_.number -eq 7 }
Write-Host "Q7 opt A: $($q7v.options[0])"
$q45v = $verify.questions | Where-Object { $_.number -eq 45 }
Write-Host "Q45 opt D: $($q45v.options[3].Substring(0, [Math]::Min(50, $q45v.options[3].Length)))"
$q20v = $verify.questions | Where-Object { $_.number -eq 20 }
Write-Host "Q20 opt D: $($q20v.options[3].Substring(0, [Math]::Min(50, $q20v.options[3].Length)))"
