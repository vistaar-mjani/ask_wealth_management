#!/bin/bash

echo "🚀 Installing ASK Wealth Management Portal..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 16 or higher."
    exit 1
fi

# Check Node.js version
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 16 ]; then
    echo "❌ Node.js version 16 or higher is required. Current version: $(node -v)"
    exit 1
fi

echo "✅ Node.js version: $(node -v)"

# Install root dependencies
echo "📦 Installing root dependencies..."
npm install

# Install server dependencies
echo "📦 Installing server dependencies..."
cd server
npm install
cd ..

# Install client dependencies
echo "📦 Installing client dependencies..."
cd client
npm install
cd ..

echo "✅ Installation completed successfully!"
echo ""
echo "🔧 Next steps:"
echo "1. Set up your PostgreSQL database"
echo "2. Configure your Azure AD app registration"
echo "3. Copy server/env.example to server/.env and update the values"
echo "4. Copy client/.env.example to client/.env and update the values"
echo "5. Run database migrations: cd server && npm run migrate"
echo "6. Start the application: npm run dev"
echo ""
echo "📚 For detailed setup instructions, see README.md"
