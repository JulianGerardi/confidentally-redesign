#!/bin/zsh
# Copia la web de 09-final y la sube a GitHub Pages (https://juliangerardi.github.io/confidentally-redesign/)
set -e
SRC=~/Desktop/Claude/confidentally-redesign/09-final
cd "${0:A:h}"
rsync -a --delete --exclude 'ref/' "$SRC/img/" img/
rsync -a --delete --exclude 'ref-gen/' --exclude '*.py' --exclude '*.mjs' --exclude 'README.md' "$SRC/intro/" intro/
cp "$SRC/index.html" "$SRC/intro-variants.html" .
touch .nojekyll
git add -A && git commit -qm "Actualizar web $(date '+%Y-%m-%d %H:%M')" && git push -q || echo "Sin cambios"
