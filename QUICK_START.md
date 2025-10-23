# 🚀 Quick Start Guide

## ✅ Dependencies Installed Successfully!

All dependencies have been installed. Here are the next steps to get your wealth management portal running:

## 1. Database Setup

### Option A: Using Docker (Recommended)
```bash
# Start PostgreSQL with Docker
docker run --name ask-wealth-postgres \
  -e POSTGRES_DB=ask_wealth_management \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=postgres \
  -p 5432:5432 \
  -d postgres:15
```

### Option B: Local PostgreSQL Installation
```bash
# Install PostgreSQL (Ubuntu/Debian)
sudo apt update
sudo apt install postgresql postgresql-contrib

# Start PostgreSQL
sudo systemctl start postgresql
sudo systemctl enable postgresql

# Create database
sudo -u postgres createdb ask_wealth_management
```

## 2. Environment Configuration

### Server Environment
```bash
# Copy environment template
cp server/env.example server/.env

# Edit the .env file with your settings
nano server/.env
```

**Required server/.env values:**
```env
# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=ask_wealth_management
DB_USER=postgres
DB_PASSWORD=postgres

# Azure AD Configuration (get from Azure Portal)
AZURE_TENANT_ID=your_tenant_id
AZURE_CLIENT_ID=your_client_id
AZURE_CLIENT_SECRET=your_client_secret

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_here
```

### Client Environment
```bash
# Copy environment template
cp client/env.example client/.env

# Edit the .env file
nano client/.env
```

**Required client/.env values:**
```env
VITE_API_URL=http://localhost:3001
```

## 3. Azure AD Setup

1. **Go to Azure Portal**: https://portal.azure.com
2. **Navigate to**: Azure Active Directory > App registrations
3. **Create new registration**:
   - Name: "ASK Wealth Management"
   - Redirect URI: `http://localhost:3001/auth/callback`
4. **Create client secret** in "Certificates & secrets"
5. **Add API permissions**:
   - Microsoft Graph > User.Read
   - Microsoft Graph > User.ReadBasic.All
6. **Copy values** to your server/.env file

## 4. Database Migration

```bash
# Run database migrations
cd server
npm run migrate
```

## 5. Start the Application

```bash
# Start both frontend and backend
npm run dev

# Or start individually:
# Backend only: npm run server:dev
# Frontend only: npm run client:dev
```

## 6. Access the Application

- **Frontend**: http://localhost:8100
- **Backend API**: http://localhost:3001
- **Health Check**: http://localhost:3001/health

## 🔧 Troubleshooting

### If you encounter issues:

1. **Check the TROUBLESHOOTING.md file** for detailed solutions
2. **Verify all environment variables** are set correctly
3. **Ensure PostgreSQL is running** and accessible
4. **Check Azure AD configuration** matches your app registration

### Common Commands:

```bash
# Check if services are running
curl http://localhost:3001/health

# View logs
npm run server:dev  # Backend logs
npm run client:dev # Frontend logs

# Reset database
cd server && npm run migrate
```

## 📱 Testing the Application

1. **Open**: http://localhost:8100
2. **Click**: "Sign in with Azure AD"
3. **Login** with your Azure AD credentials
4. **Explore** the dashboard and features

## 🎯 Next Steps

- Configure your Azure AD app registration
- Set up your database
- Customize the application for your needs
- Deploy to production when ready

## 📚 Documentation

- **Full Setup Guide**: README.md
- **Troubleshooting**: TROUBLESHOOTING.md
- **API Documentation**: Available in README.md

---

**Need Help?** Check the troubleshooting guide or review the main README.md for detailed instructions.
