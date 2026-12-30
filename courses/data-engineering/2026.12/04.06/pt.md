## Você consegue reproduzir o relatório de ontem?

Seu relatório de ontem mostra um valor diferente do que aparece hoje. A equipe guardou duas edições do caixa em `published`. Procure em `releases` a data de corte de cada edição e o motivo da nova publicação. Qual delas você usaria para reproduzir o que viu ontem?

:::versions

Cada snapshot guarda os registros conhecidos até o corte. O mesmo evento pode aparecer nas duas edições. A chave da publicação é o par edição e evento. Abra o SQL de carga para ver a cópia de cada edição.

## Por que o caixa passou de mil reais?

Alguém somou as duas versões de fevereiro. Separe as edições e mostre o código e o total de cada uma, na ordem de publicação.

:::compare

R$ 1.040 soma duas leituras do mesmo período. O painel deve indicar a edição consultada. Neste caso, R$ 530 reproduz o primeiro envio e R$ 510 mostra a revisão.

## Qual linha mudou de uma edição para a outra?

Compare as edições pelo código do evento. Rode a consulta com FULL JOIN e depois com INNER JOIN. Qual delas deixa uma inclusão desaparecer?

:::delta

NULL em old_amount significa que E09 ainda não estava na cópia. Usamos zero apenas na conta da diferença. Se uma data também puder mudar, inclua essa coluna na comparação.

## E se a origem mudar depois do envio?

Na cópia de teste, altere o estorno para −R$ 30. Confira as duas edições já fechadas e o saldo da fonte atual. Escreva uma nota curta sobre o que exigiria uma terceira edição.

:::replay

A alteração afeta a leitura ao vivo. As cópias preservam o que foi enviado. Antes de republicar, confirme a correção com o Financeiro, registre a versão da regra e avise quem consumiu o relatório.

:::model-release-note
