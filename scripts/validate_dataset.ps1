<#
.SYNOPSIS
    Physics Academy - Reusable Question Dataset JSON Validator
.DESCRIPTION
    Validates any Physics Academy question dataset (CSIR NET, GATE, JEST, TIFR, BARC, etc.)
    for strict JSON compliance, schema structure, MCQ options, correct answers, and LaTeX syntax.
.PARAMETER Path
    Path to the JSON file to validate (e.g. data/csir-net-2026.json).
.EXAMPLE
    powershell -ExecutionPolicy Bypass -File scripts/validate_dataset.ps1 -Path data/csir-net-2026.json
#>

param(
    [Parameter(Mandatory = $false)]
    [string]$Path = "data/csir-net-2026.json"
)

$resolvedPath = Resolve-Path $Path -ErrorAction SilentlyContinue
if (-not $resolvedPath -or -not (Test-Path $resolvedPath)) {
    Write-Host "[ERROR] File not found: $Path" -ForegroundColor Red
    exit 1
}

Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "   PHYSICS ACADEMY — QUESTION DATASET VALIDATOR" -ForegroundColor Cyan
Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "File to validate: $resolvedPath"

$errors = @()
$warnings = @()

# 1. Read raw text
try {
    $rawText = [System.IO.File]::ReadAllText($resolvedPath, [System.Text.Encoding]::UTF8)
    Write-Host "[PASS] Read file successfully ($($rawText.Length) bytes)." -ForegroundColor Green
} catch {
    Write-Host "[FAIL] Unable to read file as UTF-8: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

# 2. Check for invalid unescaped backslashes in raw JSON
# In valid JSON, any backslash inside string literals MUST be followed by ", \, /, b, f, n, r, t, or uXXXX
$invalidEscapeMatches = [regex]::Matches($rawText, '(?<!\\)\\(?!["\\/bfnrtu])')
if ($invalidEscapeMatches.Count -gt 0) {
    $errSample = $invalidEscapeMatches[0]
    $pos = $errSample.Index
    $sampleSnippet = $rawText.Substring([Math]::Max(0, $pos - 30), [Math]::Min(60, $rawText.Length - $pos))
    $errors += "Found $($invalidEscapeMatches.Count) unescaped backslash characters in raw JSON. Sample at pos ${pos}: '$sampleSnippet'"
} else {
    Write-Host "[PASS] No raw unescaped JSON backslashes detected." -ForegroundColor Green
}

# 3. Strict JSON parse
$data = $null
try {
    $data = $rawText | ConvertFrom-Json
    Write-Host "[PASS] Strict JSON parsing succeeded." -ForegroundColor Green
} catch {
    $errors += "JSON Parse Exception: $($_.Exception.Message)"
    Write-Host "[FAIL] $($errors[-1])" -ForegroundColor Red
    exit 1
}

# 4. Check Exam Metadata
if (-not $data.exam) {
    $errors += "Missing root 'exam' metadata object."
} else {
    Write-Host "[PASS] Exam: '$($data.exam.name)' ($($data.exam.year), $($data.exam.session))" -ForegroundColor Green
}

# 5. Check Questions Array
if (-not $data.questions -or $data.questions.Count -eq 0) {
    $errors += "Root 'questions' array is missing or empty."
    Write-Host "[FAIL] $($errors[-1])" -ForegroundColor Red
    exit 1
}

$totalQ = $data.questions.Count
Write-Host "[PASS] Found $totalQ questions in dataset." -ForegroundColor Green

# 6. Detailed audit of each question
$seenNumbers = @{}
$partCounts = @{ 'A' = 0; 'B' = 0; 'C' = 0 }

for ($i = 0; $i -lt $totalQ; $i++) {
    $q = $data.questions[$i]
    $num = $q.number

    # Question number checks
    if ($null -eq $num -or $num -le 0) {
        $errors += "Index ${i}: Invalid question number: '$num'"
    } elseif ($seenNumbers.ContainsKey($num)) {
        $errors += "Duplicate question number: $num"
    } else {
        $seenNumbers[$num] = $i
    }

    # Part check
    if ($q.part -match '^[ABC]$') {
        $partCounts[$q.part]++
    } else {
        $errors += "Q${num}: Invalid part '$($q.part)'. Expected 'A', 'B', or 'C'."
    }

    # Required text fields
    if ([string]::IsNullOrWhiteSpace($q.question)) {
        $errors += "Q${num}: Question statement is empty."
    }
    if ([string]::IsNullOrWhiteSpace($q.subject)) {
        $warnings += "Q${num}: Subject is missing."
    }
    if ([string]::IsNullOrWhiteSpace($q.solution)) {
        $errors += "Q${num}: Solution text is empty."
    }

    # Options check
    if (-not $q.options) {
        $errors += "Q${num}: 'options' object is missing."
    } else {
        foreach ($optKey in @('A', 'B', 'C', 'D')) {
            $optVal = $q.options.$optKey
            if ([string]::IsNullOrWhiteSpace($optVal)) {
                $errors += "Q${num}: Option $optKey is empty."
            }
        }
    }

    # Correct Option check
    if (-not $q.dropped) {
        if ($q.correctOption -notmatch '^[ABCD]$') {
            $warnings += "Q${num}: correctOption is '$($q.correctOption)'. Expected 'A', 'B', 'C', or 'D'."
        }
    } else {
        if ($q.correctOption -ne 'Dropped' -and $q.correctOption -notmatch '^[ABCD]$') {
            $warnings += "Q${num}: Dropped question correctOption is '$($q.correctOption)'."
        }
    }

    # LaTeX delimiter parity check
    $fullText = "$($q.question) $($q.options.A) $($q.options.B) $($q.options.C) $($q.options.D) $($q.solution)"
    
    $openDisplay = ([regex]::Matches($fullText, '(?<!\\)\\\[')).Count
    $closeDisplay = ([regex]::Matches($fullText, '(?<!\\)\\\]')).Count
    if ($openDisplay -ne $closeDisplay) {
        $warnings += "Q${num}: Mismatched display math brackets: $openDisplay '\[' vs $closeDisplay '\]'"
    }

    $openInline = ([regex]::Matches($fullText, '(?<!\\)\\\(')).Count
    $closeInline = ([regex]::Matches($fullText, '(?<!\\)\\\)')).Count
    if ($openInline -ne $closeInline) {
        $warnings += "Q${num}: Mismatched inline math parens: $openInline '\(' vs $closeInline '\)'"
    }
}

# Check Sequential numbering
for ($n = 1; $n -le $totalQ; $n++) {
    if (-not $seenNumbers.ContainsKey($n)) {
        $errors += "Missing question number in sequence: $n"
    }
}

Write-Host "----------------------------------------------------------"
Write-Host "Parts breakdown: Part A=$($partCounts['A']), Part B=$($partCounts['B']), Part C=$($partCounts['C'])"

if ($warnings.Count -gt 0) {
    Write-Host "[WARNINGS] Found $($warnings.Count) warning(s):" -ForegroundColor Yellow
    $warnings | Select-Object -First 5 | ForEach-Object { Write-Host "   - $_" -ForegroundColor Yellow }
    if ($warnings.Count -gt 5) {
        Write-Host "   ... and $($warnings.Count - 5) more warnings." -ForegroundColor Yellow
    }
}

if ($errors.Count -gt 0) {
    Write-Host "==========================================================" -ForegroundColor Red
    Write-Host "[FAILED] Found $($errors.Count) error(s):" -ForegroundColor Red
    $errors | ForEach-Object { Write-Host "   - $_" -ForegroundColor Red }
    Write-Host "==========================================================" -ForegroundColor Red
    exit 1
} else {
    Write-Host "==========================================================" -ForegroundColor Green
    Write-Host "[SUCCESS] Dataset passed all validation checks! (0 errors)" -ForegroundColor Green
    Write-Host "==========================================================" -ForegroundColor Green
    exit 0
}
