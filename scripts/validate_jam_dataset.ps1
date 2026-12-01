$ErrorActionPreference = 'Stop'
$jsonPath = 'c:\Users\munda\Desktop\physics academy antigravity\data\iit-jam-2027-paper1.json'
$dataset = Get-Content -Path $jsonPath -Raw -Encoding utf8 | ConvertFrom-Json

Write-Output "=== VALIDATING IIT JAM PHYSICS 2027 MODEL PAPER 1 ==="
if ($dataset.questions.Count -ne 60) { throw "Expected 60 questions, got $($dataset.questions.Count)" }

$seen = @{}
$secA = 0; $secB = 0; $secC = 0
$totA = 0; $totB = 0; $totC = 0

$expMcq = @{
    1='B';  2='C';  3='A';  4='D';  5='B';
    6='C';  7='D';  8='A';  9='C';  10='B';
    11='D'; 12='A'; 13='C'; 14='B'; 15='D';
    16='A'; 17='C'; 18='B'; 19='D'; 20='A';
    21='C'; 22='B'; 23='D'; 24='A'; 25='C';
    26='B'; 27='D'; 28='A'; 29='C'; 30='B'
}
$expMsq = @{
    31='A, C'; 32='A, C, D'; 33='B, C, D'; 34='A, B'; 35='B, C, D';
    36='A, B, D'; 37='A, C, D'; 38='A, C, D'; 39='A, C, D'; 40='D'
}
$expNat = @{
    41='170'; 42='9'; 43='125'; 44='12.5'; 45='36';
    46='30'; 47='4'; 48='400'; 49='2'; 50='2';
    51='0.25'; 52='6'; 53='600'; 54='30'; 55='81';
    56='2700'; 57='800'; 58='0.818'; 59='0.283'; 60='9.0'
}

foreach ($q in $dataset.questions) {
    $n = [int]$q.number
    if ($seen.ContainsKey($n)) { throw "Duplicate Q$n" }
    $seen[$n] = $true

    if ($n -le 30) {
        $secA++; $totA += $q.marks
        if ($q.type -ne 'MCQ' -or $q.options.Count -ne 4) { throw "Q${n} invalid MCQ" }
        $expM = if ($n -le 10) { 1 } else { 2 }
        $expThirds = if ($n -le 10) { 1 } else { 2 }
        if ($q.marks -ne $expM -or $q.negThirds -ne $expThirds) { throw "Q${n} marking mismatch" }
        if ($q.correctAnswer -ne $expMcq[$n]) { throw "Q${n} key mismatch" }
    } elseif ($n -le 40) {
        $secB++; $totB += $q.marks
        if ($q.type -ne 'MSQ' -or $q.options.Count -ne 4) { throw "Q${n} invalid MSQ" }
        if ($q.marks -ne 2 -or $q.negThirds -ne 0) { throw "Q${n} MSQ marking mismatch" }
        if ($q.correctAnswer -ne $expMsq[$n]) { throw "Q${n} MSQ key mismatch: $($q.correctAnswer)" }
    } else {
        $secC++; $totC += $q.marks
        if ($q.type -ne 'NAT' -or $q.options.Count -ne 0) { throw "Q${n} invalid NAT" }
        $expM = if ($n -le 50) { 1 } else { 2 }
        if ($q.marks -ne $expM -or $q.negThirds -ne 0) { throw "Q${n} NAT marking mismatch" }
        if ($q.correctAnswer -ne $expNat[$n]) { throw "Q${n} NAT key mismatch: $($q.correctAnswer)" }
    }

    foreach ($s in (@($q.question) + $q.options)) {
        if ([string]::IsNullOrWhiteSpace($s)) { throw "Q${n} empty field" }
        if ($s -match '\*\*|###|```|&#x20;|Correct option|Correct answer|\\_|^\([A-D]\)\s') {
            throw "Q${n} stray markdown/label in: $s"
        }
        $inOpen  = ([regex]::Matches($s, '\\\(')).Count
        $inClose = ([regex]::Matches($s, '\\\)')).Count
        $dpOpen  = ([regex]::Matches($s, '\\\[')).Count
        $dpClose = ([regex]::Matches($s, '\\\]')).Count
        if ($inOpen -ne $inClose -or $dpOpen -ne $dpClose) {
            throw "Q${n} unbalanced math delimiters in: $s"
        }
    }
}

for ($i = 1; $i -le 60; $i++) { if (-not $seen.ContainsKey($i)) { throw "Missing Q$i" } }
if ($secA -ne 30 -or $secB -ne 10 -or $secC -ne 20) { throw "Counts mismatch" }
if ($totA -ne 50 -or $totB -ne 20 -or $totC -ne 30) { throw "Totals mismatch: $totA / $totB / $totC" }

Write-Output "Section A=$secA ($totA marks), Section B=$secB ($totB marks), Section C=$secC ($totC marks), Total=$($totA+$totB+$totC)"
Write-Output "SUCCESS: All 60 IIT JAM questions, options, NAT keys, MSQ keys, and delimiters validated 100%!"
