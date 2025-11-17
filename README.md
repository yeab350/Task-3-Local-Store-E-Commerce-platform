# Local Store E‑commerce Platform (Task‑03)

This project extends the existing authentication app into a simple e‑commerce platform for a local store. It lets customers browse products (with images, descriptions, prices), add them to a shopping cart, and place basic orders with order tracking. Admins can add products.

## 🚀 Features

### Backend
- JWT Authentication and role-based access control
- Product catalog with search, sort, and filters
- Orders API for placing and tracking orders
- MongoDB via Mongoose

### Frontend
- Products listing grid with search, categories, sort and images
- Shopping cart with quantity controls and localStorage persistence
- Checkout flow that creates an order
- My Orders page to track order status
- Admin panel includes a minimal form to add products

## 📁 Project Structure

```
task-0/
├── backend/
│   ├── package.json
│   ├── server.js
│   ├── env.example
│   ├── /config
│   │   └── db.js
│   ├── /models
│   │   ├── User.js
│   │   ├── Product.js
│   │   └── Order.js
│   ├── /routes
│   │   ├── auth.js
│   │   ├── products.js
│   │   └── orders.js
│   ├── /middleware
│   │   └── auth.js
│   └── /controllers
│       ├── authController.js
│       ├── productController.js
│       └── orderController.js
└── frontend/
    ├── package.json
    ├── README.md
    ├── /public
    │   └── index.html
    └── /src
        ├── index.js
        ├── App.jsx
    ├── api.js
        ├── styles.css
        ├── /pages
    │   ├── Register.jsx
    │   ├── Login.jsx
    │   ├── Dashboard.jsx
    │   ├── Products.jsx
    │   ├── Cart.jsx
    │   ├── Checkout.jsx
    │   └── Orders.jsx
        └── /components
      ├── ProtectedRoute.jsx
      ├── Navbar.jsx
      ├── ProductCard.jsx
      └── CartIcon.jsx
    └── /context
      └── CartContext.jsx
```

## 🛠️ Tech Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM for MongoDB
- **JWT** - JSON Web Tokens for authentication
- **bcryptjs** - Password hashing
- **express-validator** - Input validation
- **express-rate-limit** - Rate limiting
- **CORS** - Cross-origin resource sharing

### Frontend
- **React** - UI library
- **React Router** - Client-side routing
- **Axios** - HTTP client
- **CSS3** - Styling with modern features

## 🚀 Quick Start

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or Atlas)
- npm or yarn

### 1. Clone and Setup

```bash
# Navigate to the project directory
cd "task-0"
```

### 2. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Create environment file
cp env.example .env

# Edit .env file with your configuration
# MONGO_URI=mongodb://127.0.0.1:27017/authDB
# JWT_SECRET=your_super_secret_jwt_key_here
# PORT=5000

# Start server
npm start
```

### 3. Frontend Setup

```bash
# Navigate to frontend directory (in a new terminal)
cd frontend

# Install dependencies
npm install

# Start development server
npm start
```

### 4. Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **Health Check**: http://localhost:5000/health

## 🔧 Environment Variables

### Backend (.env)
```env
# MongoDB Connection
MONGO_URI=mongodb://127.0.0.1:27017/authDB

# JWT Secret (use a strong secret in production)
JWT_SECRET=your_super_secret_jwt_key_here

# Server Port
PORT=5000

# Environment
NODE_ENV=development
```

### Frontend (.env - optional)
```env
REACT_APP_API_URL=http://localhost:5000/api
```

## 📡 API Endpoints (Essential)

### Authentication Routes

#### POST /api/auth/register
Register a new user.

**Request Body:**
```json
{
  "username": "johndoe",
  "email": "john@example.com",
  "password": "SecurePass123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": "user_id",
      "username": "johndoe",
      "email": "john@example.com",
      "role": "user"
    },
    "token": "jwt_token_here"
  }
}
```

#### POST /api/auth/login
Login with email and password.

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "SecurePass123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "user_id",
      "username": "johndoe",
      "email": "john@example.com",
      "role": "user"
    },
    "token": "jwt_token_here"
  }
}
```

#### GET /api/auth/me
Get current user information (requires authentication).

**Headers:**
```
Authorization: Bearer <jwt_token>
```

**Response:**
```json
{
  "success": true,
  "message": "User data retrieved successfully",
  "data": {
    "user": {
      "id": "user_id",
      "username": "johndoe",
      "email": "john@example.com",
      "role": "user"
    }
  }
}
```

#### POST /api/auth/logout
Logout user (client-side token removal).

