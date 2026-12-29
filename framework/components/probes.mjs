// These calls are shown beside the editor and appended to the downloaded file.
// Only the framework supplies executable checks. Each pair uses the lesson's vocabulary.
export const probes={
  balance:[
    'print(saldo(livres, pedido), saldo(pedido=0, livres=livres))',
    'print(balance(free, request), balance(request=0, free=free))'
  ],
  scope:[
    'print(cotar(grupo), taxa)',
    'print(quote(group), fee)'
  ],
  register:[
    `a = registrar(primeiro)
b = registrar(segundo)
c = registrar(primeiro, fila)
print(a, b, c, c is fila, a is b)`,
    `a = register(first)
b = register(second)
c = register(first, queue)
print(a, b, c, c is queue, a is b)`
  ],
  policy:[
    `def par(n):
    return n % 2 == 0
def grande(n):
    return n >= 4
print(filtrar(grupos, par), filtrar(grupos, grande), grupos)`,
    `def even(n):
    return n % 2 == 0
def large(n):
    return n >= 4
print(select_groups(groups, even), select_groups(groups, large), groups)`
  ],
  reserve:[
    `def normal(n, vagas):
    return n <= vagas
def guardar(n, vagas):
    return n < vagas
def especial(n, vagas):
    return n <= vagas and n == alvo
for regra in (normal, guardar, especial, normal):
    resultado = reservar(fila, livres, regra)
    print(resultado)
print(fila)`,
    `def regular(n, seats):
    return n <= seats
def hold(n, seats):
    return n < seats
def special(n, seats):
    return n <= seats and n == target
for rule in (regular, hold, special, regular):
    result = reserve(queue, free, rule)
    print(result)
print(queue)`
  ],
  limited:[
    'print(repr(reservar(fila, livres, dupla)))\nprint(repr(dupla(alvo, livres)))',
    'print(repr(reserve(queue, free, pair)))\nprint(repr(pair(target, free)))'
  ],
  diagnose:['print(total(texto, preco))','print(total(text, price))'],
  lookup:['print(consultar(codigo), consultar("A"))','print(lookup(code), lookup("A"))'],
  convert:[
    `try:
    print(repr(ler(texto)))
except TypeError:
    print("TypeError")`,
    `try:
    print(repr(parse(text)))
except TypeError:
    print("TypeError")`
  ],
  report:[
    `try:
    print(repr(conferir(linhas)))
except TypeError:
    print("TypeError")`,
    `try:
    print(repr(check(rows)))
except TypeError:
    print("TypeError")`
  ],
  // F07 to F09
  lines:[
    `from pathlib import Path
from tempfile import TemporaryDirectory
with TemporaryDirectory() as pasta:
    origem = Path(pasta) / "A.csv"
    origem.write_bytes(texto.encode("utf-8"))
    print(contar(origem))`,
    `from pathlib import Path
from tempfile import TemporaryDirectory
with TemporaryDirectory() as folder:
    source = Path(folder) / "A.csv"
    source.write_bytes(text.encode("utf-8"))
    print(count(source))`
  ],
  csvrows:[
    `from pathlib import Path
from tempfile import TemporaryDirectory
with TemporaryDirectory() as pasta:
    origem = Path(pasta) / "A.csv"
    origem.write_bytes(texto.encode("utf-8"))
    print(ler(origem))`,
    `from pathlib import Path
from tempfile import TemporaryDirectory
with TemporaryDirectory() as folder:
    source = Path(folder) / "A.csv"
    source.write_bytes(text.encode("utf-8"))
    print(read(source))`
  ],
  roundtrip:[
    `from pathlib import Path
from tempfile import TemporaryDirectory
with TemporaryDirectory() as pasta:
    origem = Path(pasta) / "A.csv"
    origem.write_bytes(texto.encode("utf-8"))
    import json
    destino = origem.with_suffix(".json")
    print(exportar(origem, destino))
    print(json.loads(destino.read_text(encoding="utf-8")))`,
    `from pathlib import Path
from tempfile import TemporaryDirectory
with TemporaryDirectory() as folder:
    source = Path(folder) / "A.csv"
    source.write_bytes(text.encode("utf-8"))
    import json
    target = source.with_suffix(".json")
    print(export(source, target))
    print(json.loads(target.read_text(encoding="utf-8")))`
  ],
  sales:[
    `it = vendas(iter(valores))
print(next(it, None), list(it))`,
    `it = sales(iter(values))
print(next(it, None), list(it))`
  ],
  batches:[
    `print(list(lotes(iter(itens), tamanho)))`,
    `print(list(batches(iter(items), size)))`
  ],
  sample:[
    `from tempfile import TemporaryDirectory
from pathlib import Path
class ReadAhead(Exception):
    pass

_reads = []
def monitor(arquivo):
    aceitas = 0
    while True:
        if aceitas == limite:
            raise ReadAhead(len(_reads) + 1)
        linha = next(arquivo, None)
        if linha is None:
            return
        valor = int(linha)
        _reads.append(valor)
        if valor > 0:
            aceitas += 1
        yield valor

with TemporaryDirectory() as pasta:
    p = Path(pasta) / "A.txt"
    p.write_text("".join(f"{v}\\n" for v in valores), encoding="utf-8")
    with p.open(encoding="utf-8") as arquivo:
        print(amostra(monitor(arquivo), limite), len(_reads))`,
    `from tempfile import TemporaryDirectory
from pathlib import Path
class ReadAhead(Exception):
    pass

_reads = []
def monitor(file):
    accepted = 0
    while True:
        if accepted == limit:
            raise ReadAhead(len(_reads) + 1)
        line = next(file, None)
        if line is None:
            return
        value = int(line)
        _reads.append(value)
        if value > 0:
            accepted += 1
        yield value

with TemporaryDirectory() as folder:
    p = Path(folder) / "A.txt"
    p.write_text("".join(f"{v}\\n" for v in values), encoding="utf-8")
    with p.open(encoding="utf-8") as file:
        print(sample(monitor(file), limit), len(_reads))`
  ],
  imports:[
    `print(viagens(pessoas, lugares))`,
    `print(trips(people, seats))`
  ],
  entry:[
    `print(viagens(pessoas, lugares))`,
    `print(trips(people, seats))`
  ],
  environment:[
    `print(pronto(prefixo, base, maior, menor))`,
    `print(ready(prefix, base, major, minor))`
  ],
  versions:[
    `print(conferir(pacotes, alvo))`,
    `print(check(packages, target))`
  ]
}
export const calls=(block,lang)=>block.probe?probes[block.probe][Number(lang==='en')]:''
