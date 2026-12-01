$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
Write-Output '=== VALIDATING SET PHYSICS 2027 ==='

$pubPath = Join-Path $root 'data\set-physics-2027.json'
$keysPath = Join-Path $root 'data\set-physics-2027-keys.json'
$pubJsPath = Join-Path $root 'js\set-physics-2027.js'

if (-not (Test-Path $pubPath) -or -not (Test-Path $keysPath) -or -not (Test-Path $pubJsPath)) {
  throw 'Missing SET Physics 2027 dataset files.'
}

$pubRaw = Get-Content -Path $pubPath -Raw -Encoding UTF8
$pub = $pubRaw | ConvertFrom-Json
$keysObj = (Get-Content -Path $keysPath -Raw -Encoding UTF8 | ConvertFrom-Json).keys

if ($pub.examTitle -ne 'SET Physics 2027') { throw "Unexpected examTitle: $($pub.examTitle)" }
if ($pubRaw -match 'Mock Test|Model Paper|Practice Paper') { throw 'Forbidden label found in public dataset.' }
if ($pub.totalQuestions -ne 100 -or $pub.questions.Count -ne 100) { throw "Expected 100 questions, got $($pub.questions.Count)" }
if ($pub.maxMarks -ne 400 -or $pub.correctMark -ne 4 -or $pub.incorrectMark -ne 1) { throw 'Invalid marking configuration.' }

if ($pubRaw -match '"correctIndex"|"correctOptionId"|"correctLabel"|"answerText"|"justification"') {
  throw 'SECURITY FAILURE: Answer key field exposed inside public student dataset!'
}

$ctrlRe = [regex]'[\x00-\x08\x0B\x0C\x0E-\x1F]'
$partACount = 0
$partBCount = 0

for ($i = 0; $i -lt 100; $i++) {
  $q = $pub.questions[$i]
  $expNum = $i + 1
  if ([int]$q.number -ne $expNum) { throw "Number mismatch at index $i`: $($q.number)" }
  if ($expNum -le 50) {
    if ($q.part -ne 'Part A') { throw "Q$expNum must belong to Part A" }
    $partACount++
  } else {
    if ($q.part -ne 'Part B') { throw "Q$expNum must belong to Part B" }
    $partBCount++
  }
  if ($q.options.Count -ne 4) { throw "Q$expNum must have 4 options" }
  if ($ctrlRe.IsMatch($q.question)) { throw "Control char leak in Q$expNum stem" }
  foreach ($opt in $q.options) {
    if ([string]::IsNullOrWhiteSpace($opt)) { throw "Empty option on Q$expNum" }
    if ($ctrlRe.IsMatch($opt)) { throw "Control char leak in Q$expNum option" }
  }
  $k = $keysObj.($q.questionId)
  if ($null -eq $k) { throw "Missing isolated key for $($q.questionId)" }
  if ($k.correctOptionId -ne $q.optionIds[$k.correctIndex]) { throw "OptionId mismatch on Q$expNum" }
}

if ($partACount -ne 50 -or $partBCount -ne 50) { throw "Invalid split: Part A=$partACount, Part B=$partBCount" }
Write-Output "Validated '$($pub.examTitle)': 100 MCQs (Part A=$partACount, Part B=$partBCount), MaxMarks=$($pub.maxMarks), +$($pub.correctMark)/-$($pub.incorrectMark), 0 exposed keys, 0 control-char leaks."
Write-Output 'SUCCESS: SET Physics 2027 dataset validated 100%!'