**Headers:**
```
Authorization: Bearer <jwt_token>
```

**Response:**
```json
{
  "success": true,
  "message": "Logout successful"
}
```

## 🧪 Testing with cURL

### Register a new user
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "email": "test@example.com",
    "password": "TestPass123"
  }'
```

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "TestPass123"
  }'
```

### Get user info (replace TOKEN with actual token)
```bash
curl -X GET http://localhost:5000/api/auth/me \
  -H "Authorization: Bearer TOKEN"
```

### Products

- GET /api/products — list products. Query params: q, category, sort=price_asc|price_desc|rating|new
- GET /api/products/:id — get one product
- POST /api/products — admin only, create product
- PUT /api/products/:id — admin only
- DELETE /api/products/:id — admin only

Example create (admin token required):
```json
{
  "name": "Apple",
  "description": "Fresh local apple",
  "price": 0.99,
  "image": "https://picsum.photos/seed/apple/600/400",
  "category": "Fruits",
  "stock": 100
}
```

### Orders
- POST /api/orders — create order from cart items
  - body: { items: [{ product: "<productId>", qty: 2 }] }
- GET /api/orders/mine — list current user orders
- GET /api/orders/:id — get a single order (owner only)
- GET /api/orders — admin only
- PUT /api/orders/:id/status — admin only

---

## 🧪 Quick Demo Data
- Login as an admin user, open Dashboard → Admin Panel → “Add Sample Product” form to quickly add products. Use any image URL (e.g., https://picsum.photos/seed/sku/600/400).

## 🔒 Security Features

### Password Security
- **bcryptjs** with 12 salt rounds for password hashing
- Password complexity requirements (uppercase, lowercase, numbers)
- Minimum 6 character length

### JWT Security
- **1-hour token expiry** (configurable)
- Secure token generation with user ID
- Automatic token validation middleware

### Rate Limiting
- **100 requests per 15 minutes** per IP address
- Prevents brute force attacks
- Configurable limits

### Input Validation
- **Server-side validation** with express-validator
- **Client-side validation** for better UX
- Email format validation
- Username uniqueness checks

### CORS Protection
- Configured for development and production
- Credentials support for authentication
- Origin restrictions

## 🎨 Frontend Features

### User Interface
- **Modern gradient design** with smooth animations
- **Responsive layout** for mobile and desktop
- **Loading states** and error handling
- **Form validation** with real-time feedback

### Authentication Flow
- **Automatic token management** with localStorage
- **Protected routes** that redirect to login
- **Token expiration handling** with automatic logout
- **Role-based UI** showing admin features

### User Experience
- **Smooth transitions** between pages
- **Clear error messages** and success feedback
- **Intuitive navigation** with React Router
- **Mobile-first responsive design**

## 🚀 Production Deployment

### Backend Deployment
1. Set production environment variables
2. Use a strong JWT_SECRET
3. Configure MongoDB Atlas or production database
4. Set up proper CORS origins
5. Enable HTTPS

### Frontend Deployment
1. Build the React app: `npm run build`
2. Deploy to your hosting service (Netlify, Vercel, etc.)
3. Update API_URL environment variable
4. Configure CORS on backend for production domain

## 🐳 Docker Support (Optional)

### Backend Dockerfile
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
EXPOSE 5000
CMD ["npm", "start"]
```

### Frontend Dockerfile
```dockerfile
FROM node:18-alpine as build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/build /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

### Docker Compose
```yaml
version: '3.8'
services:
  mongodb:
    image: mongo:latest
    ports:
      - "27017:27017"
    volumes:
      - mongodb_data:/data/db

  backend:
    build: ./backend
    ports:
      - "5000:5000"
    environment:
      - MONGO_URI=mongodb://mongodb:27017/authDB
      - JWT_SECRET=your_secret_here
    depends_on:
      - mongodb

  frontend:
    build: ./frontend
    ports:
      - "3000:80"
    depends_on:
      - backend

volumes:
  mongodb_data:
```

## 🔧 Development

### Backend Development
```bash
cd backend
npm run dev  # Starts with nodemon for auto-restart
```

### Frontend Development
```bash
cd frontend
npm start    # Starts React development server
```

### Database Management
- MongoDB Compass for GUI management
- MongoDB Atlas for cloud database
- Local MongoDB for development

## 📝 License

This project is licensed under the ISC License.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📞 Support

For issues and questions:
1. Check the documentation
2. Review the code comments
3. Test with the provided cURL examples
4. Check browser console for frontend issues
5. Check server logs for backend issues

---

**Built with ❤️ using React, Node.js, Express, and MongoDB**
