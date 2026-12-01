$ErrorActionPreference = 'Stop'
$jsonPath = 'c:\Users\munda\Desktop\physics academy antigravity\data\jest-physics-2027-paper1.json'
$dataset = Get-Content -Path $jsonPath -Raw -Encoding utf8 | ConvertFrom-Json

Write-Output "=== VALIDATING JEST PHYSICS 2027 DATASET ==="
Write-Output "Title: $($dataset.examTitle)"
Write-Output "Total Questions: $($dataset.totalQuestions) | Loaded: $($dataset.questions.Count) | RawMax: $($dataset.maxRawMarks) | FinalMax: $($dataset.maxMarks)"

$expectedKeys = @{
    1='B';  2='C';  3='A';  4='D';  5='B';
    6='C';  7='A';  8='D';  9='B';  10='C';
    11='B'; 12='D'; 13='A'; 14='C'; 15='B';
    16='D'; 17='A'; 18='C'; 19='B'; 20='D';
    21='A'; 22='C'; 23='B'; 24='D'; 25='A';
    26='C'; 27='B'; 28='D'; 29='A'; 30='C';
    31='B'; 32='D'; 33='A'; 34='C'; 35='B';
    36='D'; 37='A'; 38='C'; 39='B'; 40='D'
}

$errors = 0
if ($dataset.questions.Count -ne 40) { throw "Expected 40 questions, got $($dataset.questions.Count)" }

$seenNums = @{}
$partA = 0; $partB = 0; $partC = 0; $rawMax = 0.0
foreach ($q in $dataset.questions) {
    $n = [int]$q.number
    if ($seenNums.ContainsKey($n)) { throw "Duplicate question number Q$n" }
    $seenNums[$n] = $true
    $rawMax += [double]$q.marks

    if ($n -le 10) {
        $partA++
        if ($q.part -ne 'Part A' -or $q.marks -ne 1 -or $q.negMarks -ne 0.25) { throw "Q${n}: Part A marking mismatch" }
    } elseif ($n -le 30) {
        $partB++
        if ($q.part -ne 'Part B' -or $q.marks -ne 3 -or $q.negMarks -ne 0.75) { throw "Q${n}: Part B marking mismatch" }
    } else {
        $partC++
        if ($q.part -ne 'Part C' -or $q.marks -ne 5 -or $q.negMarks -ne 1.25) { throw "Q${n}: Part C marking mismatch" }
    }

    if ($q.options.Count -ne 4) { throw "Q${n}: expected 4 options, got $($q.options.Count)" }
    $expKey = $expectedKeys[$n]
    $expIdx = @('A','B','C','D').IndexOf($expKey)
    if ($q.correctAnswer -ne $expKey -or $q.correctIndex -ne $expIdx) {
        throw "Q${n}: key mismatch $($q.correctAnswer)/$($q.correctIndex) vs $expKey/$expIdx"
    }

    foreach ($s in (@($q.question) + $q.options)) {
        if ([string]::IsNullOrWhiteSpace($s)) { throw "Q${n}: empty string" }
        if ($s -match '\*\*|###|&#x20;|Correct option|\\_|^\([A-D]\)\s') {
            throw "Q${n}: uncleaned artifact in: $s"
        }
        $inOpen  = ([regex]::Matches($s, '\\\(')).Count
        $inClose = ([regex]::Matches($s, '\\\)')).Count
        $dpOpen  = ([regex]::Matches($s, '\\\[')).Count
        $dpClose = ([regex]::Matches($s, '\\\]')).Count
        if ($inOpen -ne $inClose -or $dpOpen -ne $dpClose) {
            throw "Q${n}: unbalanced delimiter in: $s"
        }
    }
}

for ($i = 1; $i -le 40; $i++) {
    if (-not $seenNums.ContainsKey($i)) { throw "Missing Q$i" }
}

if ($partA -ne 10 -or $partB -ne 20 -or $partC -ne 10 -or $rawMax -ne 120) {
    throw "Totals mismatch: A=$partA B=$partB C=$partC RawMax=$rawMax"
}

Write-Output "Part A=$partA (10), Part B=$partB (20), Part C=$partC (10), RawMax=$rawMax (120)"
Write-Output "SUCCESS: All 40 JEST questions (1..40), 160 options, marking rules, and answer keys validated 100%!"
