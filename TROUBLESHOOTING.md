# Troubleshooting Guide

## Common Installation Issues

### 1. Dependency Conflicts

If you encounter dependency conflicts during installation:

```bash
# Clear npm cache
npm cache clean --force

# Delete node_modules and package-lock.json
rm -rf node_modules package-lock.json

# Install with legacy peer deps
npm install --legacy-peer-deps
```

### 2. React Router Version Conflicts

The project uses React Router v5 to be compatible with Ionic React Router. If you see version conflicts:

```bash
# In client directory
cd client
npm install react-router@5.3.4 react-router-dom@5.3.4 --save
```

### 3. jwks-client Version Issues

If you get "No matching version found for jwks-client@^3.0.1":

```bash
# In server directory
cd server
npm install jwks-client@3.0.0 --save
```

### 4. Ionic React Router Issues

If you encounter issues with Ionic React Router:

```bash
# Update to compatible versions
cd client
npm install @ionic/react@7.8.6 @ionic/react-router@7.8.6 --save
```

### 5. TypeScript Errors

If you see TypeScript errors related to React Router:

```bash
# Install compatible type definitions
cd client
npm install @types/react-router@5.1.20 @types/react-router-dom@5.3.3 --save-dev
```

## Alternative Installation Methods

### Method 1: Use Yarn Instead of npm

```bash
# Install yarn globally
npm install -g yarn

# Install dependencies with yarn
yarn install
```

### Method 2: Use npm with --force

```bash
# Install with force flag
npm install --force
```

### Method 3: Manual Dependency Resolution

1. Install core dependencies first:
```bash
npm install react react-dom
```

2. Install Ionic dependencies:
```bash
npm install @ionic/react@7.8.6 @ionic/react-router@7.8.6
```

3. Install React Router:
```bash
npm install react-router@5.3.4 react-router-dom@5.3.4
```

4. Install remaining dependencies:
```bash
npm install
```

## Environment Setup Issues

### 1. Missing Environment Files

Create the required environment files:

```bash
# Server environment
cp server/env.example server/.env

# Client environment
cp client/env.example client/.env
```

### 2. Database Connection Issues

Ensure PostgreSQL is running and accessible:

```bash
# Check if PostgreSQL is running
sudo systemctl status postgresql

# Start PostgreSQL if not running
sudo systemctl start postgresql
```

### 3. Azure AD Configuration Issues

Verify your Azure AD configuration:

1. Check tenant ID, client ID, and client secret
2. Ensure redirect URI is correctly configured
3. Verify app permissions are granted

## Runtime Issues

### 1. CORS Errors

If you see CORS errors:

1. Check FRONTEND_URL in server/.env
2. Verify REACT_APP_API_URL in client/.env
3. Ensure both URLs match your setup

### 2. Authentication Failures

If authentication fails:

1. Verify Azure AD configuration
2. Check JWT_SECRET is set
3. Ensure database connection is working
4. Check token expiration settings

### 3. Database Migration Issues

If database migrations fail:

```bash
# Check database connection
cd server
node -e "const pool = require('./config/database'); pool.query('SELECT 1').then(() => console.log('DB OK')).catch(console.error);"

# Run migrations manually
npm run migrate
```

## Performance Issues

### 1. Slow Build Times

```bash
# Use npm ci for faster installs
npm ci

# Clear cache regularly
npm cache clean --force
```

### 2. Memory Issues

```bash
# Increase Node.js memory limit
export NODE_OPTIONS="--max-old-space-size=4096"
```

## Getting Help

If you continue to experience issues:

1. Check the console output for specific error messages
2. Verify all environment variables are set correctly
3. Ensure all dependencies are installed
4. Check that all services (PostgreSQL, Azure AD) are accessible
5. Review the main README.md for setup instructions

## Quick Fix Commands

```bash
# Complete reset and reinstall
rm -rf node_modules package-lock.json
npm cache clean --force
npm install --legacy-peer-deps

# Server only
cd server
rm -rf node_modules package-lock.json
npm install

# Client only
cd client
rm -rf node_modules package-lock.json
npm install
```
