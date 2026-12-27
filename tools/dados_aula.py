"""Gera o recorte da loja para as aulas que funcionam sem servidor."""
import csv,json
from pathlib import Path
from sys import argv

docs=Path(__file__).resolve().parents[1]/'docs'
data={}
for name in ('orders','items'):
    with (docs/'caso'/f'{name}.csv').open(encoding='utf8',newline='') as f:
        data[name]=list(csv.DictReader(f))
source='// Gerado por tools/dados_aula.py a partir dos dois CSVs da loja.\nconst farolData = '+json.dumps(data,indent=2)+'\n'
target=docs/'aulas'/'dados.js'
if '--write' in argv:
    target.write_text(source)
elif source!=target.read_text():
    raise SystemExit('Atualize os dados com --write')
