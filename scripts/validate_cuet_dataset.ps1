$ErrorActionPreference = 'Stop'
$rootDir = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
$pubJson = Get-Content (Join-Path $rootDir 'data\cuet-pg-2027-mock1.json') -Raw -Encoding UTF8 | ConvertFrom-Json
$keyJson = Get-Content (Join-Path $rootDir 'data\cuet-pg-2027-mock1-keys.json') -Raw -Encoding UTF8 | ConvertFrom-Json

Write-Output '=== VALIDATING CUET PG PHYSICS 2027 MOCK TEST 1 ==='

if ($pubJson.questions.Count -ne 75) { throw "Expected 75 questions, got $($pubJson.questions.Count)" }
if ($pubJson.durationMinutes -ne 90 -or $pubJson.maxMarks -ne 300) { throw "Unexpected exam pattern" }

$ctrlRe = '[\x00-\x08\x0B\x0C\x0E-\x1F]'
$totalMarks = 0

for ($i = 0; $i -lt 75; $i++) {
  $q = $pubJson.questions[$i]
  if ($q.number -ne ($i + 1)) { throw "Question number mismatch at index $i : $($q.number)" }
  if ($q.questionId -ne "cuet-pg-2027-mock1-q$($i+1)") { throw "Bad questionId at Q$($i+1)" }

  foreach ($forbidden in @('correctIndex','correctOptionId','correctLabel','correctAnswer','justification','solution','explanation')) {
    if ($q.PSObject.Properties.Name -contains $forbidden) {
      throw "SECURITY FAIL: Student file Q$($q.number) exposes '$forbidden'"
    }
  }

  if ($q.question -match $ctrlRe) { throw "Control character found in Q$($q.number) stem" }
  if ($q.options.Count -ne 4 -or $q.optionIds.Count -ne 4) { throw "Q$($q.number) must have 4 options & optionIds" }
  $distinctOpts = @($q.options | Select-Object -Unique)
  if ($distinctOpts.Count -ne 4) { throw "Q$($q.number) has non-distinct options" }
  foreach ($opt in $q.options) {
    if ([string]::IsNullOrWhiteSpace($opt)) { throw "Q$($q.number) blank option" }
    if ($opt -match $ctrlRe) { throw "Control character found in Q$($q.number) option" }
  }

  $kProp = $keyJson.keys.PSObject.Properties[$q.questionId]
  if (-not $kProp) { throw "Missing key entry for $($q.questionId)" }
  $k = $kProp.Value
  if ($k.correctIndex -lt 0 -or $k.correctIndex -gt 3) { throw "Invalid correctIndex on Q$($q.number)" }
  if ($k.correctOptionId -ne $q.optionIds[$k.correctIndex]) { throw "OptionId link mismatch on Q$($q.number)" }
  if ([string]::IsNullOrWhiteSpace($k.justification)) { throw "Missing justification on Q$($q.number)" }
  if ($k.justification -match $ctrlRe) { throw "Control character found in Q$($q.number) justification" }

  $totalMarks += [int]$q.marks
}

if ($totalMarks -ne 300) { throw "Expected total 300 marks, got $totalMarks" }
Write-Output '75 MCQs, 300 Max Marks, 90 Mins, 0 control-char leaks, 0 exposed keys, 75 justified options.'
Write-Output 'SUCCESS: CUET PG Physics 2027 — Mock Test 1 validated 100%!'
