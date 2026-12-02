# One-command install + check: install dependencies, run tests, build, then smoke-test the built page.
# Usage: powershell -NoProfile -ExecutionPolicy Bypass -File init.ps1
$ErrorActionPreference = "Stop"
Set-Location -Path $PSScriptRoot

$Port = 4173
$Url = "http://localhost:$Port/"

function Invoke-Step([string]$Name, [scriptblock]$Action) {
    Write-Host "==> $Name"
    & $Action
    if ($LASTEXITCODE -ne 0) { throw "$Name failed (exit code $LASTEXITCODE)" }
}

$server = $null
try {
    if (Test-Path "package-lock.json") {
        Invoke-Step "npm ci" { npm ci }
    } else {
        Invoke-Step "npm install" { npm install }
    }
    Invoke-Step "npm test" { npm test }
    Invoke-Step "npm run build" { npm run build }

    Write-Host "==> smoke test (npm run preview on port $Port)"
    $server = Start-Process -FilePath "npm.cmd" -ArgumentList "run", "preview" -PassThru -WindowStyle Hidden

    $response = $null
    for ($i = 0; $i -lt 30 -and -not $response; $i++) {
        Start-Sleep -Seconds 1
        try { $response = Invoke-WebRequest -Uri $Url -UseBasicParsing -TimeoutSec 5 } catch { $response = $null }
    }
    if (-not $response) { throw "Smoke test failed: no response from $Url" }
    if ($response.StatusCode -ne 200) { throw "Smoke test failed: HTTP $($response.StatusCode)" }
    if ($response.Content -notmatch 'id="app"') { throw "Smoke test failed: page has no canvas with id 'app'" }
    if ($response.Content -notmatch 'id="fps"') { throw "Smoke test failed: page has no frame-rate readout" }

    Write-Host "init.ps1 OK: install, tests, build and smoke test all passed."
    $exitCode = 0
} catch {
    Write-Host "init.ps1 FAILED: $($_.Exception.Message)"
    $exitCode = 1
} finally {
    if ($server -and -not $server.HasExited) {
        & taskkill /T /F /PID $server.Id | Out-Null
    }
}
exit $exitCode
