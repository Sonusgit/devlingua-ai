@echo off
echo ========================================
echo   DevLingua AI - Starting Backend
echo ========================================
echo.

cd backend

echo Checking if virtual environment exists...
if not exist "venv" (
    echo Creating virtual environment...
    python -m venv venv
    echo.
)

echo Activating virtual environment...
call venv\Scripts\activate

echo.
echo Installing/Updating dependencies...
pip install -r requirements.txt

echo.
echo ========================================
echo   Starting Flask Server
echo ========================================
echo.
echo Backend will run at: http://localhost:5000
echo Press Ctrl+C to stop
echo.

python app.py

pause