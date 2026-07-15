#!/bin/bash
cd "$(dirname "$0")"
echo "========================================================="
echo "  ONG KGA - Droit a la Vie"
echo "  Demarrage du site en local..."
echo "========================================================="
echo ""
echo "Une fois demarre, ouvrez votre navigateur a l'adresse :"
echo "  http://localhost:8000"
echo ""
echo "Pour l'espace administrateur, ouvrez :"
echo "  http://localhost:8000/admin/login.html"
echo ""
echo "(Laissez cette fenetre ouverte pendant que vous utilisez le site."
echo " Fermez-la, ou faites Ctrl+C, pour arreter le serveur.)"
echo ""

open http://localhost:8000/ 2>/dev/null

if command -v python3 &>/dev/null; then
  python3 -m http.server 8000
elif command -v python &>/dev/null; then
  python -m http.server 8000
else
  echo "Python est introuvable sur cet ordinateur."
  echo "Installez Python (https://python.org/downloads) puis relancez ce fichier,"
  echo "ou utilisez l'extension \"Live Server\" dans Visual Studio Code."
  read -p "Appuyez sur Entrée pour fermer..."
fi
