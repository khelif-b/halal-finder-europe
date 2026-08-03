@echo off
setlocal

cd /d "C:\Autoentrepreneur\halal_finder-eu"

if not exist "scripts\geocode-firestore.mjs" (
  echo Script introuvable : scripts\geocode-firestore.mjs
  pause
  exit /b 1
)

if not exist "scripts\service-account.json" (
  echo service-account.json introuvable dans scripts
  pause
  exit /b 1
)

echo Lancement du geocoding...
node scripts\geocode-firestore.mjs

echo.
echo Script termine.
pause