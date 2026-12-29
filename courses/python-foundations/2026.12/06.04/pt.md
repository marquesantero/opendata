## Qual linha precisa de correção?

Cada registro contém uma referência particular e uma quantidade em texto. O suporte precisa saber qual linha corrigir. Copiar o registro inteiro na mensagem exporia dados desnecessários. Use apenas os dados fictícios do exercício.

A quantidade precisa ser um inteiro maior que zero. Essa é a **pré-condição** para aceitar o pedido. A conversão de "0" funciona, mas o pedido continua inválido. Use `raise ValueError("quantidade inválida")` para sinalizar essa falha.

:::predict

## Continue depois da rejeição

Use `enumerate(linhas, start=1)` para obter o número e o registro juntos. Em `for i, (ref, texto) in ...`, o primeiro nome recebe o número e o par recebe os dois campos. Uma **f-string** como `f"Linha {i}"` coloca o valor de i na mensagem.

Mantenha o tratamento dentro do laço. Em uma função auxiliar, converta a quantidade e rejeite zero e negativos. Capture apenas `ValueError`. Monte uma mensagem fixa sem incluir o texto recebido nem a mensagem original da conversão.

O número no relatório identifica a linha dos **dados**. O traceback aponta para uma linha do **programa**. Anote os dois durante a investigação.

:::report

## O que enviar ao suporte?

Prepare uma nota para quem vai receber o lote. Use o primeiro cenário e indique os registros aceitos, a correção necessária e como testar o reenvio. O que muda quando o problema é de integração?

:::review
