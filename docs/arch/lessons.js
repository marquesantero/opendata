const ArchLessons=(()=>{
 const topics=['requisito latência orçamento freshness SLA SLO polling retry latency','dimensionamento fila vazão armazenamento backlog pico throughput burst sizing FIFO','warehouse lake lakehouse snapshot catálogo arquivos concorrência ACID replay storage','domínio contrato API tabela evento migração compatibilidade versionamento data contract schema','réplica idempotência indisponibilidade consistência partição reconciliação retries outage consistency replica','RPO RTO recuperação backup ensaio ADR disaster recovery rollback','arquitetura revisão system design diagrama resiliência capacity planning orçamento trade-off Giro NATS JetStream quorum maioria leader failover Giro Porto Kafka KRaft Airflow Spark Kubernetes K3s S3 SeaweedFS Parquet worker ETag If-Match 412 concorrência concurrent writers']
 const latency=`def fits(interval, processing, retry, deadline=900):
    return interval + processing + retry <= deadline

print(fits(600, 240, 180))
print(fits(480, 240, 180))`
 const queue=`def backlog(incoming, capacity, seconds, initial=0):
    return max(0, initial + (incoming - capacity) * seconds)

peak = backlog(300, 200, 600)
print(peak)
print(backlog(100, 200, 600, peak))`
 const recovery=`from datetime import datetime

def minutes(start, end):
    return int((end - start).total_seconds() / 60)

def meets(point, failure, verified):
    return (minutes(point, failure) <= 15,
            minutes(failure, verified) <= 45)

times = [datetime(2026, 2, 1, h, m)
         for h, m in [(10,10), (10,30), (11,5)]]
print(meets(*times))`
 const rates=`SELECT setup, workers, MAX(seconds) AS slowest,
       ROUND(SUM(seconds * workers * rate_per_worker_hour) / 3600, 2) AS cost
FROM runs
GROUP BY setup, workers ORDER BY setup;`
 const contractFor=currency=>`SELECT event_id, order_id,
       CAST(ROUND(amount * 100) AS BIGINT) AS amount_cents,
       '${currency}' AS currency
FROM payments
WHERE posted_on = DATE '2026-02-01'
ORDER BY event_id;`
 const audit=`WITH variants AS (
  SELECT id, version, op, amount, event_time, COUNT(*) AS copies
  FROM events
  GROUP BY id, version, op, amount, event_time
)
SELECT id, version, SUM(copies) AS arrivals, COUNT(*) AS payloads
FROM variants
GROUP BY id, version
HAVING SUM(copies) > 1
ORDER BY id, version;`
 const sources={runs:"CREATE VIEW runs AS SELECT * FROM read_csv('runs.csv');",payments:"CREATE VIEW payments AS SELECT * FROM read_csv('payments.csv');",events:"LOAD json;\nCREATE VIEW events AS SELECT * FROM read_json_auto('events.jsonl',format='newline_delimited');"}
 function make(lang){
  const currency=lang?'USD':'BRL',contract=contractFor(currency)
  const L=x=>x.split('|')[lang]
  const step=(label,title,body,tip,why,extra)=>({label:L(label),title:L(title),body:L(body),tip:L(tip),why:L(why),...(typeof extra==='string'?{panel:extra}:extra)})
  const py=(code,checks,solution)=>({kind:'py',code,checks,solution})
  const sql=(view,code,solution,expected)=>({kind:'sql',code,solution,extra:sources[view],expected,files:[view+(view==='events'?'.jsonl':'.csv')]})
  return [
  [
   step('Pedido|Request','“Quase em tempo real” é quanto tempo?|How close is “near real time”?',
    'Uma venda acaba de acontecer. A gerente quer ver o pedido no painel antes de reorganizar a expedição. Leia o que as três pessoas disseram na reunião e escolha o compromisso que a equipe consegue medir.|A sale just went through. The manager needs to see the order before reassigning dispatch staff. Read the three accounts and choose a commitment the team can measure.',
    'Procure um início, um fim, um limite e alguém que possa conferir. A hora em que o job começou deixa de fora uma parte da espera.|Look for a start, an end, a limit and someone who can check it. Starting the clock with the job leaves out part of the wait.',
    'Se a loja perguntar quanto tempo esperou, guarde o horário da venda e o instante em que ela apareceu no painel. A diferença mede o atraso de publicação. Antes de investigar o pipeline, confira se os dois relógios estão sincronizados.|How long did the store wait? Record when the sale happened and when it appeared on the dashboard. The difference is the publication delay. Check that both clocks agree before investigating the pipeline.','interview'),
   step('Relógio|Timeline','A venda chegou um segundo tarde demais|The sale missed the cutoff by a second',
    'A coleta das 10h acabou de fechar. Mova a venda para perto do começo ou do fim do intervalo. A próxima coleta leva todos os pedidos acumulados. Depois dela, processar e publicar leva quatro minutos.|The 10 a.m. collection just closed. Move the sale toward either end of the interval. The next poll collects all pending orders. Processing and publication then take four minutes.',
    'O pedido das 10h00min01s perde a coleta das 10h. Com intervalo de dez minutos, ele espera 9 min 59 s antes de ser coletado.|The 10:00:01 order missed the 10:00 poll. At a ten-minute interval it waits 9 min 59 s for collection.',
    'O atraso muda conforme a posição da venda entre duas coletas. O limite conservador soma um intervalo completo e os quatro minutos fixos. Aqui não há fila nem sobreposição de trabalho.|Delay depends on where the sale falls between polls. A conservative bound adds one full interval to four fixed minutes. Here there is no queue or contention.','clock'),
   step('Falha|Failure','Onde cabem os três minutos do retry?|Where can a three-minute retry fit?',
    'Um erro temporário acrescenta três minutos à entrega. Ajuste a coleta para respeitar 15 minutos mesmo se uma venda perder a coleta por pouco. Observe quantas vezes por dia a origem será consultada.|A temporary error adds three minutes to delivery. Adjust polling to stay within 15 minutes even when a sale just misses a poll. Watch how often the source is queried daily.',
    'Comece pelos 15 minutos. Reserve quatro para processar e publicar e três para uma nova tentativa. O restante é o intervalo máximo.|Start with 15 minutes. Set aside four for processing and publication and three for one retry. The remainder is your maximum interval.',
    'A frequência também tem custo. No limite exato, qualquer atraso adicional estoura o prazo. Combine com a operação como sinalizar uma atualização atrasada.|Polling has a cost. At the exact limit, any further delay breaks the target. Agree on how operations will see stale data.','retry'),
   step('Python|Python','A regra passa quando bate no limite?|Does the exact boundary pass?',
    'A função recebe tempos em segundos. Ela aprova uma agenda que não reserva tempo para repetir. Corrija o cálculo. Uma entrega exatamente aos 900 segundos é válida.|The function takes seconds. It approves a schedule without reserving time for a retry. Fix the calculation. Delivery at exactly 900 seconds qualifies.',
    'Some os três tempos antes de comparar. Rode também com retry igual a zero.|Add all three times before comparing. Also try a zero retry.',
    'Esta é uma verificação de projeto para o cenário previsto. Para acompanhar o serviço, meça também o atraso de cada entrega real.|This is a design check for a stated scenario. To monitor the service, also measure actual delivery delay.',py(latency.replace(' + retry <=',' <='),`for a,b,c,d in [(600,240,180,900),(480,240,180,900),(481,240,180,900),(600,240,0,900),(3,4,1,7)]:
    assert fits(a,b,c,d)==(a+b+c<=d)`,latency))
  ],[
   step('Volume|Volume','Cabe um mês de eventos nesse espaço?|Will a month of events fit?',
    'Cada evento ocupa 1.000 bytes e chegam 100 por segundo. Calcule um dia comum e acrescente um pico em que a taxa sobe para 300 durante dez minutos. Compare uma cópia com três.|Each event uses 1,000 bytes and 100 arrive every second. Size a normal day, then add a ten-minute burst at 300 per second. Compare one copy with three.',
    'Um dia tem 86.400 segundos. Durante o pico, some apenas 200 eventos extras por segundo à base. Um GB decimal tem um bilhão de bytes.|A day has 86,400 seconds. Add only the extra 200 events per second during the burst. One decimal GB is a billion bytes.',
    'Para chegar ao mês, repetimos o mesmo dia 30 vezes e contamos cada cópia por inteiro. O que mudaria no disco? Compare a economia da compressão com o espaço de índices, arquivos temporários e versões antigas que a equipe precisa guardar.|The estimate repeats one day 30 times and counts each full copy. What would change on disk? Weigh compression savings against space for indexes, temporary files and the older versions the team needs to keep.','volume'),
   step('Pico|Burst','A fila ainda cresce depois da promoção?|Does the queue keep growing after the sale?',
    'O pico começa às 10h. A cada segundo chegam 300 eventos por dez minutos. Depois voltam a chegar 100. Mude a capacidade e percorra o gráfico para descobrir quando a fila volta a zero.|The burst starts at 10:00. For ten minutes 300 events arrive each second. The rate then returns to 100. Adjust capacity and move through the chart to see when the backlog clears.',
    'Com capacidade para 200 por segundo, entram 100 a mais do que saem durante o pico. Depois sobram 100 vagas por segundo para reduzir a fila.|At capacity 200, arrivals exceed service by 100 each second during the burst. Afterwards 100 spare slots per second drain the backlog.',
    'Se o serviço processa apenas o que chega após o pico, a fila antiga nunca diminui. Aumentar a capacidade depois da promoção também exige tempo de inicialização.|If service only matches new arrivals after the burst, the existing backlog never shrinks. Scaling after a sale can also take startup time.','burst'),
   step('Espera|Wait','Quem entrou por último espera dez minutos?|Does the last arrival wait ten minutes?',
    'A fila atende por ordem de chegada, ou FIFO. Acompanhe um evento no fim do pico. Compare o tempo até ele ser atendido com o tempo até a fila inteira ficar vazia.|This queue serves in arrival order, or FIFO. Follow an event at the end of the burst. Compare its wait with the time needed to empty the whole queue.',
    'Os próximos eventos ficam atrás do seu. Para a espera individual, divida a fila pela capacidade total. Para esvaziar a fila, desconte o fluxo que continua entrando.|New arrivals join behind you. For individual wait divide backlog by full capacity. For drainage subtract ongoing arrivals from service capacity.',
    'É uma aproximação com fluxo contínuo e eventos do mesmo tamanho. Prioridades, partições lentas e tamanhos diferentes exigem medições por fila.|This is a continuous-flow approximation with equal-sized events. Priorities, slow partitions and unequal sizes require per-queue observations.','wait'),
   step('Python|Python','A fila pode ficar negativa?|Can the queue go negative?',
    'O código calcula a fila de um intervalo com taxa constante. Ao processar mais do que chega, ele pode inventar uma fila negativa. Corrija o limite inferior e teste dois intervalos seguidos.|The code models a constant-rate interval. When service outpaces arrivals it can invent a negative queue. Fix the lower bound and try two consecutive intervals.',
    'Use o maior valor entre zero e a fila calculada. Passe o saldo do primeiro intervalo como initial no segundo.|Take the larger of zero and the computed backlog. Pass the first interval’s result as initial for the second.',
    'Depois do pico, capacidade ociosa não vira crédito para eventos futuros. Por isso a fila para em zero.|Unused capacity cannot be saved for future events. That is why the queue stops at zero.',py(queue.replace('max(0, initial + (incoming - capacity) * seconds)','initial + (incoming - capacity) * seconds')+'\nprint(backlog(100,200,601,peak))',`for a,b,c,d in [(300,200,600,0),(100,200,600,60000),(100,200,601,60000),(0,100,1,10),(50,50,4,12)]:
    assert backlog(a,b,c,d)==max(0,d+(a-b)*c)`,queue+'\nprint(backlog(100,200,601,peak))'))
  ],[
   step('Desenho|Design','O que precisa continuar disponível amanhã?|What must still be available tomorrow?',
    'Hoje a equipe pede relatórios SQL. Amanhã talvez precise refazer o processamento a partir de fotos e arquivos recebidos. Monte um caminho, mude o pedido e retire um componente. Observe qual capacidade desaparece.|Today the team needs SQL reports. Tomorrow it may need to reprocess photos and original files. Build a path, change the request and remove a component. See which capability disappears.',
    'Um warehouse gerencia tabelas para consulta. Um data lake guarda arquivos variados. Um lakehouse acrescenta gerenciamento de tabelas sobre arquivos. O que você decidiu preservar?|A warehouse manages queryable tables. A data lake stores varied files. A lakehouse adds table management over files. What did you choose to keep?',
    'A equipe pode manter o arquivo bruto ao lado do warehouse. Se amanhã pedirem a tabela como estava ontem, confira também a retenção. Para voltar àquela versão, ainda precisam existir os dados e os metadados que dizem quais arquivos faziam parte dela.|A team can keep raw files alongside a warehouse. If someone asks for yesterday’s table, check the retention policy too. Reconstructing that version takes both the data and the metadata identifying which files belonged to it.','build'),
   step('Publicação|Publish','Uma consulta pegou metade do lote|A query caught half a batch',
    'A versão 1 tem dois arquivos que somam 200. Na versão 2, ambos mudam. Publique um arquivo por vez e leia durante a troca. Repita mantendo a versão antiga até a nova ficar completa.|Version 1 has two files totalling 200. Both change in version 2. Publish one at a time and read mid-update. Repeat while keeping the old version visible until the new one is complete.',
    'A troca de um ponteiro para um conjunto completo é atômica quando o leitor só consegue observar uma das duas versões inteiras.|A pointer switch to a complete set is atomic when readers can only see one whole version or the other.',
    'Uma lista de arquivos pode misturar versões. Neste modelo, o catálogo troca a referência em uma operação atômica e cada consulta fixa um snapshot. Leitores antigos precisam dos arquivos antigos até terminarem.|A file listing can mix versions. Here the catalog atomically switches the reference and each query pins a snapshot. Existing readers need the old files until they finish.','snapshot'),
   step('Operação|Operations','Quem cuida disso às três da manhã?|Who owns this at 3 a.m.?',
    'Compare três propostas para a Farol. Veja quem coordena as escritas, onde a consulta compete por recursos e como seria a saída para outro fornecedor. Mude a exigência e registre o que poderia retirar.|Compare three proposals for Farol. Check who coordinates writes, where queries compete for resources and how to switch vendors. Change a requirement and record what you could remove.',
    'Acompanhe uma consulta grande e a atualização do painel ao mesmo tempo. Separar filas ou compute protege o painel, mas acrescenta custo.|Trace a large query and a dashboard update running together. Separate queues or compute protect the dashboard but add costs.',
    'Às três da manhã, quem consegue impedir que uma consulta pesada atrase o painel? Procure na proposta quem controla as filas, quanto custa separar os recursos e como recuperar a última versão. Se a equipe trocar de fornecedor, quais dados e definições ela consegue levar?|At 3 a.m., who can keep one expensive query from delaying the dashboard? Look for who controls the queues, what separate capacity costs and how to restore the last good version. If the team switches providers, which data and definitions can it take along?',{panel:'trade',memo:'arch-trade'}),
   step('Evidência|Evidence','O teste de compute escolhe o armazenamento?|Can a compute test choose storage?',
    'Use as mesmas execuções do P10. A consulta mostra o melhor tempo. Troque pelo pior de cada configuração, mantendo workers e custo total. Confira quais informações ainda faltam.|Use the P10 runs. The query shows the best time. Return the slowest run per setup instead, keeping worker count and total cost. Identify the missing evidence.',
    'Substitua MIN por MAX. Cada custo usa segundos de execução multiplicados pelos workers e pela tarifa horária, divididos por 3.600.|Replace MIN with MAX. Multiply seconds by workers and hourly rate, then divide by 3,600.',
    'A e B neste CSV são configurações de compute do P10. O arquivo não mede leituras simultâneas, portabilidade ou vazão de ingestão. Não use seus tempos como previsão para os desenhos do P11.|A and B in this CSV are P10 compute setups. It measures neither concurrent reads nor portability nor ingestion throughput. Do not use these timings as predictions for the P11 designs.',sql('runs',rates.replace('MAX','MIN'),rates,[['A',2,200,.95],['B',4,140,1.3]]))
  ],[
   step('Domínios|Domains','Um pedido pode aparecer duas vezes no caixa?|Can one order appear twice in cash flow?',
    'O pedido 1001 teve um recebimento e uma devolução. Veja os dois registros e escolha uma chave para cada produto de dados. Identifique quem responde por uma diferença de valor.|Order 1001 had a receipt and a refund. Inspect both entries and choose a key for each data product. Identify who investigates an amount mismatch.',
    'Um domínio é a parte do negócio responsável pela definição e qualidade de determinados dados. Pedidos registra a venda. Pagamentos registra cada movimento de dinheiro.|A domain owns the meaning and quality of part of the business data. Orders records a sale. Payments records each cash movement.',
    'Uma venda seguida de um estorno gera dois movimentos no caixa. O segundo reduz o saldo e preserva o registro da venda. Para outra equipe interpretar essas linhas, inclua no contrato o que cada uma representa, sua chave, a unidade do valor e o horário de atualização.|A sale followed by a refund gives you two cash movements. The second reduces the balance while preserving the record of the sale. Help the next team read those rows by documenting their meaning, key, unit of measure and update time in the contract.','domains'),
   step('Interface|Interface','Todo consumidor precisa de uma API?|Does every consumer need an API?',
    'Combine o formato de entrega com o trabalho de cada equipe. A operação quer reagir a mudanças, o financeiro quer conferir o dia inteiro e o atendimento precisa localizar um pedido por vez.|Fit the delivery interface to the work. Operations reacts to changes, Finance checks an entire day and Support looks up one order at a time.',
    'Uma API atende uma consulta pontual. Uma tabela facilita filtros e agregações. Um evento avisa que algo mudou. Um arquivo fechado pode viajar com contagem, total e identificação da versão.|An API serves a lookup. Tables support filtering and aggregation. An event announces a change. A sealed file can carry a count, total and version identifier.',
    'O mesmo domínio pode oferecer várias interfaces sob uma regra comum. Documente versão, permissões, como repetir a leitura e qual é o corte de cada entrega.|One domain may offer multiple interfaces under a common rule. Document version, access, how to retry and the cutoff of each delivery.','interfaces'),
   step('Migração|Migration','Um ajuste fez R$ 80 virar R$ 8.000|A change turned $80 into $8,000',
    'Um produtor quer trocar reais por centavos. Teste a troca no mesmo campo. Depois publique uma versão paralela, migre os dois leitores e só retire a versão antiga quando houver evidência de que ninguém mais a usa.|A producer wants to switch from dollars to cents. Try changing the same field. Then publish a parallel version, migrate both readers and retire the old one only after verifying no users remain.',
    'A versão 1 lê amount. A versão 2 lê amount_cents e currency. Um número pode continuar sendo inteiro e mudar completamente de sentido.|Version 1 reads amount. Version 2 reads amount_cents and currency. An integer can keep its type while its meaning changes completely.',
    'Mesmo sem erro de schema, a mudança pode quebrar a conta. Compare os valores normalizados, monitore leituras antigas por uma janela combinada e mantenha um caminho de volta.|Even with a valid schema the numbers can break. Compare normalized amounts, monitor old readers for an agreed window and retain a rollback path.','migration'),
   step('Contrato SQL|SQL contract','Gere a versão em centavos|Produce the version in cents',
    'Prepare a v2 de 1º de fevereiro de 2026. A consulta inicial apenas muda o nome. Converta o valor para centavos inteiros, preserve as duas chaves e ordene por event_id.|Prepare v2 for February 1, 2026. The starter simply renames a field. Convert values to integer cents, preserve both keys and order by event_id.',
    'Multiplique por 100 antes do arredondamento. Usamos valores exatos em reais inteiros nesta amostra. Para frações, combine escala decimal e regra de arredondamento.|Multiply by 100 before rounding. The fixture contains exact whole dollars. Agree on decimal scale and rounding for fractional values.',
    'O financeiro recebe três movimentos, com 8.000, 15.000 e 9.000 centavos. A soma de 32.000 centavos corresponde a R$ 320.|Finance receives three movements of 8,000, 15,000 and 9,000 cents. Together 32,000 cents equals $320.',sql('payments',contract.replace(' * 100',''),contract,[['E02',1002,8000,currency],['E04',1004,15000,currency],['E05',1005,9000,currency]]))
  ],[
   step('Réplicas|Replicas','O painel mostra R$ 200. Posso confiar?|The dashboard says $200. Can I trust it?',
    'Às 10h03, a réplica que atende o painel perde contato com a origem. Na origem, um pagamento passa de R$ 80 para R$ 90 às 10h15. Avance o relógio e escolha como apresentar a última cópia ao time de operação.|At 10:03 the dashboard replica loses its connection to the source. A payment changes from $80 to $90 at 10:15 at the source. Advance time and decide how to present the last copy to operations.',
    'Uma réplica é uma cópia do estado. A ausência de mensagens pode significar uma falha de comunicação, mesmo quando nada parece ter mudado.|A replica holds a copy of the state. Silence can indicate a broken connection even if nothing appears to change.',
    'Os R$ 200 ainda servem para consultar o último corte, desde que o painel mostre o horário. Para aprovar uma operação que depende do saldo atual, espere a réplica voltar a acompanhar a origem. Os dois pagamentos e a correção desta simulação são independentes do replay a seguir.|The $200 figure still describes the last snapshot if you show its cutoff time. For a decision that needs the current balance, wait for the replica to catch up. This example’s two payments and correction are separate from the replay that follows.','replica'),
   step('Pagamento|Payment','A cobrança foi aceita, mas a resposta sumiu|The charge succeeded but the reply vanished',
    'O caixa pediu uma cobrança de R$ 80. A confirmação se perdeu. Tente novamente com a mesma chave ou crie outra. Compare com uma tentativa feita enquanto a autoridade de pagamento está inacessível.|Checkout requested an $80 charge. The response was lost. Retry with the same key or create another. Compare with an attempt while the payment authority is unavailable.',
    'A chave de idempotência identifica uma intenção. O serviço grava a chave, o conteúdo e a decisão de forma atômica. Repetir a mesma intenção deve devolver a decisão já registrada.|An idempotency key identifies one intent. The service atomically stores the key, payload and decision. Repeating the same intent should return the recorded outcome.',
    'Uma chave nova pode gerar outra cobrança. Reutilizar a chave com valor diferente deve causar recusa. O prazo de retenção das chaves precisa cobrir a janela de tentativas.|A new key can cause a second charge. Reusing a key with a changed amount must fail. Retain keys throughout the retry window.','charge'),
   step('Replay|Replay','O que volta quando a conexão é restabelecida?|What returns after reconnection?',
    'Agora use os oito eventos de events.jsonl, na ordem do arquivo. Refaça o lote inteiro, repita a leitura e peça ao produtor uma versão corrigida. Observe o saldo, o registro de exclusão e o conflito.|Now use the eight events from events.jsonl in file order. Replay the full file, repeat it and request a corrected version from the producer. Watch the balance, deletion marker and conflict.',
    'A versão prevalece sobre o horário de chegada. Mantenha o marcador de DELETE para que uma versão antiga não recrie E01. Guarde a primeira ocorrência válida de cada versão neste cenário.|Version outranks arrival time. Retain the DELETE marker so an old version cannot recreate E01. Keep the first valid occurrence of each version in this case.',
    'O conflito de E02 continua no histórico mesmo após a correção. Este fluxo é independente de payments.csv. IDs iguais nos dois arquivos não autorizam uma conciliação entre eles.|The E02 conflict stays in the audit history even after correction. This stream is independent of payments.csv. Identical IDs do not justify joining them.','replay'),
   step('Auditoria|Audit','Chegou duas vezes ou mudou de valor?|Was it resent or did the amount change?',
    'Liste os pares de ID e versão que chegaram mais de uma vez. Mostre o número de chegadas e quantos conteúdos de negócio diferentes existem. Corrija a consulta que só mostra conflitos.|List the ID and version pairs received more than once. Show arrivals and distinct business payloads. Fix the query that reports conflicts only.',
    'Uma linha de variants representa um conteúdo. Para contar chegadas, some copies. Lote e hora de chegada não fazem parte do conteúdo de negócio.|Each variants row represents one payload. Sum copies to count arrivals. Batch and arrival time are transport metadata.',
    'E01 v1 chegou três vezes com o mesmo conteúdo. E02 v2 chegou duas vezes com valores diferentes. Descartar toda repetição esconderia o conflito.|E01 v1 arrived three times with one payload. E02 v2 arrived twice with different values. Dropping all repeats would hide the conflict.',sql('events',audit.replace('HAVING SUM(copies)','HAVING COUNT(*)'),audit,[['E01',1,3,1],['E02',2,2,2]]))
  ],[
   step('Ensaio|Drill','O serviço voltou. Quanto ficou para trás?|Service is back. What was left behind?',
    'A falha ocorreu às 10h30. A última cópia recuperável corresponde às 10h10. O sistema ligou às 10h55, mas o financeiro só validou a retomada às 11h05. Marque os dois intervalos relevantes.|Failure struck at 10:30. The last recoverable copy is from 10:10. The system started at 10:55 but Finance validated recovery only at 11:05. Identify both relevant intervals.',
    'O RPO limita a janela de dados que podemos perder. O RTO limita a duração da interrupção. Aqui o serviço só volta a valer após a conferência.|The recovery point objective (RPO) limits tolerable data loss in time. The recovery time objective (RTO) limits downtime. Here service resumes after verification.',
    'O intervalo entre a cópia e a falha indica quanto você pode ter perdido. Se o histórico ficou guardado e íntegro, talvez dê para refazer os eventos desse período. Antes de prometer essa recuperação, teste a restauração da cópia e o replay na mesma sequência.|The gap between the backup and the failure tells you how much you could have lost. An intact, durable event history may let you rebuild that interval. Test the restore and replay together before promising that recovery.','drill'),
   step('Plano|Plan','Uma restauração mais rápida resolve os dois problemas?|Can a faster restore fix both problems?',
    'A equipe aceita perder até 15 minutos e ficar até 45 minutos sem o serviço. Compare três ensaios com a mesma hora de falha. Escolha o que passa nas duas metas.|The team accepts up to 15 minutes of lost work and 45 minutes of downtime. Compare three drills with the same failure time. Pick the one meeting both goals.',
    'Compare o ponto recuperável com a falha. Em seguida, meça da falha até o fim da validação. Uma cópia mais recente pode levar mais tempo para recuperar.|Compare the recovery point with failure. Then measure from failure until verification. A more recent copy may take longer to recover.',
    'Registre o último ponto comprovado por um teste. A simples existência de backups agendados não diz se os arquivos podem ser lidos e reconciliados.|Record the last point proven by a test. A backup schedule alone cannot establish whether files can be read and reconciled.','restore'),
   step('Python|Python','O alarme verifica a janela certa?|Does the alert check the right window?',
    'O script usa datetime e devolve dois valores booleanos na ordem RPO, RTO. A segunda conta começou no horário da cópia. Corrija o início e teste uma retomada que termina no dia seguinte.|This datetime script returns two booleans in RPO, RTO order. Its second calculation starts at backup time. Fix the start and test recovery across midnight.',
    'Use a falha como início do segundo intervalo. As datas compartilham o mesmo fuso e as medições são em minutos inteiros.|Use failure time as the start of the second interval. All times share one time zone and are measured in whole minutes.',
    'A validação das 11h05 ocorre 35 minutos após a falha. O intervalo entre a cópia e a validação inclui 20 minutos em que o serviço ainda funcionava.|Verification at 11:05 is 35 minutes after failure. The time from backup to verification includes 20 minutes when service was still running.',py(recovery.replace('minutes(failure, verified)','minutes(point, verified)'),`from datetime import timedelta
f = datetime(2026, 2, 1, 23, 55)
for before, after in [(20,35),(15,45),(12,46),(16,28)]:
    assert meets(f-timedelta(minutes=before), f, f+timedelta(minutes=after)) == (before<=15, after<=45)`,recovery)),
   step('Decisão|Decision','Como outra equipe vai entender a escolha?|How will the next team understand your choice?',
    'Escreva um registro de decisão de arquitetura, ou ADR. Selecione um plano de recuperação, descreva o risco que aceitou e marque uma data para rever o teste com os responsáveis.|Write an architecture decision record (ADR). Choose a recovery plan, describe the risk you accepted and set a date to repeat the test with the owners.',
    'Uma justificativa útil mostra qual alternativa quase venceu e o que faria a equipe mudar de ideia. Quem confirma que o saldo recuperado está correto?|A useful record names the runner-up and what would change the team’s mind. Who verifies the restored balance?',
    'O registro preserva o contexto da decisão. Guarde novas medições em uma revisão posterior, para que seja possível entender por que a equipe mudou o plano.|The record preserves decision context. Keep new measurements in a later revision so the team can explain why it changed course.',{panel:'adr',memo:'arch-adr'})
  ],[
   step('Desenhos|Designs','O que fica entre a venda e o painel?|What sits between the sale and the dashboard?',
    'Desenhe duas rotas para a Farol. A usa arquivos e um warehouse. B mantém um log de eventos e tabelas versionadas. Ajuste o ritmo de publicação e a capacidade de entrada de Pagamentos em cada opção. Pedidos tem um caminho independente.|Design two paths for Farol. A uses files and a warehouse. B keeps an event log and versioned tables. Set the publish interval and intake capacity for Payments on each path. Orders runs independently.',
    'O recebimento é contínuo nos dois desenhos. Depois de entrar, o evento pode esperar até um intervalo inteiro pela próxima publicação. O financeiro usa o detalhe versionado no fechamento diário.|Intake is continuous for both designs. Once admitted, an event can wait up to one full interval for publication. Finance uses versioned detail at daily close.',
    'Compare as duas arquiteturas deste projeto durante os dez minutos em que Pagamentos recebe 300 eventos por segundo. Depois o ritmo volta a 100. Se o trabalho se acumular no pico, quando a fila voltará ao normal? Tanto A quanto B guardam dados para replay.|Compare the two designs in this project during the ten minutes when Payments takes in 300 events per second. The rate then drops back to 100. If a backlog builds up, when will it clear? Both A and B retain data for replay.','design'),
   step('Orçamento|Budget','Cabe no prazo mesmo com uma tentativa extra?|Does one retry still fit?',
    'Compare o limite de atraso durante o pico com a meta de 15 minutos. Reserve quatro minutos para processar e publicar e mais três para um retry. Selecione uma opção viável para o ensaio. Volte aos desenhos para alterar qualquer hipótese.|Compare the peak delay bound against the 15-minute target. Allow four minutes for processing and publication plus three for one retry. Select a viable option to test. Revisit Designs to change assumptions.',
    'Some a maior espera na fila, o intervalo de publicação e os sete minutos reservados. O limite é conservador. Os máximos podem ocorrer em momentos diferentes.|Add peak queue wait, the publish interval and seven reserved minutes. This is a conservative bound. The maxima may occur at different times.',
    'A aprovação cobre o pico com conexão ativa. No próximo passo você terá que lidar com uma condição mais severa. Cada segundo de atraso precisa aparecer no relatório.|Approval covers a connected burst. Next you will face a more severe condition. Account for every second of delay in your review.','budget'),
   step('Plantão|Incident','A conexão com Pagamentos caiu no pico|Payments disconnected during the peak',
    'Às 10h, o link cai. Escolha a duração da queda e reserve espaço para as mensagens que se acumulam na origem. Decida o que continua disponível e faça a recuperação. O replay usa oito eventos em uma linha do tempo independente. O extrato diário é outra conferência.|At 10:00 the link fails. Choose the duration and size the source buffer. Decide what stays available and recover. Eight events test replay logic on a separate timeline. The daily statement is a separate check.',
    'Restaure a partir do último ponto confirmado. Repita o lote para verificar a idempotência. Resolva o conflito com o produtor. Compare o extrato por chave antes de encaminhar o fechamento.|Resume at the last confirmed point. Repeat the batch to test idempotency. Resolve the conflict with the producer. Check statement entries by key before submitting the close.',
    'Um limite acima de 15 minutos indica que a equipe não pode garantir a meta nesse cenário. A operação precisa enxergar o último corte confiável. Uma conferência aprovada ainda requer a autorização do financeiro.|A bound above 15 minutes means the target cannot be guaranteed for this scenario. Operations needs a visible last reliable cutoff. Passing reconciliation still requires Finance approval.','oncall'),
   step('Revisão|Review','Defenda a escolha diante da operação e do financeiro|Defend the design to Operations and Finance',
    'Escolha o plano de recuperação e distribua as responsabilidades. Na nota, explique o custo, a alternativa descartada, o risco durante a falha e o que faria você mudar de ideia. Inclua uma hipótese a medir e a data da revisão.|Choose the recovery plan and assign responsibilities. In your note, discuss cost, the alternative, outage risk and what would make you switch. Include an assumption to measure and a review date.',
    'A falha do link e o ensaio de recuperação de desastre são testes diferentes. No segundo, aplique RPO de 15 e RTO de 45 minutos. Confira os dois relógios.|Link loss and disaster recovery are different tests. In the second, use a 15-minute RPO and a 45-minute RTO. Check both clocks.',
    'Leve os dois desenhos, a curva da fila e a decisão para a revisão. Os cálculos podem ser reproduzidos. Cabe à equipe avaliar a justificativa e testar as hipóteses com uma carga representativa.|Bring both designs, the queue trace and the record to review. Calculations are reproducible. The team must evaluate the rationale and test the assumptions with a representative workload.',{panel:'defense',memo:'p11-memo'})
  ]]
 }
 return {make,topics,sources,rates,contractFor,audit}
})()
