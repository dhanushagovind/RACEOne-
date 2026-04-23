#!/bin/bash

# RACE Redeem - Setup Script

echo "RACE Redeem Setup"
echo "-----------------------------------------"

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "ERROR: Node.js is not installed. Please install Node.js version 18 or higher."
    exit 1
fi

# Check Node.js version
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "ERROR: Node.js version 18 or higher is required. Current version: $(node -v)"
    exit 1
fi

echo "Node.js version detected: $(node -v)"

# Install dependencies
echo "Installing project dependencies..."
npm install

if [ $? -ne 0 ]; then
    echo "ERROR: Dependency installation failed."
    exit 1
fi

# Create data directory
echo "Creating data directory..."
mkdir -p data

# Check if .env exists
if [ ! -f .env ]; then
    echo "Creating .env file from template..."
    cp .env.example .env
    
    # Generate session secret
    if command -v openssl &> /dev/null; then
        SESSION_SECRET=$(openssl rand -base64 32)
        sed -i "s/your-super-secret-session-key-change-this-in-production/$SESSION_SECRET/g" .env
        echo "Session secret generated successfully."
    else
        echo "WARNING: OpenSSL not found. Please manually configure SESSION_SECRET in the .env file."
    fi
else
    echo ".env configuration file already exists."
fi

# Run Prisma migrations
echo "Initializing database..."
npx prisma migrate dev --name init

if [ $? -ne 0 ]; then
    echo "ERROR: Database migration failed."
    exit 1
fi

# Generate Prisma client
echo "Generating Prisma client..."
npx prisma generate

# Seed database
echo "Seeding database..."
npm run db:seed

echo ""
echo "Setup completed successfully."
echo ""
echo "Application start commands:"
echo "  Development: npm run dev"
echo "  Production:  npm run build && npm start"
echo ""
echo "Application URL: http://localhost:3000"
echo ""
echo "Default login credentials:"
echo "  Username: admin"
echo "  Password: admin123"
echo ""
echo "IMPORTANT: Change the default password after the first login."
echo "-----------------------------------------"
