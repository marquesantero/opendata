## A primeira chave disponível

Hoje podemos entregar qualquer chave livre, começando pelo menor número. **Enquanto a posição existe** faz uma pergunta antes de cada volta. Se a resposta for sim, o programa executa as instruções dentro de **Repetir** e volta à pergunta.

Imagine que as portas 1 e 2 estejam ocupadas e a 3 esteja livre. Depois de conferir a primeira, como o programa sabe que deve olhar a segunda? Acompanhe o valor de **posição** cada vez que a busca encontra uma porta ocupada.

:::count

## Uma volta sem sair do lugar

Use **Ir ao fim**. Abra o histórico e compare os dois passos que chegaram à mesma linha com a mesma memória. O programa repetiria essa sequência para sempre. Por segurança, o editor interrompe o ciclo.

Em **Repetir**, abaixo do bloco **Se**, corrija a atribuição que mantém a posição igual. Use **Reproduzir** e **Pausar** para acompanhar a memória. A instrução **posição ← posição + 1** lê o valor antigo, soma um e só então guarda o novo valor.

:::lockers

## Depois da última porta

Imagine três portas ocupadas. Ao sair da terceira, a posição passa a 4. O teste do **Enquanto** falha. Só agora o programa chega ao **Devolver 0** que está fora da repetição.

:::decision
