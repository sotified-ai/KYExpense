@echo off
echo "Installing Backend Dependencies..."
cd backend
call npm install
cd ..

echo "Checking for Docker..."
docker -v >nul 2>&1
if %errorlevel% neq 0 (
    echo "Docker not found in PATH. Please install Docker Desktop."
) else (
    echo "Building Docker Services..."
    docker-compose build
)

echo "Checking for Flutter..."
flutter --version >nul 2>&1
if %errorlevel% neq 0 (
    echo "Flutter not found in PATH. Please install Flutter SDK."
) else (
    echo "Setting up Mobile App..."
    cd mobile
    call flutter pub get
    cd ..
)

echo "Setup Complete (check for errors above)."
pause
