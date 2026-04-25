@echo off
echo ==========================================
echo   BTC DNA Verification System - Setup
echo ==========================================

:: 1. Backend Setup
echo [1/3] Setting up Backend...
cd backend
if not exist venv (
    python -m venv venv
)
call venv\Scripts\activate
python -m pip install --upgrade pip
pip install -r requirements.txt
if %ERRORLEVEL% NEQ 0 (
    echo [!] Error installing backend dependencies.
) else (
    echo [OK] Backend dependencies installed.
)
cd ..

:: 2. Frontend Setup
echo [2/3] Setting up Frontend...
cd frontend
call "C:\Program Files\nodejs\npm.cmd" install
if %ERRORLEVEL% NEQ 0 (
    echo [!] Error installing frontend dependencies.
) else (
    echo [OK] Frontend dependencies installed.
)
cd ..

:: 3. Final Checks
echo [3/3] Final Checks...
if not exist backend\.env (
    echo [!] Warning: backend/.env file not found. Please copy .env.example to .env and configure it.
)

echo ==========================================
echo   Setup Complete!
echo   To start the backend: cd backend ^& venv\Scripts\activate ^& python main.py
echo   To start the frontend: cd frontend ^& npm run dev
echo ==========================================
pause
