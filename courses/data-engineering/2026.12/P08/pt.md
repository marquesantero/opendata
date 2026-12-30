## De onde vieram as contestações?

Seis cópias do extrato estão em cases.csv. Confronte cada uma com o banco. A consulta inicial confere só os totais. Complete a auditoria para devolver cenário, ID e motivo em ordem de cenário e ID. Abra a pista para consultar os rótulos.

:::step-1

As duas cópias têm oito linhas e somam o mesmo valor. Mesmo assim, o SQL aponta oito ocorrências para investigar. E se um arquivo inteiro não chegasse? Ele não deixaria linhas em copies. Para descobrir a falta, compare os arquivos recebidos com a lista de entregas previstas.

## O que acontece se o arquivo nem chegar?

Execute as dez situações em Python. Veja a diferença entre absent, empty e late. O último representa uma entrega íntegra que já chegou fora do prazo. Consulte suite.py para ver como cada cópia é produzida.

:::step-2

O código compara valores em centavos e nunca altera a referência. Em um arquivo com chave repetida, a suíte para na unicidade antes de comparar valores. O SQL também lista a chave ausente.

## Qual edição você libera?

Decida o que fazer em oito testes independentes. Para etiquetas auxiliares, isole os registros ruins se a taxa não ultrapassar 2%. Um atraso fica registrado mesmo quando o arquivo já pode ser usado. Ao final, publique a correção de E01 e E02.

:::step-3

Os testes são independentes da troca de versão. A edição revisada deve apontar para a correção verificada. Preserve o histórico do incidente e avise quem recebeu uma cópia incorreta.

## O que dizer ao financeiro antes das 7h?

Escreva o aviso com os dois IDs, impacto, edição segura, responsável, próximo horário e condição de encerramento. Na estimativa de custo, justifique A ou B. O registro inclui os valores escolhidos e as decisões.

:::step-4

Baixe os arquivos na mesma pasta. Rode python3 suite.py para repetir os testes. Abra audit.sql em DuckDB na pasta dos CSVs. Peça a um colega para revisar o comunicado.
