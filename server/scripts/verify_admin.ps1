$baseUrl = "http://localhost:3001"
$email = "test-check-" + (Get-Date -Format "yyyyMMddHHmmss") + "@example.com"
$password = "password123"

Write-Host "1. Registering $email..."
$regBody = @{ email = $email; password = $password }
try {
    $reg = Invoke-RestMethod -Uri "$baseUrl/auth/register" -Method Post -Body ($regBody | ConvertTo-Json) -ContentType "application/json"
    Write-Host "✅ Registered. ID: $($reg.id)"
} catch {
    Write-Host "❌ Registration failed: $_"
    # Continue if user exists (409) just to try login
}

Write-Host "2. Logging in..."
try {
    $login = Invoke-RestMethod -Uri "$baseUrl/auth/login" -Method Post -Body ($regBody | ConvertTo-Json) -ContentType "application/json"
    $token = $login.access_token
    if (-not $token) { throw "No token" }
    Write-Host "✅ Logged in. Token received."
} catch {
    Write-Host "❌ Login failed: $_"
    exit 1
}

$headers = @{ Authorization = "Bearer $token" }

Write-Host "3. Checking Profile..."
try {
    $profile = Invoke-RestMethod -Uri "$baseUrl/auth/profile" -Method Get -Headers $headers
    Write-Host "✅ Profile role: $($profile.role)"
    if ($profile.role -ne 'user') { Write-Warning "⚠️ Expected role 'user'" }
} catch {
    Write-Host "❌ Profile check failed: $_"
}

Write-Host "4. Checking Admin Route (/users)..."
try {
    Invoke-RestMethod -Uri "$baseUrl/users" -Method Get -Headers $headers
    Write-Error "❌ Admin route ACCESSIBLE! Guard failed."
} catch {
    # Check if we can get status code
    if ($_.Exception.Response) {
        $status = $_.Exception.Response.StatusCode.value__
        if ($status -eq 403) {
            Write-Host "✅ Admin route blocked (403 Forbidden). Guard working."
        } else {
            Write-Warning "⚠️ Unexpected status: $status"
        }
    } else {
        Write-Warning "⚠️ Request failed without response: $_"
    }
}
