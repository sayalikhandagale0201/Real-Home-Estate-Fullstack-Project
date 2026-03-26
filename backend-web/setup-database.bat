@echo off
echo PropManagement Database Setup
echo =============================

REM Set database credentials (update these with your actual PostgreSQL credentials)
set DB_USERNAME=postgres
set DB_PASSWORD=postgres

echo Creating propmanagement database if it doesn't exist...
echo You might be prompted for your PostgreSQL password.

psql -U %DB_USERNAME% -c "CREATE DATABASE propmanagement;" 2>nul
if %errorlevel% equ 0 (
    echo Database 'propmanagement' created successfully.
) else (
    echo Database 'propmanagement' already exists or creation failed.
)

echo.
echo Updating admin password...
psql -U %DB_USERNAME% -d propmanagement -f update-admin-password.sql

echo.
echo Database setup complete!
echo.
echo To start the backend application, run:
echo   start-backend.bat
echo.
pause