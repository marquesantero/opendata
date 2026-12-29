## Qual falha cabe tratar aqui?

A entrada combinada é texto. Uma quantidade ilegível vai para revisão. Se o leitor enviar `None`, outra parte do sistema quebrou o combinado. Quem chama a função precisa descobrir isso.

Coloque só a conversão no `try`. Assim, quando chegar um texto ilegível, `except ValueError:` pode encaminhá-lo para revisão. O que você espera ver se chegar `None`? Uma exceção de outro tipo segue para quem chamou a função, até encontrar um tratamento ou encerrar a execução.

:::predict

## Reduza o alcance do except

O exemplo captura `Exception`, que inclui os dois erros. Execute antes de editar. O cenário com None deve chegar ao painel como exceção. Apenas o teste externo a intercepta para exibir o nome.

Uma exceção tratada também aparece na reprodução passo a passo. Vá até ela e avance para descobrir se o programa entrou no tratamento.

Nos testes, `repr` mostra como o valor é representado em Python. Se você devolver uma string, verá as aspas. A palavra TypeError sem aspas é impressa pelo painel quando ele captura o erro.

:::convert

## Uma mensagem ou uma exceção?

Se o chamador recebesse a string "TypeError", o bloco except dele seria executado? Confira os testes e explique a diferença.

:::review
