#!/bin/bash

echo "🚀 Starting Odoo Doo"
echo "===================="
echo ""
echo "This will start both backend and frontend servers."
echo "Press Ctrl+C to stop both servers."
echo ""

# Function to cleanup on exit
cleanup() {
    echo ""
    echo "🛑 Stopping servers..."
    kill $BACKEND_PID $FRONTEND_PID 2>/dev/null
    exit 0
}

trap cleanup EXIT INT TERM

# Start backend
echo "1️⃣  Starting backend..."
cd ~/odoo-doo/backend
npm run dev > /tmp/odoo-backend.log 2>&1 &
BACKEND_PID=$!
echo "   Backend PID: $BACKEND_PID"
echo "   Logs: /tmp/odoo-backend.log"

# Wait for backend to start
echo "   Waiting for backend to start..."
for i in {1..10}; do
    if curl -s http://localhost:3001/health > /dev/null 2>&1; then
        echo "   ✅ Backend ready on http://localhost:3001"
        break
    fi
    sleep 1
done

echo ""

# Start frontend
echo "2️⃣  Starting frontend..."
cd ~/odoo-doo/frontend
npm run dev > /tmp/odoo-frontend.log 2>&1 &
FRONTEND_PID=$!
echo "   Frontend PID: $FRONTEND_PID"
echo "   Logs: /tmp/odoo-frontend.log"

echo ""
echo "✨ Both servers starting..."
echo ""
echo "📍 URLs:"
echo "   Frontend: http://localhost:3000"
echo "   Backend:  http://localhost:3001"
echo ""
echo "📋 Logs:"
echo "   Backend:  tail -f /tmp/odoo-backend.log"
echo "   Frontend: tail -f /tmp/odoo-frontend.log"
echo ""
echo "🛑 Press Ctrl+C to stop both servers"
echo ""

# Wait for user to stop
wait
