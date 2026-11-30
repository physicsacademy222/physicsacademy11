$transcriptPath = 'C:\Users\munda\.gemini\antigravity\brain\368b7520-3aba-48b7-ac55-f13c0f640d04\.system_generated\logs\transcript_full.jsonl'
$outputPath = 'C:\Users\munda\.gemini\antigravity\brain\368b7520-3aba-48b7-ac55-f13c0f640d04\scratch\user_prompt_mock1.txt'

$line = Get-Content -Path $transcriptPath -Encoding utf8 | Where-Object { $_ -match '"step_index":2486' }
if ($line) {
    $obj = $line | ConvertFrom-Json
    $obj.content | Out-File -FilePath $outputPath -Encoding utf8
    Write-Output "Extracted prompt 10 successfully with UTF-8! File size: $((Get-Item $outputPath).Length) bytes"
} else {
    Write-Error "Could not find step_index 2486"
}
