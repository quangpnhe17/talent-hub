param(
    [string]$DemoPassword = '123456',
    [int]$ApiPort = 5270,
    [int]$WebPort = 5271
)

$ErrorActionPreference = 'Stop'
$env:ASPNETCORE_ENVIRONMENT = 'Development'
$env:TALENTHUB_DB_CONNECTION = 'Server=.\NQUANG;Database=PeopleCoreDemo2026;Trusted_Connection=True;TrustServerCertificate=True'
$env:DEMO_PASSWORD = $DemoPassword
$env:ASPNETCORE_URLS = "http://localhost:$ApiPort"
$env:ALLOWED_ORIGINS = "http://localhost:$WebPort"
$env:VITE_API_PROXY_TARGET = "http://localhost:$ApiPort"

Push-Location $PSScriptRoot
try {
    dotnet run --project backend/src/TalentHub.API --no-launch-profile -- --seed-demo
    if ($LASTEXITCODE -ne 0) { throw 'DEV8 demo seeding failed.' }

    $api = Start-Process -FilePath 'dotnet' -ArgumentList 'run --project backend/src/TalentHub.API --no-launch-profile' -WindowStyle Hidden -PassThru
    $web = Start-Process -FilePath 'npm.cmd' -ArgumentList "run dev -- --port $WebPort --strictPort" -WorkingDirectory 'frontend' -WindowStyle Hidden -PassThru
    Write-Host "PeopleCore http://localhost:$WebPort"
    Write-Host "Backend PID $($api.Id), frontend PID $($web.Id)"
}
finally {
    Pop-Location
}
