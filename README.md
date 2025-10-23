# ASK Wealth Management Portal

A comprehensive wealth management portal with Azure Entra ID (Azure AD) authentication, built with Ionic + React frontend and Node.js backend.

## 🏗️ Architecture

- **Frontend**: Ionic + React with TypeScript
- **Backend**: Node.js with Express
- **Database**: PostgreSQL
- **Authentication**: Azure Entra ID (Azure AD)
- **Authorization**: JWT tokens with role-based access control

## 🚀 Features

### Authentication & Authorization
- Azure Entra ID integration for secure authentication
- JWT token-based authorization
- Role-based access control (User, Manager, Admin)
- Automatic token refresh and validation

### User Management
- User profile management
- Role assignment and management
- User status control (active/inactive)
- Audit logging for user actions

### Wealth Management Features
- Portfolio overview with asset allocation
- Transaction history and management
- Performance analytics and reporting
- Dashboard with key metrics

### Admin Panel
- System health monitoring
- User management interface
- Role and permission management
- System statistics

## 📋 Prerequisites

- Node.js (v16 or higher)
- PostgreSQL (v12 or higher)
- Azure AD tenant with app registration
- npm or yarn package manager

## 🛠️ Installation

### 1. Clone the Repository
```bash
git clone <repository-url>
cd ask_wealth_management
```

### 2. Install Dependencies
```bash
# Install root dependencies
npm install

# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

### 3. Database Setup
```bash
# Create PostgreSQL database
createdb ask_wealth_management

# Run database migrations
cd server
npm run migrate
```

### 4. Environment Configuration

#### Server Environment (.env)
```bash
cd server
cp env.example .env
```

Update the `.env` file with your configuration:

```env
# Server Configuration
PORT=3001
NODE_ENV=development

# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=ask_wealth_management
DB_USER=your_db_user
DB_PASSWORD=your_db_password

# Azure Entra ID Configuration
AZURE_TENANT_ID=your_tenant_id
AZURE_CLIENT_ID=your_client_id
AZURE_CLIENT_SECRET=your_client_secret
AZURE_SCOPE=openid profile email
AZURE_REDIRECT_URI=http://localhost:3001/auth/callback

# JWT Configuration
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRES_IN=24h

# CORS Configuration
FRONTEND_URL=http://localhost:8100
```

#### Client Environment
Create a `.env` file in the client directory:

```env
VITE_API_URL=http://localhost:3001
```

## 🔧 Azure AD Setup

### 1. Register Application in Azure Portal

1. Go to [Azure Portal](https://portal.azure.com)
2. Navigate to "Azure Active Directory" > "App registrations"
3. Click "New registration"
4. Fill in the application details:
   - Name: "ASK Wealth Management"
   - Supported account types: "Accounts in this organizational directory only"
   - Redirect URI: `http://localhost:3001/auth/callback`

### 2. Configure Authentication

1. In your app registration, go to "Authentication"
2. Add platform: "Web"
3. Add redirect URI: `http://localhost:3001/auth/callback`
4. Enable "ID tokens" and "Access tokens"

### 3. Create Client Secret

1. Go to "Certificates & secrets"
2. Click "New client secret"
3. Add description and expiration
4. Copy the secret value (you'll need this for `AZURE_CLIENT_SECRET`)

### 4. Configure API Permissions

1. Go to "API permissions"
2. Add permissions:
   - Microsoft Graph > User.Read
   - Microsoft Graph > User.ReadBasic.All
3. Grant admin consent

### 5. Get Configuration Values

- **Tenant ID**: Found in "Overview" section
- **Client ID**: Found in "Overview" section (Application ID)
- **Client Secret**: Created in step 3

## 🚀 Running the Application

### Development Mode

```bash
# Start both frontend and backend
npm run dev

# Or start individually:
# Backend only
npm run server:dev

# Frontend only
npm run client:dev
```

### Production Mode

```bash
# Build the frontend
npm run build

# Start the server
npm start
```

## 📱 Application URLs

- **Frontend**: http://localhost:8100
- **Backend API**: http://localhost:3001
- **Health Check**: http://localhost:3001/health

## 🔐 Authentication Flow

1. User clicks "Sign in with Azure AD"
2. Redirected to Azure AD login page
3. User enters credentials
4. Azure AD returns authorization code
5. Backend exchanges code for access token
6. Backend fetches user info from Microsoft Graph
7. User is created/updated in PostgreSQL database
8. JWT token is generated and returned to frontend
9. Frontend stores token and redirects to dashboard

## 🛡️ Security Features

- JWT token validation on all protected routes
- Role-based access control
- Rate limiting on API endpoints
- CORS configuration
- Helmet.js security headers
- Input validation and sanitization

## 📊 API Endpoints

### Authentication
- `GET /auth/login` - Get Azure AD login URL
- `POST /auth/callback` - Handle Azure AD callback
- `POST /auth/logout` - Logout user
- `GET /auth/verify` - Verify JWT token

### User Management
- `GET /users/profile` - Get user profile
- `PUT /users/profile` - Update user profile
- `GET /users` - Get all users (admin only)
- `PUT /users/:id/role` - Update user role (admin only)
- `PUT /users/:id/status` - Toggle user status (admin only)

### Protected Routes
- `GET /api/dashboard` - Dashboard data
- `GET /api/portfolio` - Portfolio information
- `GET /api/transactions` - Transaction history
- `GET /api/analytics` - Analytics data (manager+)
- `GET /api/admin/stats` - Admin statistics (admin only)
- `GET /api/features` - Available features based on role

## 🗄️ Database Schema

### Users Table
```sql
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  name VARCHAR(255),
  azure_id VARCHAR(255) UNIQUE,
  role VARCHAR(50) DEFAULT 'user' CHECK (role IN ('user', 'manager', 'admin')),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  last_login TIMESTAMP
);
```

### Audit Logs Table
```sql
CREATE TABLE audit_logs (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  action VARCHAR(100) NOT NULL,
  resource_type VARCHAR(50),
  resource_id INTEGER,
  details JSONB,
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## 🧪 Testing

```bash
# Run server tests
cd server
npm test

# Run client tests
cd client
npm test
```

## 📦 Deployment

### Docker Deployment

```bash
# Build and run with Docker Compose
docker-compose up -d
```

### Manual Deployment

1. Build the frontend: `npm run build`
2. Set production environment variables
3. Start the server: `npm start`

## 🔧 Troubleshooting

### Common Issues

1. **Azure AD Authentication Fails**
   - Verify tenant ID, client ID, and client secret
   - Check redirect URI configuration
   - Ensure app registration has correct permissions

2. **Database Connection Issues**
   - Verify PostgreSQL is running
   - Check database credentials
   - Ensure database exists

3. **CORS Issues**
   - Verify FRONTEND_URL in server .env
   - Check client API_URL configuration

4. **Token Validation Errors**
   - Verify JWT_SECRET is set
   - Check token expiration settings

## 📝 License

This project is licensed under the MIT License.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📞 Support

For support and questions, please contact the development team or create an issue in the repository.
