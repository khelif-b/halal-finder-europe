@echo off
setlocal

REM Chemin du dossier de travail
set "WORKDIR=C:\Autoentrepreneur\halal_finder-eu\sauve-bases"

cd /d "%WORKDIR%"

echo === Export Firestore vers JSON ===

REM 1) Initialiser npm si package.json absent
if not exist package.json (
  echo Initialisation npm...
  npm init -y
)

REM 2) Installer firebase-admin si absent
call npm list firebase-admin >nul 2>&1
if errorlevel 1 (
  echo Installation de firebase-admin...
  npm install firebase-admin
)

REM 3) Lancer le script Node
echo Lancement de exportFirestore.js...
node exportFirestore.js

echo.
echo Terminé. Appuyez sur une touche pour fermer.
pause >nul

endlocal
