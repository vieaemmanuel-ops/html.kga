@echo off
title ONG KGA - Serveur local
echo =========================================================
echo   ONG KGA - Droit a la Vie
echo   Demarrage du site en local...
echo =========================================================
echo.
echo Une fois demarre, ouvrez votre navigateur a l'adresse :
echo   http://localhost:8000
echo.
echo Pour l'espace administrateur, ouvrez :
echo   http://localhost:8000/admin/login.html
echo.
echo (Laissez cette fenetre ouverte pendant que vous utilisez le site.
echo  Fermez-la pour arreter le serveur.)
echo.

where python >nul 2>nul
if %errorlevel%==0 (
  start http://localhost:8000/
  python -m http.server 8000
  goto :eof
)

where python3 >nul 2>nul
if %errorlevel%==0 (
  start http://localhost:8000/
  python3 -m http.server 8000
  goto :eof
)

echo Python n'a pas ete trouve sur cet ordinateur.
echo Installez Python (https://python.org/downloads) puis relancez ce fichier,
echo ou utilisez l'extension "Live Server" dans Visual Studio Code.
pause
