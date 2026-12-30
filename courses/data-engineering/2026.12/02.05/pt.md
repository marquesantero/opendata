## Por que 007 ainda precisa de aspas?

O relatório precisa mostrar quanto cada loja vendeu sem confundir 007 com 7. Rode o leitor e compare o resultado com os nomes das colunas na primeira linha do CSV. Acrescente `amount` à linha que já mostra o pedido e a loja.

:::read

`with` fecha o arquivo ao fim do bloco. A codificação UTF-8 cuida dos acentos. `newline=""` deixa o leitor de CSV tratar as quebras de linha. `DictReader` entrega um dicionário por vez e preserva os valores como texto.

## Para onde foi o último centavo?

Um real tem 100 centavos. Veja o que acontece com 0,29 ao converter para um número binário com `float`. Compare com a conta feita a partir do texto original.

:::money

Para estes preços, combinamos aceitar apenas valores não negativos com até duas casas. Teste também 12.50. Para rejeitar 12.505 antes de converter, vamos verificar a escrita do preço.

## Qual preço precisa voltar para a loja?

O caixa só aceita de 1 a 12 dígitos inteiros e, se houver ponto, uma ou duas casas. Experimente um preço negativo e uma vírgula. O que acontece depois da primeira falha?

:::errors

`re.fullmatch` testa o texto inteiro. `[0-9]` aceita um dígito. As chaves definem quantas repetições cabem. O padrão `[.]` exige um ponto. Sem os colchetes, o ponto também aceitaria a vírgula de `12,50` ou a letra de `1e2`. O bloco `except` captura só o erro previsto. A próxima volta do laço ainda acontece.

## Duas linhas com defeito. E as outras seis?

Abra a prévia de `falhas.csv`. Há uma data impossível e um preço inválido. Antes de rodar, localize os dois problemas. Depois abra o JSON produzido e verifique os pedidos preservados.

:::output

`fromisoformat` valida a data no calendário. `continue` pula para o próximo pedido. Com uma linha física por pedido, `line_num` localiza a falha. `json.dumps` transforma a lista em texto JSON. Só gravamos o campo e a linha do erro.
