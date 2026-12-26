# ============================================================
# Rajagiri PhD Portal
# Local API Testing Session
# ============================================================

# Base API URL

$baseUrl = "http://127.0.0.1:8000/api"


# Authentication

$authUrl = "$baseUrl/auth"


# Academic Master Data

$academicUrl = "$baseUrl/academics"

$departmentUrl = "$academicUrl/departments/"

$disciplineUrl = "$academicUrl/disciplines/"

$academicYearUrl = "$academicUrl/academic-years/"

$batchUrl = "$academicUrl/admission-batches/"

$regulationUrl = "$academicUrl/regulations/"

$studyModeUrl = "$academicUrl/study-modes/"


# Admission Management

$admissionUrl = "$baseUrl/admissions"

$managementUrl = "$admissionUrl/manage"

$windowUrl = "$managementUrl/windows/"

$offeringUrl = "$managementUrl/offerings/"

$documentUrl = "$managementUrl/document-requirements/"


# Public Admissions

$publicWindowUrl = "$admissionUrl/windows/"


# ============================================================
# JWT Authentication
# ============================================================

function Get-PortalHeaders {

    param(
        [Parameter(Mandatory)]
        [string]$Username
    )

    $credential = Get-Credential `
        -UserName $Username `
        -Message "Enter password for $Username"

    if ($null -eq $credential) {
        throw "Login cancelled for $Username"
    }

    try {

        $loginBody = @{
            username = $Username
            password = $credential.GetNetworkCredential().Password
        } | ConvertTo-Json

        $login = Invoke-RestMethod `
            -Method Post `
            -Uri "$authUrl/login/" `
            -ContentType "application/json" `
            -Body $loginBody `
            -ErrorAction Stop

        if (-not $login.access) {
            throw "Access token missing."
        }

        return @{
            Authorization = "Bearer $($login.access)"
        }
    }
    catch {

        if ($_.Exception.Response) {

            $statusCode = [int]$_.Exception.Response.StatusCode

            throw "Login failed for $Username. HTTP $statusCode"
        }

        throw "Login failed for $Username. Check server connectivity."
    }
    finally {

        $credential = $null
        $loginBody = $null
        $login = $null
    }
}


# ============================================================
# API Server Connectivity Check
# ============================================================

function Test-PortalServer {

    try {

        $response = Invoke-WebRequest `
            -UseBasicParsing `
            -Method Get `
            -Uri $publicWindowUrl `
            -TimeoutSec 10 `
            -ErrorAction Stop

        if ($response.StatusCode -eq 200) {

            Write-Host "Django API server is running." `
                -ForegroundColor Green

            return $true
        }

        return $false
    }
    catch {

        Write-Host "Unable to reach Django API server." `
            -ForegroundColor Red

        return $false
    }
}


# ============================================================
# Get authenticated user profile
# ============================================================

function Get-PortalProfile {

    param(
        [Parameter(Mandatory)]
        [hashtable]$Headers
    )

    Invoke-RestMethod `
        -Method Get `
        -Uri "$authUrl/me/" `
        -Headers $Headers `
        -ErrorAction Stop
}


# ============================================================
# Session initialization
# ============================================================

Write-Host ""
Write-Host "=========================================="
Write-Host "RAJAGIRI PHD PORTAL API SESSION"
Write-Host "=========================================="
Write-Host "API URL: $baseUrl"
Write-Host "Academic API: $academicUrl"
Write-Host "Admission API: $admissionUrl"
Write-Host "=========================================="

Write-Host "API testing functions loaded successfully." `
    -ForegroundColor Green

Write-Host ""
