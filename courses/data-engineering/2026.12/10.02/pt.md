## Por que a execução mais curta custa mais?

Um worker é uma unidade de trabalho que a Farol aluga por tempo de uso. Compare a primeira execução de A com a de B. Cada faixa representa um worker ocupado durante toda a execução.

:::step-1

Uma execução pode acabar antes e ainda consumir mais segundos de trabalho quando somamos todos os workers. Para conferir a fatura simulada, multiplique essa soma por R$ 3 e divida por 3.600. O arquivo runs.csv traz três execuções por configuração e deixa de fora a inicialização e os custos fixos.

## O relatório cobrou 3.600 vezes o esperado

A função recebeu segundos e aplicou uma tarifa horária. Execute como está e corrija a conversão. Mantenha o resultado numérico para poder somar as execuções.

:::step-2

A primeira execução de A custa R$ 0,30. B termina um minuto antes por mais R$ 0,10. A decisão depende do que muda para quem está esperando.

## Um milhão de linhas de quê?

Cada execução recebe um milhão de linhas e entrega 999 mil. Alterne o denominador e veja o efeito no custo. Depois simule uma falha que consome compute e não entrega nenhuma linha útil na última tentativa de B.

:::step-3

Some os custos e divida pelo volume total útil antes de multiplicar por um milhão. Uma média simples de taxas dá o mesmo peso a tentativas de tamanhos diferentes.

## Quanto custaram as três execuções?

Volte às seis medições originais. A consulta usa linhas recebidas. Troque pela saída e retorne, em ordem de configuração, nome, linhas úteis, custo total e custo por milhão com quatro casas.

:::step-4

Cada configuração entregou 2.997.000 linhas ao longo dos testes. Se as três execuções repetem o mesmo lote, esse volume mede trabalho executado. A loja não ganhou três milhões de registros novos.
