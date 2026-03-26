# Database Setup Instructions

## Issue Summary

The application is failing to connect to PostgreSQL with the error:
```
FATAL: password authentication failed for user "postgres"
```

This means the database credentials in the configuration file don't match your actual PostgreSQL setup.

## Solution Steps

### 1. Find Your PostgreSQL Credentials

#### Option A: Check PostgreSQL Installation
1. If you installed PostgreSQL with default settings, the username is typically `postgres`
2. The password would be what you set during installation

#### Option B: Check Environment Variables
```bash
echo $PGUSER
echo $PGPASSWORD
```

#### Option C: Check PostgreSQL Configuration Files
Look for `pg_hba.conf` and `postgresql.conf` in your PostgreSQL installation directory.

#### Option D: Use PostgreSQL Management Tools
- **pgAdmin**: Check the connection properties
- **Command Line**: Try connecting with different credentials

### 2. Update Database Configuration

The application now uses environment variables for database credentials, which is more secure than hardcoding them. 

You can set these environment variables:
```bash
# On Windows Command Prompt:
set DB_USERNAME=your_username
set DB_PASSWORD=your_password

# On Windows PowerShell:
$env:DB_USERNAME="your_username"
$env:DB_PASSWORD="your_password"
```

Alternatively, you can update the credentials in the `src/main/resources/application.properties` file:
```properties
spring.datasource.username=YOUR_ACTUAL_USERNAME
spring.datasource.password=YOUR_ACTUAL_PASSWORD
```

### 3. Verify Database Exists

Make sure the `propmanagement` database exists:
```sql
-- Connect to PostgreSQL and run:
CREATE DATABASE propmanagement;
```

### 4. Test Connection

After setting up the database and credentials, use the provided startup scripts:

1. **Run the database setup script** (if needed):
   ```
   setup-database.bat
   ```

2. **Start the application**:
   ```
   start-backend.bat
   ```

Or manually start the application:
```bash
cd backend-web
$env:DB_USERNAME="postgres"; $env:DB_PASSWORD="postgres123"; ./mvnw spring-boot:run
```

## Common PostgreSQL Credential Scenarios

### Scenario 1: Default Installation
```
username: postgres
password: (what you set during installation)
```

### Scenario 2: No Password Set
```
username: postgres
password: (leave empty or use placeholder)
```

### Scenario 3: Custom Installation
```
username: (your custom username)
password: (your custom password)
```

## Troubleshooting

### If You Don't Remember Your Password

1. **Reset PostgreSQL password**:
   ```bash
   # Stop PostgreSQL service
   # Start PostgreSQL in single-user mode
   # Run: ALTER USER postgres PASSWORD 'newpassword';
   # Restart PostgreSQL service
   ```

2. **Check if PostgreSQL is running**:
   ```bash
   netstat -an | grep 5432
   ```

### If Database Doesn't Exist

1. Connect to PostgreSQL:
   ```bash
   psql -U postgres
   ```

2. Create the database:
   ```sql
   CREATE DATABASE propmanagement;
   ```

## Application Details

- The application now runs on port **8080** (standard port)
- Access the application at: http://localhost:8080
- Database name: propmanagement
- Default credentials: postgres/postgres123 (but you should use your actual PostgreSQL credentials)