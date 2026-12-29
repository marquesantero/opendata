## Uma estante não pode emprestar pela outra

No balcão, a consulta virou uma operação real. Depois de cada retirada, o próximo pedido precisa ver o novo saldo. Ele deve permanecer entre zero e a capacidade inicial. Uma condição que precisa continuar verdadeira após cada operação é uma **invariante**.

O método `__init__` prepara cada nova estante. Em `a.retirar(1)`, Python passa a própria estante como primeiro argumento. Por convenção esse argumento se chama self.

:::predict

## Guarde o saldo na própria estante

O editor já separa o saldo interno da leitura pública. Com `@property`, podemos consultar `a.saldo` sem parênteses. Como não definimos uma função de escrita para essa propriedade, a atribuição direta falha.

Corrija os dois métodos. Cada um recebe uma quantidade inteira, devolve True se conseguir atender ao pedido e False se recusar. Confira o saldo antes de mudar qualquer coisa. A capacidade inicial é um inteiro não negativo.

O método `__repr__` define como uma estante aparece no painel. Leia Estante(2/3) como dois exemplares disponíveis de um total de três. Depois de executar, selecione o primeiro caso e avance até a primeira retirada. Na lista de chamadas, selecione Programa para comparar as estantes a e b lado a lado na memória.

:::shelves

## Uma alteração por fora

Tente escrever em `a.saldo` depois de criar a estante. Por que guardar a contagem em um campo interno ainda exige cuidado de quem mantém o código?

:::review
