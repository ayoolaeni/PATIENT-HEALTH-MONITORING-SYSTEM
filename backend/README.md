# Femoroj Health Monitoring System - Backend API

A comprehensive Node.js backend API for the Femoroj Health Monitoring System with PostgreSQL database.

## Features

- **Role-based Authentication**: JWT-based auth with admin and user roles
- **Health Data Management**: Blood pressure, blood sugar, and body temperature tracking
- **Family Member Support**: Users can manage family member health data
- **Admin Dashboard**: Complete admin functionality for user and data management
- **Patient ID System**: Unique ID generation for users and family members
- **Data Validation**: Comprehensive input validation using Joi
- **Security**: Helmet, rate limiting, and secure password hashing
- **Database**: PostgreSQL with proper indexing and relationships

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: PostgreSQL
- **Authentication**: JWT (JSON Web Tokens)
- **Password Hashing**: bcryptjs
- **Validation**: Joi
- **Security**: Helmet, CORS, Rate Limiting

## Quick Start

### Prerequisites

- Node.js 16+ 
- PostgreSQL 12+
- npm or yarn

### Installation

1. **Clone and setup**:
   ```bash
   cd backend
   npm install
   ```

2. **Environment Configuration**:
   ```bash
   cp .env.example .env
   ```
   
   Update `.env` with your database credentials:
   ```env
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=femoroj_health
   DB_USER=your_db_user
   DB_PASSWORD=your_db_password
   JWT_SECRET=your_super_secret_jwt_key_here
   ```

3. **Database Setup**:
   ```bash
   # Create database (using psql)
   createdb femoroj_health
   
   # Run migrations
   npm run migrate
   ```

4. **Start Development Server**:
   ```bash
   npm run dev
   ```

The API will be available at `http://localhost:3001`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user

### Users (Admin Only)
- `GET /api/users` - Get all users
- `GET /api/users/stats` - Get system statistics
- `GET /api/users/patients/:patientId` - Find patient by ID

### Family Members
- `GET /api/family-members` - Get user's family members
- `POST /api/family-members` - Add family member
- `PUT /api/family-members/:id` - Update family member
- `DELETE /api/family-members/:id` - Delete family member

### Test Ranges
- `GET /api/test-ranges` - Get all test ranges
- `POST /api/test-ranges` - Create test range (admin only)
- `PUT /api/test-ranges/:id` - Update test range (admin only)
- `DELETE /api/test-ranges/:id` - Delete test range (admin only)

### Health Readings
- `GET /api/blood-pressure` - Get blood pressure readings
- `POST /api/blood-pressure` - Add blood pressure reading
- `GET /api/blood-sugar` - Get blood sugar readings
- `POST /api/blood-sugar` - Add blood sugar reading
- `GET /api/temperature` - Get temperature readings
- `POST /api/temperature` - Add temperature reading

## Database Schema

### Users Table
- `id` (UUID, Primary Key)
- `user_id` (VARCHAR, Unique) - Patient ID (USR001, ADM001, etc.)
- `email` (VARCHAR, Unique)
- `password_hash` (VARCHAR)
- `full_name` (VARCHAR)
- `contact_number` (VARCHAR)
- `role` (VARCHAR) - 'admin' or 'user'
- `created_at`, `updated_at` (TIMESTAMP)

### Family Members Table
- `id` (UUID, Primary Key)
- `user_id` (UUID, Foreign Key)
- `patient_id` (VARCHAR, Unique) - Family member ID (FAM001, etc.)
- `full_name` (VARCHAR)
- `age` (INTEGER)
- `gender` (VARCHAR)
- `weight` (DECIMAL)
- `created_at`, `updated_at` (TIMESTAMP)

### Health Readings Tables
Each health reading table includes:
- `id` (UUID, Primary Key)
- `user_id` (UUID, Foreign Key)
- `patient_id` (VARCHAR) - References user or family member
- `family_member_id` (UUID, Foreign Key, Optional)
- Health-specific fields (systolic/diastolic, blood_sugar_level, temperature)
- `monitoring_date` (DATE)
- `entered_by_admin` (BOOLEAN)
- `admin_notes` (TEXT)
- `created_at` (TIMESTAMP)

## Default Accounts

After running migrations, these accounts are created:

**Administrator**:
- Email: `admin@femoroj.com`
- Password: `admin123`
- Patient ID: `ADM001`

**Test User**:
- Email: `user@femoroj.com`
- Password: `user123`
- Patient ID: `USR001`

## Security Features

- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: bcryptjs with salt rounds
- **Rate Limiting**: 100 requests per 15 minutes per IP
- **Input Validation**: Joi schema validation for all inputs
- **SQL Injection Protection**: Parameterized queries
- **CORS Configuration**: Configurable cross-origin requests
- **Helmet**: Security headers

## Development

### Scripts
- `npm start` - Start production server
- `npm run dev` - Start development server with nodemon
- `npm run migrate` - Run database migrations

### Project Structure
```
backend/
├── config/
│   └── database.js          # Database configuration
├── middleware/
│   ├── auth.js             # Authentication middleware
│   └── validation.js       # Request validation
├── migrations/
│   └── 001_create_tables.sql # Database schema
├── routes/
│   ├── auth.js             # Authentication routes
│   ├── users.js            # User management routes
│   ├── familyMembers.js    # Family member routes
│   ├── testRanges.js       # Test range routes
│   └── healthReadings.js   # Health data routes
├── scripts/
│   └── migrate.js          # Migration runner
├── utils/
│   └── helpers.js          # Utility functions
└── server.js               # Main application file
```

## Production Deployment

1. **Environment Variables**: Set all production environment variables
2. **Database**: Ensure PostgreSQL is properly configured
3. **SSL**: Enable SSL for database connections in production
4. **Process Manager**: Use PM2 or similar for process management
5. **Reverse Proxy**: Use Nginx or similar for reverse proxy
6. **Monitoring**: Implement logging and monitoring solutions

## API Testing

Use the health check endpoint to verify the API is running:
```bash
curl http://localhost:3001/health
```

Expected response:
```json
{
  "status": "OK",
  "message": "Femoroj Health Monitoring System API is running",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

## Support

For issues and questions, please refer to the API documentation or check the server logs for detailed error information.