# Femoroj Health Monitoring System - Frontend

A modern, responsive health monitoring system built with React, TypeScript, and Tailwind CSS.

## Features

- **Role-based Authentication**: Separate interfaces for administrators and users
- **Health Data Monitoring**: Track blood pressure, blood sugar, and body temperature
- **Family Management**: Add and manage family members' health data
- **Responsive Design**: Optimized for desktop and mobile devices
- **Modern UI**: Clean, healthcare-focused design with smooth animations

## Tech Stack

- **Frontend**: React 18 + TypeScript
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **Charts**: Recharts
- **Routing**: React Router DOM
- **Date Handling**: date-fns

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Copy environment variables:
   ```bash
   cp .env.example .env
   ```

4. Update the `.env` file with your backend API URL:
   ```
   VITE_API_URL=http://localhost:3001/api
   ```

5. Start the development server:
   ```bash
   npm run dev
   ```

## Backend Integration

This frontend is designed to work with a PostgreSQL-based REST API. The expected API endpoints are:

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `GET /api/auth/me` - Get current user

### Users
- `GET /api/users` - Get all users (admin only)
- `GET /api/users/stats` - Get user statistics (admin only)

### Family Members
- `GET /api/family-members` - Get user's family members
- `POST /api/family-members` - Create family member
- `PUT /api/family-members/:id` - Update family member
- `DELETE /api/family-members/:id` - Delete family member

### Test Ranges
- `GET /api/test-ranges` - Get all test ranges
- `POST /api/test-ranges` - Create test range (admin only)
- `PUT /api/test-ranges/:id` - Update test range (admin only)

### Health Readings
- `GET /api/blood-pressure` - Get blood pressure readings
- `POST /api/blood-pressure` - Create blood pressure reading
- `GET /api/blood-sugar` - Get blood sugar readings
- `POST /api/blood-sugar` - Create blood sugar reading
- `GET /api/temperature` - Get temperature readings
- `POST /api/temperature` - Create temperature reading

## User Roles

### Administrator
- View system dashboard with statistics
- Manage test ranges
- View all registered users
- Access health reports for all users
- Profile and password management

### User
- View personal health dashboard
- Manage family members
- View health history (blood pressure, blood sugar, temperature)
- Profile and password management

## Demo Data

The application includes mock data for demonstration purposes when the backend is not available. This allows you to explore the full functionality of the frontend.

## Project Structure

```
src/
├── components/          # Reusable components
│   ├── Layout/         # Layout components (Header, Sidebar, etc.)
│   └── ProtectedRoute.tsx
├── contexts/           # React contexts
│   └── AuthContext.tsx
├── lib/               # Utilities and API client
│   └── api.ts
├── pages/             # Page components
│   ├── admin/         # Admin pages
│   ├── auth/          # Authentication pages
│   └── user/          # User pages
├── types/             # TypeScript type definitions
└── App.tsx           # Main application component
```

## Building for Production

```bash
npm run build
```

The built files will be in the `dist` directory, ready for deployment to any static hosting service.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.