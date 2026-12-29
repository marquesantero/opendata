## Um teste que funciona amanhã

Um teste escrito na sexta falhou na segunda. Ele comparava uma data fixa com o dia em que o computador executava o programa.

Para repetir na segunda o que aconteceu na sexta, o teste precisa escolher a data. Passe à função de empréstimo uma função que informa o dia da retirada. O teste pode fornecer a sexta-feira e a biblioteca pode usar seu relógio habitual. Dar a quem chama essa escolha é um exemplo de **injeção de dependência**.

:::predict

## Escolha o dia da retirada

Use `from datetime import timedelta`. Se hoje é uma data, `hoje + timedelta(days=2)` avança dois dias corridos. O prazo zero vence no próprio dia. Os testes usam datas em formato ISO, ano-mês-dia.

Chame o relógio uma única vez. Devolva uma data. O teste chama .isoformat() no resultado e imprime também quantas vezes o relógio foi consultado.

:::clock

## E se o relógio mudar?

Por que guardar a data de uma operação antes de calcular tanto o prazo quanto o cabeçalho do recibo?

:::review
