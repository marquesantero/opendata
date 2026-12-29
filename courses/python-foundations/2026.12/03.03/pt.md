## O primeiro grupo está na posição zero

Para localizar um grupo, use um **índice**. Se `fila = [4, 2, 1]`, então `fila[0]` vale 4 e `fila[2]` vale 1. A posição 3 já está fora da lista.

O que impede o programa de consultar a posição 3? Antes de cada volta, `while i < len(fila):` compara a posição com o tamanho da fila. Começando em zero e avançando uma posição por vez, você só entra no laço enquanto houver um grupo para consultar.

:::index

## A mesma posição outra vez

Execute a versão com defeito. O painel limita o número de passos. Você também pode usar **Parar**. Compare duas visitas à soma. Qual nome deveria mudar para que a condição pudesse ficar falsa?

:::walk

## Um erro diferente na mesma linha

Depois de corrigir o avanço, troque `<` por `<=` e execute. Procure **IndexError**. Quando i se iguala ao tamanho da lista, não há elemento para ler. Desfaça a alteração e teste de novo.

:::boundary
