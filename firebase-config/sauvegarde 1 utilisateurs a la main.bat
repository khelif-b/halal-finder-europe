@echo off
setlocal

cd /d "C:\Autoentrepreneur\halal_finder-eu\firebase-config"

echo ================================
echo = SAUVEGARDE UTILISATEURS AUTH =
echo ================================
echo.
echo Dossier courant : %CD%
echo.

echo [1] Projet courant :
firebase projects:list
echo.
pause

echo [2] Selection du projet finder-halal-europe...
firebase use finder-halal-europe
echo.
pause

echo [3] Export des utilisateurs vers auth_users.json...
firebase auth:export auth_users.json --format=json
echo.
echo --- Contenu du dossier apres export ---
dir auth_users.json
echo.
pause

echo.
echo ✅ Sauvegarde terminee : %CD%\auth_users.json
echo Appuyez sur une touche pour fermer.
pause >nul

endlocal
