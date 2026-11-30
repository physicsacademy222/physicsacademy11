$rawContent = Get-Content -Path 'C:\Users\munda\.gemini\antigravity\brain\368b7520-3aba-48b7-ac55-f13c0f640d04\scratch\user_prompt_mock1.txt' -Raw -Encoding utf8

# Official Answer Key provided by user
$answerKeyMap = @{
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

# Helper function to clean text while preserving math:
function Clean-Text($str) {
    if (-not $str) { return "" }
    $s = $str -replace '&#x20;', ' '
    $s = $s -replace '\*\*', ''
    $s = $s.Replace('\_', '_')
    $s = $s -replace '\\\s*(\r?\n)', '$1'
    $s = $s.Trim()
    return $s
}

$questionsList = @()
$missingList = @()

for ($qNum = 1; $qNum -le 75; $qNum++) {
    $qHead = "### **Qst $qNum."
    $nextHead = if ($qNum -lt 75) { "### **Qst $($qNum + 1)." } else { "</USER_REQUEST>" }

    $posStart = $rawContent.IndexOf($qHead)
    if ($posStart -lt 0) {
        $qHead = "Qst $qNum."
        $posStart = $rawContent.IndexOf($qHead)
    }

    if ($posStart -lt 0) {
        $missingList += "Qst $qNum (header not found)"
        continue
    }

    $posEnd = $rawContent.IndexOf($nextHead, $posStart)
    if ($posEnd -lt 0) {
        if ($qNum -eq 75) {
            $posEnd = $rawContent.Length
        } else {
            $missingList += "Qst $qNum (end boundary not found)"
            continue
        }
    }

    $block = $rawContent.Substring($posStart, ($posEnd - $posStart))

    # Match (A), (B), (C), (D) on their own lines or start of line
    $matchA = [regex]::Match($block, '(?m)^\s*\(A\)')
    $matchB = [regex]::Match($block, '(?m)^\s*\(B\)')
    $matchC = [regex]::Match($block, '(?m)^\s*\(C\)')
    $matchD = [regex]::Match($block, '(?m)^\s*\(D\)')

    if (-not ($matchA.Success -and $matchB.Success -and $matchC.Success -and $matchD.Success)) {
        # Fallback to any (A), (B), (C), (D)
        $matchA = [regex]::Match($block, '\(A\)\s*')
        $matchB = [regex]::Match($block, '\(B\)\s*')
        $matchC = [regex]::Match($block, '\(C\)\s*')
        $matchD = [regex]::Match($block, '\(D\)\s*')
    }

    if (-not ($matchA.Success -and $matchB.Success -and $matchC.Success -and $matchD.Success)) {
        $missingList += "Qst $qNum (options not matched)"
        continue
    }

    $posA = $matchA.Index
    $posB = $matchB.Index
    $posC = $matchC.Index
    $posD = $matchD.Index

    # Question text is from after header to posA
    $qHeadMatch = [regex]::Match($block, '^(?:### \*\*|)?Qst\s+\d+\.\s*')
    $headerLen = if ($qHeadMatch.Success) { $qHeadMatch.Length } else { 0 }
    
    $rawQ = $block.Substring($headerLen, ($posA - $headerLen))
    $rawA = $block.Substring($posA, ($posB - $posA)) -replace '^\s*\(A\)\s*', ''
    $rawB = $block.Substring($posB, ($posC - $posB)) -replace '^\s*\(B\)\s*', ''
    $rawC = $block.Substring($posC, ($posD - $posC)) -replace '^\s*\(C\)\s*', ''
    $rawD = $block.Substring($posD) -replace '^\s*\(D\)\s*', ''

    $cleanQ = Clean-Text $rawQ
    $cleanA = Clean-Text $rawA
    $cleanB = Clean-Text $rawB
    $cleanC = Clean-Text $rawC
    $cleanD = Clean-Text $rawD

    # Section / Subject / Marks mapping
    $part = ""
    $subj = ""
    $marks = 0.0
    $negMarks = 0.0
    $marksDisplay = ""

    if ($qNum -le 20) {
        $part = "Part A"
        $subj = "General Aptitude"
        $marks = 2.0
        $negMarks = 0.5
        $marksDisplay = "+2.00 / -0.50"
    } elseif ($qNum -le 45) {
        $part = "Part B"
        $subj = "Core Physical Sciences"
        $marks = 3.5
        $negMarks = 0.875
        $marksDisplay = "+3.50 / -0.875"
    } else {
        $part = "Part C"
        $subj = "Advanced Physical Sciences"
        $marks = 5.0
        $negMarks = 1.25
        $marksDisplay = "+5.00 / -1.25"
    }

    $correctAns = $answerKeyMap[$qNum]
    $ansIdx = switch ($correctAns) {
        "A" { 0 }
        "B" { 1 }
        "C" { 2 }
        "D" { 3 }
        Default { -1 }
    }

    $qObj = [PSCustomObject]@{
        id = $qNum
        number = $qNum
        part = $part
        subj = $subj
        type = "MCQ"
        marks = $marks
        negMarks = $negMarks
        marksDisplay = $marksDisplay
        question = $cleanQ
        options = @($cleanA, $cleanB, $cleanC, $cleanD)
        correctAnswer = $correctAns
        correctIndex = $ansIdx
    }

    $questionsList += $qObj
}

Write-Output "Parsed $($questionsList.Count) out of 75 questions."

if ($missingList.Count -gt 0) {
    Write-Warning "Issues encountered for: $($missingList -join ', ')"
}

if ($questionsList.Count -eq 75) {
    $jsonPath = 'c:\Users\munda\Desktop\physics academy antigravity\data\csir-net-2027-mock1.json'
    $jsPath = 'c:\Users\munda\Desktop\physics academy antigravity\js\csir-net-2027-mock1.js'

    $exportObj = [PSCustomObject]@{
        examTitle = "CSIR NET Physical Sciences 2027 – Advanced Mock Test 01"
        paperKey = "csir-net-2027-mock1"
        durationMinutes = 180
        totalQuestions = 75
        maxMarks = 277.5
        sections = @(
            [PSCustomObject]@{ name = "Part A: General Aptitude"; start = 0; count = 20; marks = 2.0; negMarks = 0.5 },
            [PSCustomObject]@{ name = "Part B: Core Physics"; start = 20; count = 25; marks = 3.5; negMarks = 0.875 },
            [PSCustomObject]@{ name = "Part C: Advanced Physics"; start = 45; count = 30; marks = 5.0; negMarks = 1.25 }
        )
        questions = $questionsList
    }

    $json = $exportObj | ConvertTo-Json -Depth 10
    [System.IO.File]::WriteAllText($jsonPath, $json, [System.Text.Encoding]::UTF8)
    Write-Output "Successfully wrote JSON dataset to $jsonPath (Size: $((Get-Item $jsonPath).Length) bytes)"

    $jsContent = "// CSIR NET Physical Sciences 2027 – Advanced Mock Test 01 Dataset`nwindow.csirNet2027Mock1 = " + $json + ";`n"
    [System.IO.File]::WriteAllText($jsPath, $jsContent, [System.Text.Encoding]::UTF8)
    Write-Output "Successfully wrote JS dataset to $jsPath (Size: $((Get-Item $jsPath).Length) bytes)"
}
