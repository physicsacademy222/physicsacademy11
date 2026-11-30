$raw = Get-Content -Path 'C:\Users\munda\.gemini\antigravity\brain\368b7520-3aba-48b7-ac55-f13c0f640d04\scratch\user_prompt_mock1.txt' -Raw -Encoding utf8
$idx1 = $raw.IndexOf("### **Qst 1.")
$idx2 = $raw.IndexOf("### **Qst 2.")
$block = $raw.Substring($idx1, ($idx2 - $idx1))

# Let's find index of (A)
$posA = [regex]::Match($block, '(?m)^\s*\(A\)').Index
$posB = [regex]::Match($block, '(?m)^\s*\(B\)').Index
$posC = [regex]::Match($block, '(?m)^\s*\(C\)').Index
$posD = [regex]::Match($block, '(?m)^\s*\(D\)').Index

Write-Output "posA=$posA, posB=$posB, posC=$posC, posD=$posD"

if ($posA -gt 0 -and $posB -gt $posA -and $posC -gt $posB -and $posD -gt $posC) {
    # Question text is from after "### **Qst 1." to posA
    $qHeadMatch = [regex]::Match($block, '^### \*\*Qst\s+\d+\.\s*')
    $qText = $block.Substring($qHeadMatch.Length, $posA - $qHeadMatch.Length).Trim()
    
    $optAText = $block.Substring($posA, $posB - $posA) -replace '^\s*\(A\)\s*', ''
    $optBText = $block.Substring($posB, $posC - $posB) -replace '^\s*\(B\)\s*', ''
    $optCText = $block.Substring($posC, $posD - $posC) -replace '^\s*\(C\)\s*', ''
    $optDText = $block.Substring($posD) -replace '^\s*\(D\)\s*', ''

    Write-Output "=== Q TEXT ==="
    Write-Output $qText
    Write-Output "=== OPT A ==="
    Write-Output $optAText.Trim()
    Write-Output "=== OPT B ==="
    Write-Output $optBText.Trim()
    Write-Output "=== OPT C ==="
    Write-Output $optCText.Trim()
    Write-Output "=== OPT D ==="
    Write-Output $optDText.Trim()
}
