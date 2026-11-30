$jsonPath = 'c:\Users\munda\Desktop\physics academy antigravity\data\csir-net-2027-mock1.json'
$rawJson = Get-Content -Path $jsonPath -Raw -Encoding utf8
$dataset = $rawJson | ConvertFrom-Json

Write-Output "=== VALIDATING CSIR NET 2027 MOCK 01 DATASET ==="
Write-Output "Title: $($dataset.examTitle)"
Write-Output "Paper Key: $($dataset.paperKey)"
Write-Output "Total Questions: $($dataset.totalQuestions)"
Write-Output "Max Marks: $($dataset.maxMarks)"
Write-Output "Duration: $($dataset.durationMinutes) min"

$expectedKeys = @{
    1="C"; 2="C"; 3="B"; 4="C"; 5="B";
    6="B"; 7="B"; 8="B"; 9="B"; 10="B";
    11="B"; 12="B"; 13="B"; 14="B"; 15="B";
    16="C"; 17="B"; 18="C"; 19="C"; 20="C";
    21="C"; 22="B"; 23="C"; 24="B"; 25="B";
    26="B"; 27="C"; 28="D"; 29="B"; 30="B";
    31="B"; 32="C"; 33="B"; 34="B"; 35="B";
    36="B"; 37="B"; 38="B"; 39="B"; 40="B";
    41="C"; 42="B"; 43="B"; 44="B"; 45="B";
    46="B"; 47="A"; 48="B"; 49="A"; 50="C";
    51="A"; 52="B"; 53="A"; 54="B"; 55="B";
    56="B"; 57="B"; 58="B"; 59="A"; 60="B";
    61="A"; 62="B"; 63="B"; 64="A"; 65="C";
    66="B"; 67="A"; 68="A"; 69="B"; 70="B";
    71="A"; 72="C"; 73="C"; 74="A"; 75="B"
}

$errorCount = 0
$warnCount = 0

if ($dataset.questions.Count -ne 75) {
    Write-Error "Questions count is $($dataset.questions.Count), expected 75"
    $errorCount++
}

$totalCalculatedMarks = 0.0

foreach ($q in $dataset.questions) {
    $num = $q.number
    $totalCalculatedMarks += $q.marks

    # Check 4 options
    if ($q.options.Count -ne 4) {
        Write-Error "Q$num has $($q.options.Count) options instead of 4"
        $errorCount++
    }
    for ($i = 0; $i -lt 4; $i++) {
        if ([string]::IsNullOrWhiteSpace($q.options[$i])) {
            Write-Error "Q$num option $i is empty!"
            $errorCount++
        }
        if ($q.options[$i] -match '\*\*') {
            Write-Warning "Q$num option $i contains markdown asterisks: $($q.options[$i])"
            $warnCount++
        }
    }

    # Check question text
    if ([string]::IsNullOrWhiteSpace($q.question)) {
        Write-Error "Q$num question text is empty!"
        $errorCount++
    }
    if ($q.question -match '\*\*') {
        Write-Warning "Q$num question text contains markdown asterisks: $($q.question.Substring(0, [Math]::Min(50, $q.question.Length)))"
        $warnCount++
    }
    if ($q.question -match '###') {
        Write-Warning "Q$num question text contains markdown heading hashes '###'"
        $warnCount++
    }

    # Check answer key mapping
    $expKey = $expectedKeys[$num]
    if ($q.correctAnswer -ne $expKey) {
        Write-Error "Q$num correct answer is $($q.correctAnswer), expected $expKey"
        $errorCount++
    }
    $expIdx = switch ($expKey) { "A"{0} "B"{1} "C"{2} "D"{3} }
    if ($q.correctIndex -ne $expIdx) {
        Write-Error "Q$num correctIndex is $($q.correctIndex), expected $expIdx"
        $errorCount++
    }

    # Check sections & marks
    if ($num -le 20) {
        if ($q.part -ne "Part A" -or $q.marks -ne 2.0 -or $q.negMarks -ne 0.5) {
            Write-Error "Q$num Part A marking mismatch: marks=$($q.marks), negMarks=$($q.negMarks)"
            $errorCount++
        }
    } elseif ($num -le 45) {
        if ($q.part -ne "Part B" -or $q.marks -ne 3.5 -or $q.negMarks -ne 0.875) {
            Write-Error "Q$num Part B marking mismatch: marks=$($q.marks), negMarks=$($q.negMarks)"
            $errorCount++
        }
    } else {
        if ($q.part -ne "Part C" -or $q.marks -ne 5.0 -or $q.negMarks -ne 1.25) {
            Write-Error "Q$num Part C marking mismatch: marks=$($q.marks), negMarks=$($q.negMarks)"
            $errorCount++
        }
    }
}

Write-Output "Total Calculated Marks: $totalCalculatedMarks (Expected: 277.5)"
if ($totalCalculatedMarks -ne 277.5) {
    Write-Error "Total marks $totalCalculatedMarks does not equal 277.5"
    $errorCount++
}

Write-Output "=== VALIDATION SUMMARY ==="
Write-Output "Errors: $errorCount, Warnings: $warnCount"
if ($errorCount -eq 0 -and $warnCount -eq 0) {
    Write-Output "ALL 75 QUESTIONS, 300 OPTIONS, MARKING SCHEME AND ANSWER KEYS VALIDATED WITH 100% SUCCESS!"
    Write-Output "`n--- SAMPLE QUESTIONS AUDIT ---"
    foreach ($n in @(1, 21, 46, 74, 75)) {
        $q = $dataset.questions | Where-Object { $_.number -eq $n }
        Write-Output "Q$($q.number) [$($q.part) +$($q.marks)/-$($q.negMarks)]"
        Write-Output "Question: $($q.question)"
        Write-Output "Options:"
        Write-Output "  (A) $($q.options[0])"
        Write-Output "  (B) $($q.options[1])"
        Write-Output "  (C) $($q.options[2])"
        Write-Output "  (D) $($q.options[3])"
        Write-Output "Correct Answer: $($q.correctAnswer) (Index: $($q.correctIndex))`n"
    }
}
