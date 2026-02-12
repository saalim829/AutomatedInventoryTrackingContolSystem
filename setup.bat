@echo off
echo =======================================
echo Inventory Management System Setup
echo =======================================
echo.

echo Setting up Backend...
cd backend
echo Creating virtual environment...
python -m venv venv
call venv\Scripts\activate
echo Installing Python dependencies...
pip install -r requirements.txt
echo Backend setup complete!
echo.

cd ..
echo Setting up Frontend...
cd frontend
echo Installing Node dependencies...
call npm install
echo Frontend setup complete!
echo.

cd ..
echo =======================================
echo Setup Complete!
echo =======================================
echo.
echo To start the application:
echo 1. Start Backend: cd backend ^&^& venv\Scripts\activate ^&^& python app.py
echo 2. Start Frontend: cd frontend ^&^& npm run dev
echo.
echo Default login:
echo Username: admin
echo Password: admin123
echo.
pause
