# Authentication Frontend

React-based frontend for the user authentication system.

## Features

- User registration with validation
- User login with JWT authentication
- Protected dashboard with user information
- Role-based access control (user/admin)
- Responsive design
- Token management with localStorage
- Automatic token refresh handling

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn

### Installation

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm start
```

The application will open at `http://localhost:3000`.

## Environment Variables

Create a `.env` file in the frontend directory (optional):

```
REACT_APP_API_URL=http://localhost:5000/api
```

## Available Scripts

- `npm start` - Start development server
- `npm build` - Build for production
- `npm test` - Run tests
- `npm eject` - Eject from Create React App

## Project Structure

```
src/
├── components/
│   └── ProtectedRoute.jsx    # Route protection component
├── pages/
│   ├── Register.jsx          # User registration page
│   ├── Login.jsx             # User login page
│   └── Dashboard.jsx         # Protected dashboard
├── api.js                    # API helper functions
├── App.jsx                   # Main app component
├── index.js                  # App entry point
└── styles.css               # Global styles
```

## API Integration

The frontend communicates with the backend through the `api.js` helper which includes:

- Automatic token management
- Request/response interceptors
- Error handling
- Authentication state management

## Security Features

- JWT token storage in localStorage
- Automatic token expiration handling
- Protected routes
- Input validation
- XSS protection through React's built-in escaping
