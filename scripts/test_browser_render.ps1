$edgePath = 'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'
$workspace = 'c:\Users\munda\Desktop\physics academy antigravity'

Write-Output "=== 1. TESTING MOCK-TEST.HTML ==="
$url1 = "file:///$($workspace -replace '\\', '/')/mock-test.html"
$output1 = & $edgePath --headless --disable-gpu --dump-dom $url1 2>&1
if ($output1 -match "CSIR NET Physical Sciences 2027 &ndash; Advanced Mock Test 01" -or $output1 -match "CSIR NET Physical Sciences 2027 – Advanced Mock Test 01") {
    Write-Output "SUCCESS: Advanced Mock Test 01 card is rendered on mock-test.html!"
} else {
    Write-Warning "Card not found in rendered DOM of mock-test.html"
}

if ($output1 -match 'online-exam\.html\?paper=csir-net-2027-mock1') {
    Write-Output "SUCCESS: Card links directly to online-exam.html?paper=csir-net-2027-mock1!"
} else {
    Write-Warning "Link with paperKey not found in rendered DOM"
}

Write-Output "`n=== 2. TESTING ONLINE-EXAM.HTML WITH QUERY PARAM ==="
$url2 = "file:///$($workspace -replace '\\', '/')/online-exam.html?paper=csir-net-2027-mock1"
$output2 = & $edgePath --headless --disable-gpu --dump-dom $url2 2>&1
if ($output2 -match "CSIR NET Physical Sciences 2027 – Advanced Mock Test 01" -or $output2 -match "Advanced Mock Test 01") {
    Write-Output "SUCCESS: Instruction view for Advanced Mock Test 01 opened automatically!"
} else {
    Write-Warning "Mock title not found in rendered DOM of online-exam.html"
}

if ($output2 -match "277.5 Marks") {
    Write-Output "SUCCESS: Max Marks 277.5 rendered accurately!"
} else {
    Write-Warning "277.5 Marks not found in DOM"
}

if ($output2 -match "180 Minutes") {
    Write-Output "SUCCESS: Duration 180 Minutes rendered accurately!"
} else {
    Write-Warning "180 Minutes not found in DOM"
}
