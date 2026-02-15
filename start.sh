#!/bin/bash

echo "========================================"
echo "  DevLingua AI - Starting Backend"
echo "========================================"
echo ""

cd backend

echo "Checking if virtual environment exists..."
if [ ! -d "venv" ]; then
    echo "Creating virtual environment..."
    python3 -m venv venv
    echo ""
fi

echo "Activating virtual environment..."
source venv/bin/activate

echo ""
echo "Installing/Updating dependencies..."
pip install -r requirements.txt

echo ""
echo "========================================"
echo "  Starting Flask Server"
echo "========================================"
echo ""
echo "Backend will run at: http://localhost:5000"
echo "Press Ctrl+C to stop"
echo ""

python app.py