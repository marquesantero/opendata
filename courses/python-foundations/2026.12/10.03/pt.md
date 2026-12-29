## Cada estante tem seu próprio saldo

Uma leitora pede dois livros. A estante A tem três exemplares e a B tem um. Você atende o pedido pela A. Agora chega outra pessoa e pede mais dois da mesma estante. O que o sistema deveria fazer?

O saldo de cada estante precisa ficar entre zero e a capacidade inicial, mesmo depois de um pedido recusado. Uma regra que continua valendo depois de cada operação é uma **invariante**.

:::predict

## Siga um pedido na memória

Quando você chama `a.retirar(2)`, como o programa sabe de qual estante tirar os livros? O Python passa `a` como primeiro argumento do método. Lá dentro, esse argumento recebe o nome `self`. Assim, `self._saldo` consulta o saldo daquela estante, que `__init__` preparou com todos os exemplares disponíveis.

**Experimente antes de corrigir**

Execute o código inicial e abra o segundo caso. Há dois exemplares e alguém pede três. Em qual linha o saldo sai do intervalo permitido? Selecione **Programa** na lista de chamadas e compare `a` e `b`. O método `__repr__` ajuda a ler o painel. `Estante(2/3)` indica dois exemplares disponíveis de um total de três.

**Recuse o pedido sem mexer no saldo**

Corrija `retirar` e `devolver`. Cada método recebe um inteiro. Aceite apenas quantidades positivas que mantenham o saldo dentro dos limites. Se o pedido for válido, atualize o saldo e devolva `True`. Se precisar recusar, devolva `False` e deixe a estante como estava.

:::shelves

## Quem pode alterar o saldo?

Com `@property`, você pode ler `a.saldo` sem chamar um método com parênteses. Esta classe só define a leitura da propriedade. O que acontece se você tentar `a.saldo = 50` depois de criar a estante?

Agora imagine alguém alterando `a._saldo` diretamente. Que verificação dos seus métodos essa pessoa deixaria de fazer?

:::review
