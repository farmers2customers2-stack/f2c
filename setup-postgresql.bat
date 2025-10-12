@echo off
echo ========================================
echo   FreshMart PostgreSQL Migration Setup
echo ========================================
echo.

echo [1/5] Installing server dependencies...
cd server
call npm install
if %errorlevel% neq 0 (
    echo Error: Failed to install server dependencies
    pause
    exit /b 1
)

echo.
echo [2/5] Installing client dependencies...
cd ..\client
call npm install
if %errorlevel% neq 0 (
    echo Error: Failed to install client dependencies
    pause
    exit /b 1
)

echo.
echo [3/5] Checking PostgreSQL connection...
cd ..\server
echo Please ensure PostgreSQL is running and configured in .env file
echo.
echo Required environment variables:
echo   DB_NAME=freshmart_db
echo   DB_USER=postgres
echo   DB_PASSWORD=your_password
echo   DB_HOST=localhost
echo   DB_PORT=5432
echo   JWT_SECRET=your_jwt_secret
echo.
pause

echo.
echo [4/5] Setting up database and seeding data...
node scripts/seedDatabase.js
if %errorlevel% neq 0 (
    echo Error: Database setup failed
    echo Please check your PostgreSQL connection and try again
    pause
    exit /b 1
)

echo.
echo [5/5] Setup complete!
echo.
echo ========================================
echo   FreshMart is ready to run!
echo ========================================
echo.
echo Demo Accounts:
echo   Customer: demo@customer.com / password123
echo   Admin: admin@freshmart.com / admin123
echo   Delivery: delivery@freshmart.com / delivery123
echo.
echo To start the application:
echo   npm run dev (from root directory)
echo.
echo API Health Check:
echo   http://localhost:5000/api/health
echo.
echo Frontend:
echo   http://localhost:3000
echo.
pause
