#!/bin/bash

echo "🚀 Starting Odoo Doo Import..."
echo ""

# Check if data directory exists
if [ ! -d "/home/markteskey/odoo-legacy/odoo-data" ]; then
    echo "❌ Error: Odoo data directory not found at /home/markteskey/odoo-legacy/odoo-data"
    exit 1
fi

# Navigate to backend
cd "$(dirname "$0")/../backend"

# Check if database already exists
if [ -f "database.sqlite" ]; then
    echo "⚠️  Database already exists at backend/database.sqlite"
    read -p "Do you want to delete it and re-import? (y/n) " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        rm database.sqlite
        echo "✅ Deleted existing database"
    else
        echo "ℹ️  Keeping existing database. Exiting."
        exit 0
    fi
fi

echo ""
echo "📊 Starting import (this may take 2-3 minutes)..."
echo ""

# Run import
node src/import/import-json.js

if [ $? -eq 0 ]; then
    echo ""
    echo "✨ Import complete!"
    echo ""
    echo "Next steps:"
    echo "1. Start the backend: cd backend && npm run dev"
    echo "2. Start the frontend: cd frontend && npm run dev"
    echo "3. Open http://localhost:3000 in your browser"
    echo ""
else
    echo ""
    echo "❌ Import failed. Check the error messages above."
    exit 1
fi
