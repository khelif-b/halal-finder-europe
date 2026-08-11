@echo off
set "PROJECT_DIR=C:\autoentrepreneur\halal_finder-eu"

powershell.exe -Command ^
 "Start-Process powershell.exe -Verb RunAs -ArgumentList '-NoExit','-Command','cd \"%PROJECT_DIR%\"; node scripts/check-restaurants-coords.mjs'"
