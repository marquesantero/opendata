## Posso carregar os dez pedidos?

Uma filial reenviou um pedido e informou um preço inválido em outro. Quem atende a filial precisa saber o que corrigir em `lote.csv`. Examine o arquivo antes de editá-lo. Quais linhas você recusaria? Anote os números e os motivos sem copiar dados pessoais.

:::batch

A primeira ocorrência válida de cada pedido fica. Um cancelamento é um estado possível e não invalida o registro. Neste projeto verificamos presença dos IDs, data da compra e preço. O resultado é uma visão reduzida para auditoria.

:::inspect

## Separe pedidos válidos e erros

Complete o bloco marcado em `validate`. Use um conjunto para guardar os IDs aceitos. Se o ID já apareceu, faça `raise ValueError("duplicate")`. Grave o ID no conjunto apenas depois de validar os campos.

:::validator

O programa recebe o caminho do arquivo pelo terminal. O bloco `if __name__ == "__main__"` chama main quando você executa o script. Ao importar validate nos testes, ele fica de fora. O leitor verifica o cabeçalho antes de começar. A saída de erros tem apenas a linha e a regra violada. A conferência também testa uma linha inválida seguida por duas válidas com o mesmo ID.

## O que muda se rodar duas vezes?

O editor trouxe o seu validador da etapa anterior. Desta vez, a conferência chama `main` duas vezes na mesma pasta e compara os arquivos. Faça o teste com o lote original e depois com a correção.

:::replay

Essa propriedade é a **idempotência**. Repetir a mesma entrada produz o mesmo estado final. Com a correção, só o pedido 1004 deve mudar de 15000 para 15500 centavos. Os arquivos desta demonstração são locais e não têm publicação atômica.

## Outra pessoa conseguiria rodar seu programa?

A filial corrigiu só o preço de um pedido e reenviou o arquivo inteiro. Você autorizaria uma nova execução? Escreva a resposta com a evidência, o comando para reproduzir e uma condição que faria você parar.

:::handoff

Baixe o programa, os testes e os três CSVs na mesma pasta. Rode `python programa.py lote.csv` e `python teste.py`. O teste adicional usa também falhas.csv. A decisão escrita fica para revisão humana.

:::notes
