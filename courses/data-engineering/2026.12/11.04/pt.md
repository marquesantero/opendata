## Um pedido pode aparecer duas vezes no caixa?

O pedido 1001 teve um recebimento e uma devolução. Veja os dois registros e escolha uma chave para cada produto de dados. Identifique quem responde por uma diferença de valor.

:::step-1

Uma venda seguida de um estorno gera dois movimentos no caixa. O segundo reduz o saldo e preserva o registro da venda. Para outra equipe interpretar essas linhas, inclua no contrato o que cada uma representa, sua chave, a unidade do valor e o horário de atualização.

## Todo consumidor precisa de uma API?

Combine o formato de entrega com o trabalho de cada equipe. A operação quer reagir a mudanças, o financeiro quer conferir o dia inteiro e o atendimento precisa localizar um pedido por vez.

:::step-2

O mesmo domínio pode oferecer várias interfaces sob uma regra comum. Documente versão, permissões, como repetir a leitura e qual é o corte de cada entrega.

## Um ajuste fez R$ 80 virar R$ 8.000

Um produtor quer trocar reais por centavos. Teste a troca no mesmo campo. Depois publique uma versão paralela, migre os dois leitores e só retire a versão antiga quando houver evidência de que ninguém mais a usa.

:::step-3

Mesmo sem erro de schema, a mudança pode quebrar a conta. Compare os valores normalizados, monitore leituras antigas por uma janela combinada e mantenha um caminho de volta.

## Gere a versão em centavos

Prepare a v2 de 1º de fevereiro de 2026. A consulta inicial apenas muda o nome. Converta o valor para centavos inteiros, preserve as duas chaves e ordene por event_id.

:::step-4

O financeiro recebe três movimentos, com 8.000, 15.000 e 9.000 centavos. A soma de 32.000 centavos corresponde a R$ 320.
