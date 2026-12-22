#!/usr/bin/env bash
# Junta la web en _site/: la portada y, cada uno en su ruta, los juegos ya compilados.
# Es el único punto en que los dos proyectos se tocan, y solo copia su dist/.
set -euo pipefail
cd "$(dirname "$0")/.."
rm -rf _site && mkdir -p _site/ohm-sweet-ohm _site/wattville
cp -r portada/web/. _site/
cp ohm-sweet-ohm/dist/*.html _site/ohm-sweet-ohm/
cp wattville/dist/index.html _site/wattville/
# enlaces de cuando Ohm Sweet Ohm estaba solo en la raíz
for f in ohm_sweet_ohm ohm_sweet_ohm_clase; do
  echo "<!DOCTYPE html><meta charset=\"utf-8\"><title>Ohm Sweet Ohm</title><meta http-equiv=\"refresh\" content=\"0;url=ohm-sweet-ohm/$f.html\"><a href=\"ohm-sweet-ohm/$f.html\">Ohm Sweet Ohm</a>" > "_site/$f.html"
done
touch _site/.nojekyll
echo "_site/ lista"
