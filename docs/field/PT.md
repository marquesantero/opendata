# Giro · o fechamento das bicicletas

Edição de 27/12/2026. Use Python 3.10+ em uma pasta nova. Não há dependências externas no desafio. O roteiro de Spark é opcional.

## Entrega individual · P12

A Giro aluga bicicletas. As estações trabalham sem conexão e enviam correções fora de ordem. O Financeiro quer liberar o fechamento só se cada viagem ativa bater com o banco.

1. Leia trips.csv e bank.csv. Os valores são centavos inteiros. Uma viagem tem várias versões. CLOSED é uma cobrança e VOID retira a viagem. Uma versão mais alta pode reabrir a viagem.
2. Implemente reconcile em submission.py. As entradas são listas de tuplas (trip, version, state, cents) e (trip, cents). As chaves e os estados são texto. Versões positivas e valores não negativos são inteiros. Para cada viagem, use a maior versão. Ignore reenvios idênticos. Interrompa com ValueError se a mesma chave e versão tiverem conteúdos diferentes, mesmo no histórico, se um estado for desconhecido ou se houver chave repetida no extrato.
3. Devolva uma tupla (decisão, total ativo em centavos, lista ordenada de chaves divergentes). Compare inclusive ausências de qualquer lado. A decisão é "publish" se não houver divergência e "hold" nos demais casos. Não grave alterações nos arquivos de entrada.
4. Execute `python acceptance.py`. Guarde a primeira falha e a saída corrigida. Escreva dois testes seus, um com novas chaves e outro com o total correto e as cobranças trocadas. Troque os valores novamente antes de concluir.
5. Às 17h40 o fornecedor envia uma substituição sem informar se o arquivo é completo. Faltam dez minutos. Registre em DECISAO.md o que continuará visível, qual confirmação falta, quem será avisado e quando você revisará a decisão. Desenhe a passagem da origem até o painel. Identifique a chave, o contrato, um indicador de atraso, custo de reprocessamento, permissão mínima e procedimento de recuperação.
6. Entregue código, entradas sintéticas, testes, comandos, saídas e a decisão. Peça a outra pessoa que execute em uma pasta vazia. Se trabalhar sozinho, registre a reprodução independente como pendente. Dez testes verdes cobrem o contrato básico. A defesa e a autoria exigem revisão.

## Prática opcional · áreas 05 a 11

Use uma cópia nova do kit para cada experiência. O pequeno job demonstra persistência, não implementa a reconciliação do P12.

- **05 e 07.** Execute `python warehouse.py --fail`. Espere código de saída 1 e ROLLED BACK 0. Rode `python warehouse.py` duas vezes. Cinco versões entram na primeira carga e nenhuma na segunda. O total continua em 2400. A chave composta registra as versões já processadas. Interromper depois de uma gravação testa se a transação é atômica.
- **06.** Se já tem Spark local, execute `spark-submit --master 'local[2]' spark_lab.py`. Localize a redistribuição e a janela no plano. Compare ACTIVE CENTS 2400 com o SQLite. Rode novamente. A proteção contra sobrescrita deve rejeitar o diretório existente. Mova o diretório para outro nome antes de repetir.
- **08.** Acrescente B8,1,CLOSED,1250 ao CSV. O job deve recusar o conflito. Retire a linha, reexecute e verifique o saldo e a contagem. Guarde as mensagens de erro e o horário.
- **09.** No script, localize a consulta parametrizada. Substitua uma chave no arquivo de teste por O'Neil e execute em outra pasta. Confira que o nome é tratado como dado. Produza uma visão que mostre somente o total. Uma visão no arquivo local não isola quem tem acesso ao arquivo inteiro.
- **10.** Compare o tamanho de trips.sqlite com o dos arquivos de active_trips. Separe o custo fixo de abrir a sessão do custo de processar as linhas. Meça três vezes. Esta amostra não prevê o preço em produção.
- **11.** Feche o job. Em outra pasta, reconstrua o banco só com os originais. Cronometre e compare chaves e valores, além da soma. Explique qual falha um backup do banco, sem os originais, não resolveria.

## Um teste antes da publicação · dbt e DuckDB

Em uma cópia nova, crie e ative um ambiente Python 3.11. Instale com `python -m pip install dbt-duckdb==1.12.0`. Execute `dbt build --profiles-dir .` na pasta do kit. O perfil local escreve giro.duckdb nessa pasta. Os dois modelos e os dois testes devem passar.

Leia models/stg_events.sql. O DISTINCT remove reenvios idênticos. Ele não resolve versões que discordam. Acrescente a linha B8,1,CLOSED,1250 ao final de trips.csv e rode o build de novo. O teste conflict deve retornar uma chave e impedir a atualização do modelo dependente. Uma visão já existente pode continuar lendo o CSV alterado. Para garantir uma publicação atômica, valide em uma cópia isolada antes de trocar a versão consultada.

Restaure o CSV, repita o build e leia target/run_results.json. Registre tempo, status e o identificador de cada passo. Agora troque 100 centavos de uma viagem para outra. O teste do total consegue descobrir? Escreva um teste adicional por chave, sem alterar o extrato. Guarde o SQL e o resultado na sua entrega.
