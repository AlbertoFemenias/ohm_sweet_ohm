"""Junta varias capturas en una hoja de contactos. Uso: python3 tools/hoja.py salida.png a.png b.png ..."""
import sys
from PIL import Image
out = sys.argv[1]; fs = sys.argv[2:]; W=760; H=428
S = Image.new('RGB', (W*2, H*((len(fs)+1)//2)))
for i,f in enumerate(fs): S.paste(Image.open(f).resize((W,H)), ((i%2)*W,(i//2)*H))
S.save(out)
