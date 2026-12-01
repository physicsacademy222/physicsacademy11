$ErrorActionPreference = 'Stop'
$jsonPath = 'c:\Users\munda\Desktop\physics academy antigravity\data\tifr-physics-2027-paper1.json'
$dataset = Get-Content -Path $jsonPath -Raw -Encoding utf8 | ConvertFrom-Json

Write-Output "=== VALIDATING TIFR PHYSICS 2027 MODEL PAPER 1 ==="
Write-Output "Title: $($dataset.examTitle)"
Write-Output "Total Questions: $($dataset.totalQuestions) | Loaded: $($dataset.questions.Count) | Max Marks: $($dataset.maxMarks)"

$expectedKeys = @{
    1='B';  2='D';  3='A';  4='C';  5='B';
    6='D';  7='A';  8='C';  9='D';  10='B';
    11='A'; 12='C'; 13='B'; 14='D'; 15='A';
    16='C'; 17='B'; 18='D'; 19='A'; 20='C';
    21='B'; 22='D'; 23='A'; 24='C'; 25='B';
    26='D'; 27='A'; 28='C'; 29='B'; 30='D';
    31='A'; 32='C'; 33='B'; 34='D'; 35='A';
    36='C'; 37='B'; 38='D'; 39='A'; 40='C'
}

$errors = 0
if ($dataset.questions.Count -ne 40) { Write-Error "Expected 40 questions, got $($dataset.questions.Count)"; $errors++ }

$partACount = 0; $partBCount = 0; $calcMax = 0
foreach ($q in $dataset.questions) {
    $n = $q.number
    $calcMax += $q.marks
    if ($n -le 25) {
        $partACount++
        if ($q.part -ne 'Part A' -or $q.marks -ne 3 -or $q.negMarks -ne 1) { Write-Error "Q$n Part A schema mismatch"; $errors++ }
    } else {
        $partBCount++
        if ($q.part -ne 'Part B' -or $q.marks -ne 5 -or $q.negMarks -ne 1) { Write-Error "Q$n Part B schema mismatch"; $errors++ }
    }
    if ($q.options.Count -ne 4) { Write-Error "Q$n has $($q.options.Count) options"; $errors++ }
    $expKey = $expectedKeys[$n]
    $expIdx = @('A','B','C','D').IndexOf($expKey)
    if ($q.correctAnswer -ne $expKey -or $q.correctIndex -ne $expIdx) {
        Write-Error "Q$n answer mismatch: $($q.correctAnswer)/$($q.correctIndex) vs $expKey/$expIdx"
        $errors++
    }

    $allStrings = @($q.question) + $q.options
    foreach ($s in $allStrings) {
        if ([string]::IsNullOrWhiteSpace($s)) { Write-Error "Q$n has empty text"; $errors++ }
        if ($s -match '\*\*|###|&#x20;|Correct option|\\_|\\\\\\') {
            Write-Error "Q$n has uncleaned markdown/entity artifact in: $s"
            $errors++
        }
        # Check balanced \( \) and \[ \]
        $inOpen  = ([regex]::Matches($s, '\\\(')).Count
        $inClose = ([regex]::Matches($s, '\\\)')).Count
        $dpOpen  = ([regex]::Matches($s, '\\\[')).Count
        $dpClose = ([regex]::Matches($s, '\\\]')).Count
        if ($inOpen -ne $inClose -or $dpOpen -ne $dpClose) {
            Write-Error "Q$n unbalanced math delimiter in: $s"
            $errors++
        }
    }
}

Write-Output "Part A Count: $partACount (Expected 25) | Part B Count: $partBCount (Expected 15) | CalcMax: $calcMax (Expected 150)"
if ($partACount -ne 25 -or $partBCount -ne 15 -or $calcMax -ne 150) { $errors++ }
if ($errors -eq 0) {
    Write-Output "SUCCESS: All 40 questions, 160 options, answer keys, and math delimiters validated cleanly!"
} else {
    throw "Validation failed with $errors error(s)"
}
