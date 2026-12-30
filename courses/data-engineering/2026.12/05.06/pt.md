## Uma coluna nova derruba o consumidor?

O parceiro acrescentou a coluna source. Uma equipe exige a lista exata de campos e outra lê só os que usa. Compare o que acontece com a mesma entrega em cada caso. Se amanhã precisarem dessa coluna, o que poderão recuperar do arquivo original?

:::extension

Uma extensão opcional pode ser compatível para um leitor e quebrar outro. Combine a mudança com os consumidores e mantenha testes para as duas versões.

## O valor virou um objeto

Um novo produtor passou a enviar valor e moeda juntos. Processe essa linha e examine o motivo da rejeição. Abra o registro bruto e confirme que o valor não virou zero.

:::schema

Uma quarentena útil preserva a referência ao original, a razão e a versão do leitor. Defina quem corrige o problema e até quando. O exemplo conserva a linha original e a decisão. Você vai registrar a versão da correção na próxima atividade.

## Como aceitar BRL sem converter USD por engano?

O adaptador recebe inteiros antigos e objetos novos. Corrija a validação para aceitar apenas inteiros em BRL, incluindo zero. Recuse booleanos, texto, moeda ausente e valores negativos. Anote qual versão da regra aprovaria.

:::adapter

O contrato da loja usa reais inteiros. Um valor em dólares exige outra regra de negócio, com fonte e data de câmbio. Uma conversão silenciosa alteraria o significado do saldo.

:::adapter-note

## Como liberar apenas a linha corrigida?

Reabra o original da quarentena, aplique o adaptador aprovado e reenvie a linha normalizada duas vezes. Observe o primeiro crédito e o segundo processamento. Confira o valor preservado na evidência.

:::redrive

A correção preserva a chave e a versão de origem. O adaptador tem versão própria. Registre a ligação entre a rejeição e o reprocessamento e só resolva o alerta quando o destino confirmar a escrita.
