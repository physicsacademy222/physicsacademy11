$ErrorActionPreference = 'Stop'
$rootDir = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
$pubJson = Get-Content (Join-Path $rootDir 'data\gate-physics-2027-paper1.json') -Raw -Encoding UTF8 | ConvertFrom-Json
$keyJson = Get-Content (Join-Path $rootDir 'data\gate-physics-2027-paper1-keys.json') -Raw -Encoding UTF8 | ConvertFrom-Json

Write-Output '=== VALIDATING GATE PHYSICS 2027 ORIGINAL PRACTICE PAPER ==='

if ($pubJson.questions.Count -ne 65) { throw "Expected 65 questions, got $($pubJson.questions.Count)" }

$nums = @($pubJson.questions | ForEach-Object { $_.number })
for ($i = 0; $i -lt 65; $i++) {
  if ($nums[$i] -ne ($i + 1)) { throw "Question numbering mismatch at index $i : got $($nums[$i])" }
}

$totalMarks = 0
$gaMarks = 0
$phMarks = 0

foreach ($q in $pubJson.questions) {
  # Strictly enforce zero key / solution leakage in student-facing JSON
  foreach ($forbidden in @('correctIndex','correctIndices','correctAnswer','correctAnswerDisplay','numericValue','natRange','solution','explanation','hint')) {
    if ($q.PSObject.Properties.Name -contains $forbidden) {
      throw "SECURITY FAIL: Student file Q$($q.number) contains key/solution field '$forbidden'"
    }
  }

  $totalMarks += [double]$q.marks
  if ($q.section -eq 'General Aptitude') { $gaMarks += [double]$q.marks }
  elseif ($q.section -eq 'Physics') { $phMarks += [double]$q.marks }
  else { throw "Q$($q.number) unexpected section: $($q.section)" }

  if ($q.type -in @('MCQ','MSQ')) {
    if ($q.options.Count -ne 4) { throw "Q$($q.number) expected 4 options" }
    foreach ($opt in $q.options) {
      if ([string]::IsNullOrWhiteSpace($opt)) { throw "Q$($q.number) has blank option" }
    }
  }

  $kProp = $keyJson.keys.PSObject.Properties["$($q.number)"]
  if (-not $kProp) { throw "Missing answer key for Q$($q.number)" }
  $k = $kProp.Value
  if ($k.type -ne $q.type) { throw "Key type mismatch on Q$($q.number)" }
}

if ($gaMarks -ne 15 -or $phMarks -ne 85 -or $totalMarks -ne 100) {
  throw "Mark totals mismatch: GA=$gaMarks, Physics=$phMarks, Total=$totalMarks"
}

$mcqCnt = @($pubJson.questions | Where-Object { $_.type -eq 'MCQ' }).Count
$msqCnt = @($pubJson.questions | Where-Object { $_.type -eq 'MSQ' }).Count
$natCnt = @($pubJson.questions | Where-Object { $_.type -eq 'NAT' }).Count
Write-Output "GA=$gaMarks marks, Physics=$phMarks marks, Total=$totalMarks marks (MCQ=$mcqCnt, MSQ=$msqCnt, NAT=$natCnt)"
Write-Output 'SUCCESS: All 65 GATE questions, types, separated key vault, and totals validated 100%!'
