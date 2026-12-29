const CloudLessons=(()=>{
 const topics=['nuvem cloud região rede endpoint privado rota DNS identidade autorização timeout private network region IAM','tarifa worker segundo unidade de consumo custo unitário unit economics rate','benchmark mediana p99 duplicidade paridade de conteúdo EXCEPT ALL parity','cache frio quente pruning partições compactação layout cold warm break even','SLA startup elasticidade fila autoscaling queue deadline latência','FinOps rateio cobrança alocação orçamento custos sem identificação budget chargeback showback','prazo custo capacidade execução deadline pricing startup relatório recomendação Giro Porto Kafka KRaft Airflow Spark Kubernetes K3s S3 SeaweedFS Parquet worker ETag If-Match 412 concorrência concurrent writers']
 const setup="CREATE VIEW runs AS SELECT * FROM read_csv('runs.csv');"
 const sample="CREATE VIEW sample AS SELECT * FROM read_csv('sample.csv');"
 const costs=`WITH usage AS (
  SELECT setup, rows_out,
         workers * seconds * rate_per_worker_hour / 3600.0 AS cost
  FROM runs
)
SELECT setup, SUM(rows_out) AS useful,
       ROUND(SUM(cost), 2) AS total_cost,
       ROUND(SUM(cost) * 1000000 / SUM(rows_out), 4) AS per_million
FROM usage GROUP BY setup ORDER BY setup;`
 const diff=`WITH a AS (SELECT id, cents FROM sample WHERE side = 'A'),
     b AS (SELECT id, cents FROM sample WHERE side = 'B')
SELECT 'A' AS side, * FROM (FROM a EXCEPT ALL FROM b)
UNION ALL
SELECT 'B' AS side, * FROM (FROM b EXCEPT ALL FROM a)
ORDER BY side, id;`
 const deadlines=`SELECT setup, startup,
       COUNT(*) FILTER (WHERE seconds + startup <= 150) AS met_150,
       COUNT(*) FILTER (WHERE seconds + startup <= 210) AS met_210,
       ROUND(SUM(workers * (seconds + startup)
                 * rate_per_worker_hour) / 3600.0, 4) AS cost
FROM runs CROSS JOIN (VALUES (0), (25)) AS scenarios(startup)
GROUP BY setup, startup ORDER BY setup, startup;`
 const formulas=`def cost(workers, seconds, hourly):
    return workers * seconds * hourly / 3600

print(cost(2, 180, 3))
print(cost(4, 120, 3))`
 const pay=`from math import ceil

def readings(before, after, setup):
    saving = before - after
    if saving <= 0:
        return None
    return ceil(setup / saving)

print(readings(1680, 50, 6520))
print(readings(1680, 600, 6520))`
 const split=`def allocate(shared, pending, pct):
    first = shared * pct // 100
    return first, shared - first, pending

print(allocate(30000, 4000, 20))
print(allocate(101, 0, 50))`
 function make(lang){
  const L=x=>x.split('|')[lang]
  const step=(label,title,body,tip,why,extra)=>({label:L(label),title:L(title),body:L(body),tip:L(tip),why:L(why),...(typeof extra==='string'?{panel:extra}:extra)})
  const py=(code,checks,solution)=>({kind:'py',code,checks,solution})
  const sql=(code,solution,expected,small=false)=>({kind:'sql',code,solution,extra:small?sample:setup,expected,files:[small?'sample.csv':'runs.csv']})
  return [
  [
   step('Caminho|Path','Como a Farol chega até o arquivo?|How does the read reach storage?',
    'Às 6h, uma tarefa agendada da Farol, o job de custos, busca runs.csv para montar o relatório. O job roda em uma rede privada. Monte o caminho na ordem em que a equipe consegue observar cada etapa.|At 6 a.m. Farol’s job fetches runs.csv to prepare a cost report. It runs on a private network. Put the steps in the order the team can observe them.',
    'O job já está rodando com uma identidade de serviço. Antes de enviar a requisição, ele precisa descobrir para qual endereço ir.|The job is already running under a service identity. It needs to find an address before sending the request.',
    'Siga o pedido de leitura de runs.csv. Ele sai do compute, onde o código roda, passa pelo endpoint privado, o ponto de acesso ao serviço, e chega ao armazenamento que guarda o arquivo. Aqui os dois recursos ficam na mesma região, uma área geográfica da nuvem.|Trace the request for runs.csv from the compute running the job through the private endpoint, the service’s access point, to the storage holding the file. Both resources are in the same cloud region, a geographic area.','path'),
   step('Diagnóstico|Diagnosis','O job esperou até desistir. Faltou permissão?|The job timed out. Is permission missing?',
    'Compare os três plantões. Veja até onde a leitura chegou e escolha a próxima evidência a pedir. Os registros são simulados e cobrem uma única tentativa por vez.|Switch shifts. Trace how far the read went and choose the next evidence to request. Each simulated trace covers a single attempt.',
    'O DNS traduz um nome em endereço. Procure o último passo que deu certo. Se só houver um timeout, você sabe que o tempo de espera acabou. Que registro ajudaria a descobrir onde a leitura parou?|DNS translates a name into an address. Find the last step that succeeded. A timeout alone tells you the wait ended. Which log entry would help you locate where the read stopped?',
    'Uma recusa registrada pelo serviço mostra que aquela requisição chegou lá. Já uma falha na resolução do nome pode ocorrer antes de qualquer avaliação de acesso ao objeto.|A denial recorded by the service shows that this request reached it. Name resolution can fail before object access is evaluated.','trace'),
   step('Correção|Repair','O que precisa mudar para o job voltar?|What will restore the job?',
    'A equipe moveu o job para outra rede. Há dois problemas. Corrija um por vez, repita a leitura e mantenha o serviço limitado a runs.csv. Confira também a tentativa de ler contatos.|The job moved to a new network. Two things broke. Fix one at a time, retry the read and restrict the service to runs.csv. Also test the attempt to read contacts.',
    'A rota leva até o serviço. A permissão define qual arquivo a identidade svc_cost pode ler. Verifique as duas decisões separadamente.|The route reaches the service. The grant defines which file svc_cost can read. Check both decisions separately.',
    'O teste de regressão inclui uma leitura que deve falhar. Sem esse teste, um acesso amplo demais também deixaria o relatório verde.|A regression test includes a read that must fail. Without it, excessive access would also make the report look healthy.','repair'),
   step('Região|Region','Quantos GB precisam ir de uma região para outra?|How much data needs to cross regions?',
    'Uma filial em outra região precisa receber um resumo de 2 GB todo dia. O lote bruto tem 80 GB. Compare mover tudo para calcular na filial com calcular na origem e mover o resultado. Use 30 dias e a tarifa fictícia da tela.|A branch in another region needs a 2 GB daily summary. The raw batch is 80 GB. Compare moving the batch to the branch against computing at source and sending the result. Use 30 days and the fictional rate shown.',
    'Multiplique o volume de uma transferência pela quantidade de dias e pelo preço por GB. Inclua o compute adicional na origem.|Multiply the amount per transfer by the number of days and price per GB. Include the extra compute at source.',
    'A comparação cobre só os custos que mudam. Antes de escolher uma região, confirme também onde os dados podem ficar, a latência e a capacidade disponível.|Compare only costs that change. Before choosing a region, also check data residency requirements, latency and available capacity.','region')
  ],[
   step('Medição|Meter','Por que a execução mais curta custa mais?|Why does the shorter run cost more?',
    'Um worker é uma unidade de trabalho que a Farol aluga por tempo de uso. Compare a primeira execução de A com a de B. Cada faixa representa um worker ocupado durante toda a execução.|A worker is a unit of compute Farol rents by time. Compare the first A and B runs. Each strip represents one worker allocated throughout the run.',
    'Imagine dois workers ocupados ao mesmo tempo por dez segundos. Quantos segundos se passaram no relógio? Quantos segundos de uso aparecem na fatura? Para converter o uso em horas, divida por 3.600.|Imagine two workers running at the same time for ten seconds. How many seconds passed on the clock? How many worker-seconds show up on the bill? Divide usage by 3,600 to get worker-hours.',
    'Uma execução pode acabar antes e ainda consumir mais segundos de trabalho quando somamos todos os workers. Para conferir a fatura simulada, multiplique essa soma por R$ 3 e divida por 3.600. O arquivo runs.csv traz três execuções por configuração e deixa de fora a inicialização e os custos fixos.|A run can finish sooner and still use more worker-seconds. Add up the seconds across workers, multiply by the simulated $3 hourly rate and divide by 3,600. The three runs per configuration in runs.csv exclude startup and fixed costs.','workers'),
   step('Python|Python','O relatório cobrou 3.600 vezes o esperado|The report charged 3,600 times too much',
    'A função recebeu segundos e aplicou uma tarifa horária. Execute como está e corrija a conversão. Mantenha o resultado numérico para poder somar as execuções.|The function took seconds and used an hourly rate. Run it as written and fix the conversion. Keep the result numeric so you can add runs.',
    'Use uma divisão comum por 3600. A divisão inteira apagaria as frações de hora.|Use regular division by 3600. Integer division would drop partial hours.',
    'A primeira execução de A custa R$ 0,30. B termina um minuto antes por mais R$ 0,10. A decisão depende do que muda para quem está esperando.|The first A run costs $0.30. B saves one minute for an extra $0.10. The decision depends on what that minute means for the person waiting.',py(formulas.replace(' / 3600',''),`for w,s,h in [(2,180,3),(4,120,3),(1,0,7),(3,1800,5)]:
    assert abs(cost(w,s,h)-w*s*h/3600) < 1e-8`,formulas)),
   step('Unidade|Unit','Um milhão de linhas de quê?|One million rows of what?',
    'Cada execução recebe um milhão de linhas e entrega 999 mil. Alterne o denominador e veja o efeito no custo. Depois simule uma falha que consome compute e não entrega nenhuma linha útil na última tentativa de B.|Each run receives a million rows and delivers 999,000. Switch denominators and watch the cost change. Then simulate the final B run consuming compute but delivering no useful rows.',
    'Uma tentativa que falha ainda pode ser cobrada. No cenário de falha, retire a saída de B3, mas preserve seu custo.|A failed attempt may still be billed. Remove B3 output in the failure scenario but keep its cost.',
    'Some os custos e divida pelo volume total útil antes de multiplicar por um milhão. Uma média simples de taxas dá o mesmo peso a tentativas de tamanhos diferentes.|Sum costs and divide by total useful volume before multiplying by one million. A simple average of rates gives equal weight to runs of different sizes.','unit'),
   step('SQL|SQL','Quanto custaram as três execuções?|What did three runs cost?',
    'Volte às seis medições originais. A consulta usa linhas recebidas. Troque pela saída e retorne, em ordem de configuração, nome, linhas úteis, custo total e custo por milhão com quatro casas.|Return to the six original measurements. The query uses input rows. Switch to output and return setup, useful rows, total cost and cost per million to four places, ordered by setup.',
    'Na primeira seleção, substitua rows_in por rows_out e preserve o nome usado na soma. Faça o arredondamento no fim.|In the first selection, replace rows_in with rows_out and preserve the name used by the sum. Round at the end.',
    'Cada configuração entregou 2.997.000 linhas ao longo dos testes. Se as três execuções repetem o mesmo lote, esse volume mede trabalho executado. A loja não ganhou três milhões de registros novos.|Each setup delivered 2,997,000 rows across the trials. When each run replays one batch, this measures work performed. The store did not gain three million new records.',sql(costs.replace('setup, rows_out','setup, rows_in AS rows_out'),costs,[['A',2997000,0.95,0.317],['B',2997000,1.3,0.4338]]))
  ],[
   step('Tempos|Timings','Qual tempo você levaria para a reunião?|Which time would you take to the meeting?',
    'Seu colega escolheu os 120 segundos de B. Esse foi o melhor tempo. Compare os três resultados de cada lado e escolha uma medida para descrever a execução típica desta amostra.|A colleague picked B’s 120 seconds. That was the best run. Compare all three observations on each side and pick a measure for a typical run in this sample.',
    'Coloque os três tempos em ordem. A mediana é o valor do meio.|Sort the three times. The median is the middle value.',
    'Com três medições, você já viu o tempo variar. Para prometer um p99, um tempo dentro do qual 99% das execuções deveriam terminar, três medições são poucas. Que condições repetiria no próximo benchmark para comparar as alternativas de forma justa?|Three runs already show some variation. They give you too little evidence to promise a p99, the time within which 99% of runs should finish. Which conditions would you repeat in the next benchmark to make the comparison fair?','median'),
   step('Conteúdo|Contents','As contagens e os totais bateram. E os pedidos?|The counts and totals match. Do the orders?',
    'Abra sample.csv. É um exemplo independente com valores em centavos. Os dois lados têm três linhas e somam 2.800. A consulta inicial perde repetições. Mostre todas as sobras nos dois sentidos, inclusive linhas duplicadas.|Open sample.csv. This separate example uses cents. Both sides have three rows totalling 2,800. The starter query loses duplicates. Return all unmatched occurrences in both directions.',
    'Se uma linha aparece duas vezes de um lado e uma vez do outro, quantas cópias sobram? Compare <code>EXCEPT</code> e <code>EXCEPT ALL</code>. Depois inverta a ordem das tabelas e repita.|If a row appears twice on one side and once on the other, how many copies are left over? Compare <code>EXCEPT</code> with <code>EXCEPT ALL</code>. Then swap the tables and run the comparison again.',
    'Sobram duas cópias de (2, 800) em A. Em B sobram (1, 1200) e (2, 400). Refaça o teste com a saída completa antes de trocar o job. runs.csv só tem contagens.|Two copies of (2, 800) remain in A. B has an extra (1, 1200) and (2, 400). Repeat on full outputs before switching jobs. runs.csv contains counts only.',sql(diff.replaceAll('EXCEPT ALL','EXCEPT'),diff,[['A',2,800],['A',2,800],['B',1,1200],['B',2,400]],true)),
   step('Ordem|Order','B foi mais rápido ou pegou os dados em cache?|Was B faster or did it inherit a warm cache?',
    'O cache guarda dados para reutilizar. Nesta simulação, o segundo teste do par ganha 30 segundos se usar o cache anterior. Monte três pares e inverta a ordem. Compare com execuções isoladas.|A cache retains data for reuse. In this simulation the second run in a pair saves 30 seconds if it reuses the first cache. Build three pairs and reverse the order. Compare with isolated runs.',
    'Observe a diferença entre A e B em cada par. Os tempos de referência vêm de runs.csv. O desconto de 30 segundos é uma hipótese adicional.|Watch the A minus B gap in each pair. Base times come from runs.csv. The 30-second saving is an additional assumption.',
    'Alternar a ordem ajuda a revelar viés. Para medir o ganho do compute, mantenha carga, versão, concorrência e estado do cache comparáveis. Registre a ordem executada.|Alternating order helps reveal bias. To measure compute gains, match the workload, version, concurrency and cache state. Record the actual order.','pairs'),
   step('Revisão|Review','Você aprovaria a troca hoje?|Would you approve the switch today?',
    'A gerência quer anunciar que B sempre termina em 130 segundos. Julgue cada afirmação com base apenas nas seis medições originais. Escreva o teste que falta para levar o resultado à produção.|Management wants to announce that B always finishes in 130 seconds. Judge each statement using only the six original measurements. Write the test still needed before deployment.',
    'Observe B3. Para conferir conteúdo, procure onde estariam as linhas produzidas. Elas não fazem parte de runs.csv.|Look at B3. To verify contents, locate the output rows. They are absent from runs.csv.',
    'O relatório deve separar observação, hipótese e próximo teste. Uma diferença de tempo só interessa se o resultado estiver correto.|Keep observations, hypotheses and the next test separate. A speedup matters only if the result is correct.',{panel:'claims',memo:'cloud-benchmark'})
  ],[
   step('Arquivos|Files','Para consultar um dia, preciso ler os outros onze?|Does one day of sales need a full scan?',
    'Este recorte tem 12 dias de 40 MB. Selecione um dia ou vários e mude a organização dos mesmos 480 MB. Cada bloco representa um arquivo. Os destacados precisam ser abertos quando o cache está vazio.|This slice has 12 days of 40 MB each. Select one or more days and rearrange the same 480 MB. Each block represents a file. Highlighted files must be opened with an empty cache.',
    'Os arquivos misturados contêm todos os dias, sem índice nem estatísticas úteis. Na terceira opção, o caminho identifica o dia antes de ler os dados.|Mixed files contain every day and lack useful statistics or indexes. In the third layout, the path identifies the day before reading data.',
    'Juntar arquivos pequenos reduz o número de vezes que o leitor precisa abrir um arquivo. Separar os dados por dia resolve outro problema. Se o filtro pede um dia e o caminho identifica a data, o leitor pode pular os demais antes de abrir os arquivos. Esse descarte é o pruning.|Combining small files cuts down on file opens. Organizing them by day gives the reader another option. When a query asks for one day and the path identifies the date, it can skip the other days before opening those files. That’s pruning.','layout'),
   step('Cache|Cache','Repita a mesma consulta. O que mudou?|Run the same query again. What changed?',
    'Compare três layouts com filtro de um dia. Faça a primeira leitura e repita sem limpar o cache. Depois descarte a cópia local e tente outra vez.|Compare three layouts with a one-day filter. Read once, repeat without clearing the cache, then discard the local copy and try again.',
    'Neste teste, cada layout tem um cache próprio. Repita o mesmo filtro sobre a mesma versão e depois limpe o cache. Que parte do ganho continua na primeira leitura após a limpeza?|In this test, each layout has its own cache. Repeat the same filter on the same version, then clear the cache. How much of the improvement survives the first read after clearing it?',
    'O modelo conta acessos ao armazenamento remoto. Zero bytes remotos ainda pode exigir CPU, memória e tempo de leitura local. Um teste com cache quente não mede o ganho de reorganizar arquivos frios.|The model counts remote storage access. Zero remote bytes can still require CPU, memory and local reads. A warm run cannot measure the gain from reorganizing cold files.','cache'),
   step('Retorno|Payback','Vale gastar R$ 0,652 para reescrever os dados?|Is rewriting the data worth $0.652?',
    'Parta dos 120 arquivos misturados. Cada abertura remota custa R$ 0,001 e cada MB lido custa R$ 0,0001. Altere o filtro e a frequência de leitura até recuperar o investimento. Repita com cache persistente.|Start with 120 mixed files. Each remote open costs $0.001 and each MB read costs $0.0001. Change the filter and read frequency until the rewrite pays for itself. Repeat with persistent caching.',
    'Compare os custos acumulados para a mesma quantidade de consultas. A reescrita é paga uma vez. Com cache persistente, apenas a primeira consulta vai à origem.|Compare cumulative costs for the same number of queries. The rewrite is billed once. With persistent caching only the first query reaches storage.',
    'Esses preços são hipóteses da aula. Para aprovar uma mudança real, estime quantas leituras frias acontecem antes de a próxima atualização invalidar o layout ou o cache.|Prices are hypothetical. Before approving a real change, count cold reads before an update invalidates the layout or cache.','payback'),
   step('Python|Python','E se cada leitura nova custar mais?|What if each new read costs more?',
    'Calcule o número mínimo de leituras frias para recuperar o custo. Os valores estão em décimos de centavo para evitar erros de arredondamento. Corrija a função para devolver None se não houver economia e arredondar para cima nos demais casos.|Find the minimum cold reads needed for payback. Inputs use tenths of a cent to avoid rounding errors. Return None if there is no saving and round up otherwise.',
    'A economia é o custo antigo menos o novo. Teste uma economia de zero antes de dividir. ceil arredonda para cima.|Savings equal old cost minus new cost. Check for zero before dividing. ceil rounds up.',
    'Com um arquivo por dia, quatro leituras de um dia empatam com o custo antigo. A quinta gera economia. Com os 12 arquivos misturados, o retorno vem na sétima leitura.|With one file per day, four one-day reads break even and the fifth saves money. With 12 mixed files, payback starts on the seventh read.',py(pay.replace('    if saving <= 0:\n        return None\n','').replace('return ceil','return int'),`assert readings(1680,50,6520)==4
assert readings(1680,600,6520)==7
assert readings(50,50,10) is None
assert readings(50,60,20) is None`,pay))
  ],[
   step('Relógio|Clock','Quando começam os 150 segundos?|When do the 150 seconds start?',
    'A operação conta desde o pedido até a entrega. O time técnico mediu apenas o processamento. Acrescente a inicialização e, depois, uma fila. A linha vertical marca o prazo. Terminar no limite conta como sucesso.|Operations counts from request to delivery. Engineering measured processing only. Add startup, then queueing. The vertical line marks the deadline. Finishing exactly on it counts as success.',
    'Siga uma execução desde a entrada na fila até a entrega. Some espera, inicialização e processamento. Se a média das três execuções ficar dentro do prazo, todas chegaram a tempo?|Follow one run from the queue to delivery. Add wait time, startup and processing. If the average of three runs meets the deadline, did all three finish on time?',
    'Quem pediu o relatório já está esperando enquanto o ambiente inicia. Para saber se os 150 segundos bastam, inclua essa espera. Para calcular a fatura, confira quando o contrato começa a contar. A próxima etapa permite comparar os dois relógios.|The person waiting for the report feels every second of startup. Include it when checking the 150-second deadline. For the bill, look up when charging starts under the contract. You can compare both clocks in the next step.','clock'),
   step('Cobrança|Billing','Inicialização gratuita resolve o atraso?|Does free startup fix lateness?',
    'Use a mesma fila para A e B. Mude quem paga pela inicialização. Compare o gasto das três execuções com a quantidade de entregas pontuais. A fila é gratuita neste contrato fictício.|Use the same queue for A and B. Change who pays for startup. Compare the cost of three runs against on-time deliveries. This fictional contract excludes queue time.',
    'Desligue a cobrança sem alterar os 25 segundos. Observe a última coluna.|Switch off billing without changing the 25 seconds. Watch the last column.',
    'Capacidade extra pode reduzir o processamento e ainda assim perder o prazo. Antes de escalar, localize a espera que mais pesa para o consumidor.|Extra capacity can reduce compute time and still miss the deadline. Locate the delay that matters to the consumer before scaling.','billing'),
   step('Capacidade|Capacity','Deixar os workers ligados até o próximo lote?|Keep workers running until the next batch?',
    'Três lotes de B chegam em sequência, com duas pausas iguais. Compare desligar ao fim de cada lote com manter os quatro workers até o último terminar. A primeira partida leva 25 segundos nas duas opções.|Three B batches arrive in sequence with two equal idle gaps. Compare stopping after each batch with keeping four workers until the last one finishes. Both options start cold for 25 seconds.',
    'Manter o serviço ativo evita duas partidas, mas cobra duas pausas. O prazo de cada lote começa na chegada dele. Não há sobreposição.|Keeping the service up avoids two starts but bills two idle gaps. Each deadline starts on arrival. Batches never overlap.',
    'Esse é o custo de manter capacidade pronta. O modelo supõe pausas após a conclusão, desligamento imediato e nenhuma disputa por recursos. Em produção, teste o padrão real de chegada.|This is the price of keeping capacity ready. The model assumes gaps after completion, instant shutdown and no contention. Test actual arrival patterns in production.','idle'),
   step('SQL|SQL','Recalcule as duas janelas de entrega|Recompute both delivery windows',
    'Cruze cada execução com duas partidas, de zero e 25 segundos. A consulta já cobra a partida, mas esquece esse tempo nos prazos. Corrija os dois contadores para 150 e 210 segundos, sem fila.|Pair each run with two startup scenarios, zero and 25 seconds. The query already charges startup but omits it from deadlines. Fix both counters for 150 and 210 seconds, with no queue.',
    'O CROSS JOIN cria doze observações. Use seconds + startup em cada FILTER e preserve os agrupamentos.|CROSS JOIN creates twelve observations. Use seconds + startup in each FILTER and preserve grouping.',
    'Aos 210 segundos, A com partida de 25 segundos perde duas entregas. Não transfira a recomendação do cenário sem partida para o cenário frio.|At 210 seconds, A with 25 seconds of startup misses two deliveries. Revisit the baseline recommendation for a cold start.',sql(deadlines.replaceAll('seconds + startup <=','seconds <='),deadlines,[['A',0,0,3,0.95],['A',25,0,1,1.075],['B',0,3,3,1.3],['B',25,1,3,1.55]]))
  ],[
   step('Conta|Bill','Quem paga pelo serviço compartilhado?|Who pays for a shared service?',
    'A fatura mensal é de R$ 340. Vendas usou 20% dos recursos medidos e Entregas, 80%. A regra aprovada cobre R$ 300. Os outros R$ 40 vieram sem identificação. Compare as propostas de rateio.|The monthly bill is $340. Sales used 20% of measured resources and Delivery used 80%. The approved rule covers $300. Another $40 arrived without identification. Compare allocation proposals.',
    'Duas propostas podem somar R$ 340 e cobrar valores diferentes de cada equipe. Onde entraram os R$ 40 sem identificação? Qual regra autorizou essa divisão?|Two proposals can both add up to $340 and still charge the teams different amounts. Where did the unassigned $40 go? Which policy authorized that split?',
    'O valor sem responsável continua na fatura. Quem vai investigar onde ele surgiu? Essa conversa entre engenharia, produto e finanças faz parte de FinOps, a prática de decidir em conjunto como usar os recursos e acompanhar os gastos.|The unassigned amount is still on the bill. Who will trace it back to its source? This is part of FinOps, where engineering, product and finance decide together how to use resources and account for spending.','allocation'),
   step('Alerta|Alert','Ainda dá tempo de agir neste mês?|Can the team still act this month?',
    'Agora acompanhe outro mês. No décimo dia de um mês de 30 dias, Entregas já gastou R$ 120. Ajuste o orçamento e o threshold de alerta. Compare o gasto realizado com a projeção em ritmo constante.|Now look at a different month. Delivery has spent $120 by day ten of a 30-day month. Adjust the budget and alert threshold. Compare actual spend with a constant-rate forecast.',
    'O alerta dispara quando o valor atinge o percentual configurado. A projeção é o gasto médio diário multiplicado por 30.|The alert fires when the value reaches the selected percentage. Forecast daily average spend over 30 days.',
    'Um alerta avisa a equipe. Ele não desliga o serviço. Antes de intervir, confira se houve backfill, crescimento da demanda ou uma execução repetida por engano.|An alert notifies the team. It does not stop the service. Check for backfills, demand growth or accidental retries before intervening.','budget'),
   step('Python|Python','Onde foi parar o último centavo?|Where did the last cent go?',
    'Trabalhe com centavos inteiros. A primeira equipe recebe sua parcela arredondada para baixo. A segunda recebe o restante da parte compartilhada. Mantenha a pendência separada. Teste também uma conta de 101 centavos dividida ao meio.|Work in integer cents. Round the first team’s share down. Give the other team the rest of the shared charge. Keep pending charges separate. Also test a 101-cent bill split evenly.',
    'Não arredonde as duas parcelas para baixo. Subtraia do total compartilhado o que já foi atribuído.|Do not round both shares down. Subtract the assigned amount from the shared total.',
    'Quem recebe o centavo residual é uma escolha da política deste laboratório. Guarde a regra junto da conciliação para que outra pessoa consiga reproduzir a conta.|Which team receives the spare cent is a policy choice in this lab. Keep the rule with the reconciliation so someone else can reproduce it.',py(split.replace('shared - first','shared * (100 - pct) // 100'),`for a,b,p in [(30000,4000,20),(101,0,50),(317,23,17),(10,2,100)]:
    x,y,z = allocate(a,b,p)
    assert (x,y,z)==(a*p//100,a-a*p//100,b)`,split)),
   step('Ação|Action','A fatura fecha amanhã. O que fazer com os R$ 40?|The invoice closes tomorrow. What about the $40?',
    'Retome a primeira fatura. Escolha quem deve investigar o valor pendente, que evidência pedir e como tratar o gasto enquanto a origem não aparece. Escreva a mensagem com prazo e responsável.|Return to the first bill. Choose who investigates the pending charge, what evidence to request and how to treat it until its origin is known. Write a message including an owner and due date.',
    'A equipe de plataforma tem acesso aos registros de uso dos recursos. Quem investiga um gasto pode ser diferente de quem vai pagá-lo.|The platform team has access to resource usage logs. The investigator and the team ultimately paying can differ.',
    'Inclua o período da fatura, ID do recurso, centro de custo e data de revisão. Uma tag nova ajuda nas próximas faturas. Para atribuir uma despesa antiga ainda é preciso evidência daquele período.|Include the billing period, resource ID, cost center and review date. A new tag helps future bills. Historical attribution still needs evidence from that period.',{panel:'owner',memo:'cloud-cost'})
  ],[
   step('Critério|Criteria','Duas equipes, dois prazos e a mesma carga|Two teams, two deadlines, one workload',
    'O financeiro aceita 210 segundos. A expedição precisa do arquivo em 150. Use as seis medições da aula 10.02. Escolha o critério para recomendar a opção mais barata que cumpriu cada prazo nas três tentativas.|Finance accepts 210 seconds. Dispatch needs the file in 150. Both teams will review the same six measurements. Choose a rule for recommending the cheapest option that met each deadline on every attempt.',
    'O relógio começa no pedido e termina na entrega. Nos dois cenários a fila é zero. O segundo inclui 25 segundos faturados de inicialização por execução.|Measure from request to delivery. Both scenarios exclude queueing. The second includes 25 billed seconds of startup per run.',
    'Até aqui você escolheu uma configuração para cada equipe como se cada uma rodasse a carga por conta própria. Se uma execução puder atender aos dois prazos, refaça o desenho e confira se o custo do mesmo job apareceu duas vezes.|So far you’ve chosen a setup for each team as though they ran separate jobs. If one run could meet both deadlines, revisit the design and check whether you charged for the same job twice.','criteria'),
   step('Decisão|Decision','Qual proposta você levaria a cada equipe?|Which proposal would you take to each team?',
    'Selecione uma das quatro situações. Leia os tempos das três execuções, confira o custo e registre sua escolha. Se nenhuma passar, recuse a promessa de prazo. Você pode revisar cada decisão.|Select one of the four cases. Read the three timings, check cost and record a choice. Decline a deadline if neither setup qualifies. You can revise each decision.',
    'Procure a execução mais lenta de cada opção. Ela ainda atende ao prazo de quem pediu o arquivo? Compare o custo só entre as opções que cumpriram o prazo nas três tentativas.|Find the slowest run for each option. Did it still meet the requester’s deadline? Compare costs only among options that finished on time in all three trials.',
    'O resultado vale para as medições disponíveis. O CSV da entrega preserva os valores de cada execução para quem quiser conferir as contas.|The recommendation applies to these observations. The exported CSV keeps individual measurements for review.','decide'),
   step('Próximo teste|Next test','O que falta para assumir esse compromisso?|What else would you test before committing?',
    'A expedição não aceita prorrogar o horário. Veja qual é a maior partida possível para que todas as medições de B caibam em 150 segundos. Escolha como testar essa hipótese antes de oferecer um acordo de nível de serviço (SLA).|Dispatch cannot extend the deadline. Find the longest startup that still keeps every B run within 150 seconds. Choose how to test it before offering a service level agreement (SLA).',
    'Use o tempo mais longo de B e teste um segundo acima do limite. Inclua fila e carga concorrente no próximo ensaio.|Use the slowest B run and test one second above the limit. Include queueing and concurrent work in the next trial.',
    'A margem observada é compartilhada pela fila e pela inicialização. Planeje medir as duas separadamente e validar todo o conteúdo da saída.|The observed margin is shared by queueing and startup. Plan to measure them separately and verify full output contents.','experiment'),
   step('Entrega|Handoff','Escreva a recomendação que você defenderia|Write the recommendation you would defend',
    'Explique em poucas linhas o que muda para cada equipe, o custo de ganhar um minuto e o que precisa ser verificado. Baixe os cálculos e o registro da decisão. Sua justificativa fica para revisão humana.|Explain what changes for each team, the price of saving a minute and what still needs checking. Download the calculations and decision record. A person will review your reasoning.',
    'Compare os custos totais na mesma condição de partida. Divida a diferença por três para estimar o valor adicional médio por execução.|Compare totals under the same startup condition. Divide the difference by three for the average additional cost per run.',
    'Se o tempo tolerado ou o contrato de cobrança mudar, refaça a conta. Anote a versão dos dados e repita o benchmark antes de contratar capacidade.|Recalculate if deadlines or billing terms change. Record the data version and repeat the benchmark before committing capacity.',{panel:'proposal',memo:'p10-note'})
  ]]
 }
 return {make,topics,setup,sample,costs,diff,deadlines}
})()
