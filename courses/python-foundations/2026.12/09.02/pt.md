## Importar sem imprimir

Uma colega importa a função de viagens para calcular um orçamento. Um relatório aparece antes mesmo de ela chamar a função. A chamada solta de main no fim do arquivo explica a surpresa.

Como o mesmo arquivo pode saber se foi chamado diretamente ou importado por uma colega? O Python preenche `__name__` com `"__main__"` no arquivo que inicia o programa. Quando importa o arquivo como módulo, usa o nome do módulo.

:::predict

## Decida quando chamar main

Mantenha as definições disponíveis em ambos os casos. Coloque apenas a chamada de main sob `if __name__ == "__main__":`. Recue a chamada quatro espaços.

O painel simula esses dois valores de __name__. A variável direto identifica o cenário. Use o nome especial no programa. Ao final, o teste chama a função de cálculo e imprime o número, inclusive no caso de importação.

:::entry

## Execute como pacote

No kit, localize __main__.py e o ponto antes de policy. Por que o roteiro manda executar `python -m counter` a partir da pasta que contém counter? Você vai testar isso depois de preparar o ambiente.

:::review
