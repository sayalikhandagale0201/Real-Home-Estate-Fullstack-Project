# PropManagement Backend

## Prerequisites
- Java 17 or higher
- PostgreSQL database
- Maven (included with the project)

## Database Setup

1. Make sure PostgreSQL is installed and running on your system
2. Update the database credentials in `setup-database.bat` if needed
3. Run the database setup script:
   ```
   setup-database.bat
   ```

## Running the Application

1. Update the database credentials in `start-backend.bat` if needed
2. Run the backend application:
   ```
   start-backend.bat
   ```

The application will start on port 8080.

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login with existing credentials

### Users
- `POST /api/users` - Create a user (alternative to register)
- `GET /api/users/{id}` - Get user by ID
- `PUT /api/users/{id}` - Update user information

### Properties
- `GET /api/properties` - Get all properties
- `POST /api/properties` - Create a new property
- `GET /api/properties/{id}` - Get property by ID
- `PUT /api/properties/{id}` - Update property
- `DELETE /api/properties/{id}` - Delete property

## Environment Variables

The application uses the following environment variables:
- `DB_USERNAME` - Database username (default: postgres)
- `DB_PASSWORD` - Database password (default: postgres)
- `EMAIL_USERNAME` - Email username for sending notifications
- `EMAIL_PASSWORD` - Email password for sending notifications

## Troubleshooting

If you encounter database connection issues:
1. Make sure PostgreSQL is running
2. Verify your database credentials in the startup scripts
3. Ensure the `propmanagement` database exists