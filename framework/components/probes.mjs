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
  ]
}
export const calls=(block,lang)=>block.probe?probes[block.probe][Number(lang==='en')]:''
