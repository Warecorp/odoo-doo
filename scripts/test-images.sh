#!/bin/bash

echo "🔍 Odoo Doo Image Troubleshooting"
echo "=================================="
echo ""

# Check if backend is running
echo "1️⃣  Checking if backend is running..."
if curl -s http://localhost:3001/health > /dev/null 2>&1; then
    echo "✅ Backend is running"
else
    echo "❌ Backend is NOT running!"
    echo "   Start it with: cd ~/odoo-doo/backend && npm run dev"
    exit 1
fi
echo ""

# Check symlink
echo "2️⃣  Checking binaries symlink..."
if [ -L ~/odoo-doo/binaries ]; then
    TARGET=$(readlink -f ~/odoo-doo/binaries)
    echo "✅ Symlink exists"
    echo "   Points to: $TARGET"
else
    echo "❌ Symlink missing!"
    echo "   Create it with: ln -s /home/markteskey/odoo-legacy/odoo-data/binaries ~/odoo-doo/binaries"
    exit 1
fi
echo ""

# Check if files exist
echo "3️⃣  Checking if image files exist..."
if ls ~/odoo-doo/binaries/hr_employee/*.png > /dev/null 2>&1; then
    COUNT=$(ls ~/odoo-doo/binaries/hr_employee/*.png | wc -l)
    echo "✅ Found $COUNT image files"
else
    echo "❌ No image files found!"
    exit 1
fi
echo ""

# Test API response
echo "4️⃣  Testing API response for employee 20..."
AVATAR=$(curl -s http://localhost:3001/api/employees/20 | jq -r '.avatar_128')
if [ "$AVATAR" != "null" ] && [ -n "$AVATAR" ]; then
    echo "✅ API returns avatar path: $AVATAR"
else
    echo "❌ API doesn't return avatar path"
    exit 1
fi
echo ""

# Test image serving
echo "5️⃣  Testing if backend serves the image..."
IMAGE_URL="http://localhost:3001/images/$AVATAR"
echo "   Trying: $IMAGE_URL"
HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" "$IMAGE_URL")
if [ "$HTTP_CODE" = "200" ]; then
    echo "✅ Image is accessible (HTTP $HTTP_CODE)"
else
    echo "❌ Image not accessible (HTTP $HTTP_CODE)"
    echo ""
    echo "   Debug info:"
    echo "   - Backend serves from: ~/odoo-doo/binaries/"
    echo "   - Full URL: $IMAGE_URL"
    echo "   - Avatar path from DB: $AVATAR"
fi
echo ""

echo "=================================="
if [ "$HTTP_CODE" = "200" ]; then
    echo "✅ Everything looks good!"
    echo ""
    echo "If images still don't show in browser:"
    echo "1. Clear browser cache (Ctrl+Shift+R)"
    echo "2. Check browser console (F12) for errors"
    echo "3. Restart frontend: cd ~/odoo-doo/frontend && npm run dev"
else
    echo "❌ Issues found - see errors above"
fi
