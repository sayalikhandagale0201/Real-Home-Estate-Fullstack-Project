@echo off
echo Setting up environment variables for backend...

REM Set database credentials (update these with your actual PostgreSQL credentials)
set DB_USERNAME=postgres
set DB_PASSWORD=postgres123

REM Set email credentials (update these with your actual email credentials)
set EMAIL_USERNAME=tajanepranay16@gmail.com
set EMAIL_PASSWORD=kiti fith haqx feii

echo Starting backend application...
call mvnw spring-boot:run