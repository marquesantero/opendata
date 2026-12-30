## Como descobrir que a loja mudou de código?

O código da loja passou de texto para número e depois voltou a ser texto. Será que voltou com todos os dígitos? Rode o teste e compare o código recebido com o esperado na linha indicada. Corrija a função e mantenha os testes.

:::failure

`assert` interrompe este teste se a condição for falsa. Uma falha que volta depois de uma mudança é uma **regressão**. Use validações explícitas nos dados de produção, pois o Python pode desativar assert em modo otimizado.

## Quem testa o último dia do prazo?

Um teste unitário chama uma função com entradas conhecidas. Acrescente um teste em que a entrega cai no dia exato. Depois troque <= por < na função, observe a falha e restaure a regra.

:::unit

Se o teste continuar verde mesmo com a comparação errada, investigue o caso que ficou de fora. A atividade procura um assert que chame status com três valores literais, incluindo as duas datas iguais.

## O leitor conserva o código até o fim?

Agora a verificação passa pelo arquivo, pela leitura e pela saída. Rode duas vezes e veja por que a pasta temporária ajuda a repetir um teste.

:::integration

Este é um **teste de integração**. Se falhar, confira o arquivo de entrada, a transformação e a gravação separadamente. No navegador cada execução também começa em um ambiente novo.

## Um comando para rodar os testes

As funções iniciadas por `test_` descrevem casos diferentes. Acrescente um teste para a entrega atrasada. Baixe o programa como programa.py e, se quiser, rode `python programa.py` no terminal.

:::suite

A classe agrupa testes. `self.assertEqual` compara o resultado observado com o esperado. O relatório identifica cada teste pelo nome. Uma suíte verde só cobre os casos escritos.
