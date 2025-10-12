# PowerShell script to test API endpoints
$baseUrl = "http://localhost:5000/api"

Write-Host "🚀 Testing FreshMart API Endpoints" -ForegroundColor Cyan
Write-Host "=================================" -ForegroundColor Cyan

# Function to make HTTP requests
function Test-Endpoint {
    param(
        [string]$Method,
        [string]$Endpoint,
        [hashtable]$Body = $null,
        [hashtable]$Headers = @{"Content-Type" = "application/json"},
        [int]$ExpectedStatus = 200
    )
    
    try {
        $uri = "$baseUrl$Endpoint"
        $params = @{
            Uri = $uri
            Method = $Method
            Headers = $Headers
        }
        
        if ($Body) {
            $params.Body = ($Body | ConvertTo-Json -Depth 10)
        }
        
        Write-Host "Testing: $Method $Endpoint" -ForegroundColor Yellow
        $response = Invoke-RestMethod @params
        
        Write-Host "✅ SUCCESS: $Method $Endpoint" -ForegroundColor Green
        return @{ Success = $true; Data = $response }
        
    } catch {
        $statusCode = $_.Exception.Response.StatusCode.value__
        $errorBody = ""
        
        try {
            $errorStream = $_.Exception.Response.GetResponseStream()
            $reader = New-Object System.IO.StreamReader($errorStream)
            $errorBody = $reader.ReadToEnd()
        } catch {
            $errorBody = $_.Exception.Message
        }
        
        if ($statusCode -eq $ExpectedStatus) {
            Write-Host "✅ EXPECTED ERROR: $Method $Endpoint (Status: $statusCode)" -ForegroundColor Green
            return @{ Success = $true; Data = $errorBody }
        } else {
            Write-Host "❌ ERROR: $Method $Endpoint (Status: $statusCode)" -ForegroundColor Red
            Write-Host "   Error: $errorBody" -ForegroundColor Red
            return @{ Success = $false; Error = $errorBody; StatusCode = $statusCode }
        }
    }
}

# Test 1: Health Check
Write-Host "`n=== HEALTH CHECK ===" -ForegroundColor Magenta
Test-Endpoint -Method "GET" -Endpoint "/health"

# Test 2: Products
Write-Host "`n=== PRODUCT ENDPOINTS ===" -ForegroundColor Magenta
Test-Endpoint -Method "GET" -Endpoint "/products"
Test-Endpoint -Method "GET" -Endpoint "/products?limit=5"
Test-Endpoint -Method "GET" -Endpoint "/products/categories"
Test-Endpoint -Method "GET" -Endpoint "/products/featured"

# Test 3: Authentication
Write-Host "`n=== AUTHENTICATION ENDPOINTS ===" -ForegroundColor Magenta

# Register a new user
$timestamp = [DateTimeOffset]::Now.ToUnixTimeSeconds()
$registerData = @{
    name = "Test User"
    email = "test$timestamp@example.com"
    password = "Test@123"
}

$registerResult = Test-Endpoint -Method "POST" -Endpoint "/auth/register" -Body $registerData -ExpectedStatus 201

# Verify registration was successful
if ($registerResult.Success) {
    $userId = $registerResult.Data.data?.user?.id
    if ($userId) {
        Write-Host "✅ Successfully registered test user with ID: $userId" -ForegroundColor Green
    } else {
        Write-Host "⚠️ Registration successful but could not get user ID" -ForegroundColor Yellow
    }
} else {
    Write-Host "❌ Registration failed. Cannot continue with login test." -ForegroundColor Red
    Write-Host "   Error: $($registerResult.Error)" -ForegroundColor Red
    exit 1
}

# Login
$loginData = @{
    email = $registerData.email
    password = $registerData.password
}

$loginResult = Test-Endpoint -Method "POST" -Endpoint "/auth/login" -Body $loginData

# Extract token if login was successful
$authToken = $null
if ($loginResult.Success -and $loginResult.Data.data.token) {
    $authToken = $loginResult.Data.data.token
    Write-Host "🔑 Auth token obtained: $($authToken.Substring(0, 20))..." -ForegroundColor Blue
    
    # Test authenticated endpoint
    $authHeaders = @{
        "Content-Type" = "application/json"
        "Authorization" = "Bearer $authToken"
    }
    
    Test-Endpoint -Method "GET" -Endpoint "/auth/me" -Headers $authHeaders
}

# Test 4: Cart (if authenticated)
if ($authToken) {
    Write-Host "`n=== CART ENDPOINTS ===" -ForegroundColor Magenta
    
    $authHeaders = @{
        "Content-Type" = "application/json"
        "Authorization" = "Bearer $authToken"
    }
    
    Test-Endpoint -Method "GET" -Endpoint "/cart" -Headers $authHeaders
}

# Test 5: Wishlist (if authenticated)
if ($authToken) {
    Write-Host "`n=== WISHLIST ENDPOINTS ===" -ForegroundColor Magenta
    
    $authHeaders = @{
        "Content-Type" = "application/json"
        "Authorization" = "Bearer $authToken"
    }
    
    Test-Endpoint -Method "GET" -Endpoint "/wishlist" -Headers $authHeaders
}

# Test 6: Orders (if authenticated)
if ($authToken) {
    Write-Host "`n=== ORDER ENDPOINTS ===" -ForegroundColor Magenta
    
    $authHeaders = @{
        "Content-Type" = "application/json"
        "Authorization" = "Bearer $authToken"
    }
    
    Test-Endpoint -Method "GET" -Endpoint "/orders" -Headers $authHeaders
}

Write-Host "`n🎉 API Testing Complete!" -ForegroundColor Cyan
