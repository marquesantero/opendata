const ProcessLessons=(()=>{
 const topics=['medição memória CPU profiling benchmark materialização worker','partição slot agendamento escalonamento parallelism tarefa worker','shuffle broadcast rede join memória plano dimensão','skew hot key pré-agregação partial sum count salting','streaming microbatch batch event time arrival tempo janela','watermark estado atraso late data checkpoint recuperação flush','painel revisão reconciliação SLA política dashboard reconciliation Giro Porto Kafka KRaft Airflow Spark Kubernetes K3s S3 SeaweedFS Parquet worker ETag If-Match 412 concorrência concurrent writers']
 const csv=`CREATE VIEW orders AS SELECT * FROM read_csv('orders.csv',
 types={'store_id':'VARCHAR','amount':'DECIMAL(12,2)'});`
 const events=`LOAD json;
CREATE VIEW events AS SELECT row_number() OVER () AS pos, *
FROM read_json_auto('events.jsonl',format='newline_delimited');`
 const hot=`CREATE TABLE sales AS
SELECT i AS id, i % 4 AS worker,
       CASE WHEN i < 800 THEN 0 ELSE 1 + (i-800)//50 END AS store,
       CASE WHEN i < 800 THEN 10 ELSE 30 END AS amount
FROM range(1000) t(i);`
 const profile=`import csv, io, time
from pathlib import Path
from decimal import Decimal

def now():
    return time.perf_counter() * 1000

def generate(copies):
    with open("orders.csv", newline="") as source:
        base = list(csv.DictReader(source))
    with open("input.csv", "w", newline="") as f:
        out = csv.DictWriter(f, fieldnames=list(base[0]))
        out.writeheader()
        for n in range(copies):
            for row in base:
                out.writerow(dict(row, order_id=f"{n}-{row['order_id']}"))

copies = 200
generate(copies)
t0 = now()
raw = Path("input.csv").read_bytes()
rows = list(csv.DictReader(io.StringIO(raw.decode())))
t1 = now()
valid = [r for r in rows if r["canceled"] == "0"]
total = sum(Decimal(r["amount"]) for r in valid)
t2 = now()
Path("total.txt").write_text(str(total))
t3 = now()
print(len(rows), "rows", len(raw), "bytes")
print("read / compute / write (ms)")
print([round(b-a, 3) for a, b in [(t0,t1),(t1,t2),(t2,t3)]])
print("total", total)`
 const compare=`import csv, time, sys
from decimal import Decimal

def measure(materialize):
    start = time.perf_counter()
    with open("orders.csv") as f:
        base = list(csv.DictReader(f))
    stream = (dict(r, order_id=f"{n}-{r['order_id']}")
              for n in range(500) for r in base)
    rows = list(stream) if materialize else stream
    total = sum(Decimal(r["amount"]) for r in rows
                if r["canceled"] == "0")
    ms = (time.perf_counter()-start)*1000
    print("list" if materialize else "generator",
          round(ms, 2), "ms", sys.getsizeof(rows), "B", total)
    return total

a = measure(True)
b = measure(False)`
 const slots=`def schedule(tasks, slots):
    free = [0] * slots
    for cost in tasks:
        worker = free.index(min(free))
        free[worker] += cost
    return max(free)

work = [2, 2, 2, 14]
print(schedule(work, 4))
print(schedule(work, 2))
print(schedule(sorted(work, reverse=True), 2))`
 const monthly=(downtown,beach)=>`WITH dim(store_id, name) AS (
  VALUES ('007', '${downtown}'), ('7', '${beach}')
)
SELECT o.store_id, d.name, COUNT(*) AS n, SUM(o.amount) AS sales
FROM orders o JOIN dim d USING (store_id)
WHERE canceled=0 GROUP BY o.store_id, d.name
ORDER BY o.store_id;`
 const partial=`WITH partial AS (
  SELECT worker, store, SUM(amount) AS subtotal, COUNT(*) AS n
  FROM sales GROUP BY worker, store
)
SELECT COUNT(*) AS partial_rows, SUM(n) AS source_rows,
       SUM(subtotal) AS revenue
FROM partial;`
 const avg=`WITH parts AS (
 SELECT store, SUM(amount) AS revenue, COUNT(*) AS n
 FROM sales GROUP BY store
)
SELECT ROUND(SUM(revenue)/SUM(n), 2) AS avg_sale
FROM parts;`
 const windows=column=>`SELECT (minute(${column}::TIME) // 10) * 10 AS start_min,
       COUNT(*) AS messages
FROM events GROUP BY start_min ORDER BY start_min;`
 const stream=`import json
from pathlib import Path
from collections import Counter

rows = [json.loads(s) for s in Path("events.jsonl").read_text().splitlines()]
def simulate(delay, split):
    state = {"pos": 0, "max": -1, "counts": [0, 0], "late": []}

    def consume(end):
        for i in range(state["pos"], end):
            minute = int(rows[i]["event_time"].split(":")[1])
            window = minute // 10
            watermark = state["max"] - delay
            if (window + 1)*10 <= watermark:
                state["late"].append(i + 1)
            else:
                state["counts"][window] += 1
            state["max"] = max(state["max"], minute)
            state["pos"] = i + 1

    consume(split)
    Path("checkpoint.json").write_text(json.dumps(state))
    state = json.loads(Path("checkpoint.json").read_text())
    consume(len(rows))
    return state

for delay in (5, 15):
    print(delay, simulate(delay, 5))`
 const auditSetup=events+`
CREATE VIEW panels AS SELECT * FROM read_json_auto('windows.json');`
 const audit=`WITH batch AS (
 SELECT (minute(event_time::TIME)//10)*10 AS start_min,
        COUNT(*) AS n
 FROM events GROUP BY start_min
)
SELECT p.delay, p.start, p.initial, p.corrections,
       p.initial + p.corrections - b.n AS gap
FROM panels p JOIN batch b ON p.start = b.start_min
ORDER BY p.delay, p.start;`
 function make(lang){
  const downtown=lang?'Downtown':'Centro',beach=lang?'Beach':'Praia'
  const L=s=>s.split('|')[lang]
  const step=(label,title,body,tip,why,options={})=>({label:L(label),title:L(title),body:L(body),tip:L(tip),why:L(why),...options})
  const py=(code,checks,x={})=>({kind:'py',code,checks,...x})
  const sql=(code,expected,extra,x={})=>({kind:'sql',code,expected,extra,...x})
  return [
   [
    step('Medição|Timing','A carga demorou. Por onde começar?|The job was slow. Where do we start?',
     'Você recebeu oito pedidos da Farol e uma reclamação sobre o tempo do relatório. Vamos ampliar a amostra. O programa cria 200 cópias, dá um código único a cada pedido e mede três etapas. Execute duas vezes. Qual delas consumiu mais tempo?|You have eight Farol orders and a complaint about a slow report. Grow the sample first. This program makes 200 copies, assigns unique IDs and times three stages. Run it twice. Which stage took longest?',
     'Localize <code>t0</code> no programa. As cópias já estavam prontas nesse momento? Para medir cada etapa, subtraia o horário de início do horário de término.|Find <code>t0</code> in the program. Had it already made the copies by then? To time each stage, subtract its start time from its end time.',
     'Ao comparar os tempos, lembre o que entrou em cada medida. A leitura inclui interpretar o CSV. O cálculo descarta cancelamentos e soma as vendas. Na escrita, só o total vai para um arquivo em memória. Que tempo extra você precisaria medir se esse arquivo ficasse em um disco remoto?|Reading includes parsing the CSV. The calculation filters out cancellations and adds the amounts. The write saves just the total to an in-memory file. What extra time would you need to measure if that file lived on a remote drive?',
     py(profile,`assert len(rows)==len({r["order_id"] for r in rows})==copies*8
assert total==650*copies and len(valid)==7*copies
assert Path("total.txt").read_text()==str(total)`,{files:['orders.csv']})),
    step('Memória|Memory','Preciso guardar todas as linhas?|Do I need to keep every row?',
     'Compare duas maneiras de somar 4 mil pedidos. A primeira monta a lista inteira. A segunda cria um pedido por vez. Confira se as somas batem antes de comparar tempo e memória.|Compare two ways to sum 4,000 orders. One builds the entire list. The other creates one order at a time. Confirm the totals match before comparing time and memory.',
     'O tamanho impresso é o do objeto rows. O gerador ainda depende das oito linhas de base.|The size shown is for the rows object. The generator still needs the eight base records.',
     'O gerador evita reter as 4 mil linhas. A lista permite voltar a uma posição sem refazer o trabalho. getsizeof mede o próprio objeto e exclui os dicionários referenciados pela lista. Use esses bytes como uma pista sobre retenção, sem confundir com pico de memória.|A generator avoids retaining 4,000 records. A list supports repeated access without recomputation. getsizeof measures the container itself and excludes the dictionaries referenced by the list. Use this as a retention clue, separate from peak memory.',
     py(compare,'assert a==b==325000',{files:['orders.csv'],memo:'proc-memory'})),
    step('Execução|Run','Dois workers terminam antes de um?|Are two workers faster than one?',
     'Escolha quantas vezes repetir os oito pedidos e rode o teste com um e dois workers. Cada worker executa o cálculo em uma thread separada do navegador. Compare o total em reais e o tempo até a última resposta.|Choose how many times to repeat eight orders and run with one and two workers. Each worker is a separate browser JavaScript thread. Compare the sales total and wall time to the last response.',
     'Comece com a amostra pequena. Depois aumente o volume e repita algumas vezes.|Start small. Then increase the volume and repeat a few times.',
     'A medição total inclui criar workers, enviar a base e receber as somas. O cálculo interno repete os pedidos em memória. O navegador decide quando cada thread roda. Um ganho neste dispositivo não prevê o desempenho de um cluster.|Wall time includes worker startup, sending inputs and receiving sums. Each worker repeats a small in-memory sample. The browser schedules the threads. A speedup here cannot predict a cluster’s performance.',{panel:'workers'}),
    step('Diagnóstico|Diagnosis','A CPU está ocupada ou esperando?|Busy CPU or waiting?',
     'Uma tarefa de 100 segundos passou 35 calculando, 45 esperando a origem e 20 gravando. Simule uma CPU duas vezes mais rápida e depois uma leitura duas vezes mais rápida. Qual mudança reduz mais o tempo total?|A 100-second task spent 35 computing, 45 waiting for the source and 20 writing. Double CPU speed, then double read speed. Which change saves more wall time?',
     'Mude uma coisa por vez. O trecho acelerado passa a durar a metade.|Change one factor at a time. The accelerated phase takes half as long.',
     'A conta supõe etapas seguidas, sem sobreposição. Na operação, separe tempo de CPU, espera por rede, leitura do armazenamento e escrita. Para investigar a origem lenta, compare bytes transferidos e latência por chamada com uma execução saudável.|This model assumes sequential stages without overlap. In operation, separate CPU, network waits, storage reads and writes. For a slow source, compare transferred bytes and per-request latency to a healthy run.',{panel:'time',memo:'proc-time'})
   ],
   [
    step('Tarefas|Tasks','Quatro tarefas somam 20 s. Quando o relatório sai?|Four tasks total 20 s. When is the report ready?',
     'O arquivo foi dividido em quatro partes, as partições. Cada uma vira uma tarefa. Uma vaga, ou slot, só pode executar uma tarefa por vez. Leia as barras da esquerda para a direita. Em que segundo todos os resultados estão disponíveis?|The file has four partitions. Each becomes a task and each slot runs one at a time. Read bars from left to right. When are all outputs ready?',
     'Tarefas que começam juntas podem terminar em momentos diferentes.|Tasks that start together can finish at different times.',
     'Ao fim de 2 segundos, três tarefas já terminaram. Com quatro vagas, a mais longa também começou no instante zero e termina no segundo 14. É quando a próxima etapa pode começar. Os 20 segundos somam o trabalho das quatro tarefas, inclusive o que aconteceu ao mesmo tempo.|Three tasks finish after 2 seconds. With four slots, the longest one also started at time zero and finishes at second 14. That’s when the next stage can start. Adding up 20 seconds of work counts time spent working in parallel.',{panel:'schedule'}),
    step('Ordem|Order','Por que duas vagas às vezes bastam?|When are two slots enough?',
     'Use duas vagas. Compare a fila original com a tarefa longa na frente. O desenho coloca a próxima tarefa na primeira vaga livre. Veja em que momento a de 14 segundos começa.|Use two slots. Compare input order with longest first. Each task goes to the first available slot. Watch when the 14-second task starts.',
     'Siga a tarefa de 14 segundos nas duas filas. Em que instante ela consegue uma vaga? Some os 14 segundos a esse instante e confira se ainda há outra tarefa em execução.|Track the 14-second task in both queues. When does it get a slot? Add 14 seconds to that start time and check whether any other task is still running.',
     'A etapa cai de 16 para 14 segundos. Você não ganhou capacidade. Mudou a ordem de trabalho. Em produção, estimativas de tamanho e histórico ajudam a escolher o que iniciar primeiro.|The stage drops from 16 to 14 seconds with the same capacity. Only scheduling changed. Input sizes and task history can help choose what starts first.',{panel:'schedule'}),
    step('Divisão|Split','Vale a pena dividir a maior partição?|Should we split the biggest partition?',
     'A tarefa de 14 segundos pode virar duas de 7. Teste a divisão e acrescente o custo de iniciar cada tarefa. Compare dois e quatro slots. Observe também quanto tempo as vagas passam ociosas.|Split the 14-second task into two 7-second tasks. Add per-task startup time. Compare two and four slots. Watch unused capacity as well.',
     'As partes claras no começo de cada barra representam inicialização.|Light sections at the start of bars represent startup.',
     'Mais partições podem distribuir melhor a carga. Elas também aumentam custos de agendamento e aberturas de arquivo. Dividir só funciona quando as partes podem rodar separadamente e o resultado permite combinação.|More partitions can spread work, at the cost of scheduling and file opens. Splitting helps only if parts run independently and their results can be combined.',{panel:'schedule'}),
    step('Escala|Scale','O último worker a terminar decide o prazo|The last worker sets the deadline',
     'O programa calcula até quando cada vaga ficará ocupada. A função devolve a soma desses tempos. Corrija o retorno para medir a duração da etapa e confira os três cenários.|The program tracks when each slot becomes free. The function returns the sum of those times. Fix the return value to measure stage duration and verify all three schedules.',
     'Procure o maior instante em free.|Look for the largest timestamp in free.',
     'Uma vaga ociosa não acelera automaticamente a tarefa presa em outra. Antes de ampliar a infraestrutura, veja quantas tarefas independentes ainda podem ser distribuídas.|An idle slot cannot automatically speed up a task on another worker. Before scaling up, count independent tasks that can still be scheduled.',
     py(slots.replace('max(free)','sum(free)'),`assert schedule(work, 4)==14
assert schedule(work, 2)==16
assert schedule([14,2,2,2], 2)==14
assert schedule([4,2,1],1)==7`,{solution:slots}))
   ],

   [
    step('Chave|Key','O que precisa se encontrar para fazer o JOIN?|What needs to meet for a join?',
     'O arquivo foi repartido alternando linhas entre A e B antes de retirar cancelados. Queremos juntar as compras ao cadastro de lojas. Escolha uma loja e veja quais pedidos válidos estão longe do destino da chave.|We assigned alternating rows to A and B before filtering canceled orders. Join the orders with a store directory. Pick a store and find eligible orders away from their key’s destination.',
     'Neste exercício a loja 007 ficou em A. A loja 7 ficou em B.|Store 007 belongs to A. Store 7 belongs to B.',
     'Siga um pedido até o worker que cuida da loja dele. Se já estiver lá, ele não gera tráfego entre workers. Se precisar mudar de lugar, entra na contagem. Essa redistribuição dos dados por chave é o shuffle.|Trace one order to the worker responsible for its store. If the order is already there, it adds nothing to network traffic. Otherwise its move counts. This redistribution of rows by key is a shuffle.',{panel:'routing'}),
    step('Rede|Network','Mover as compras ou copiar o cadastro?|Move orders or copy the directory?',
     'Partimos de um cadastro central com duas lojas. No shuffle, cada registro do cadastro vai a um destino. No broadcast, o cadastro inteiro segue para cada worker e as compras ficam onde estão. Mude o tamanho do cadastro.|Start with a central directory of two stores. A shuffle sends each directory row to one destination. Broadcast copies the directory to both workers and keeps orders in place. Change the directory size.',
     'Conte 64 bytes por pedido movido e 32 bytes por linha de cadastro enviada.|Count 64 bytes per moved order and 32 bytes per transmitted directory row.',
     'Cinco pedidos cruzam a rede no shuffle. Para duas lojas, isso dá 320 + 64 bytes. Broadcast usa 2 × 64 bytes. São estimativas sem compressão, protocolos ou tentativas extras. As lojas acrescentadas não têm pedidos neste lote.|Five orders cross the network during the shuffle. With two stores that means 320 + 64 bytes. Broadcast takes 2 × 64 bytes. These estimates omit compression, protocol overhead and retries. Added stores have no orders in this batch.',{panel:'network'}),
    step('Memória|Memory','O arquivo cabe. E a tabela em memória?|The file fits. Does the in-memory table?',
     'A equipe reservou 32 KiB por worker para o cadastro. No modelo, cada linha ocupa 128 bytes após a expansão. Compare 256 e 257 lojas. Quanto espaço falta para uma cópia completa?|The team reserves 32 KiB per worker for the directory. Each expanded row costs 128 bytes in this model. Compare 256 and 257 stores. How much more space does a full copy need?',
     'Converta os 32 KiB em bytes multiplicando por 1.024. A cópia inteira precisa caber em cada worker. Quanto sobra em um deles depois de carregar 256 lojas?|Multiply 32 KiB by 1,024 to get bytes. Each worker needs room for a full copy. How much space does one worker have left after loading 256 stores?',
     'A 257ª linha excede o limite por 128 bytes. Reavalie a estratégia antes de forçar broadcast. O shuffle ainda exige memória para cada partição. Aqui supomos divisão uniforme e mostramos o espaço de ambos os planos.|Row 257 exceeds the budget by 128 bytes. Revisit the strategy before forcing broadcast. Shuffle also needs memory per partition. We assume an even split and show space for both plans.',{panel:'network',memo:'proc-join'}),
    step('Conferência|Validation','O plano novo preservou as vendas?|Did the new plan preserve sales?',
     'Calcule quantidade e receita por loja usando o cadastro no SQL. Depois duplique a linha de 007 no bloco VALUES. A soma continua fechando? Restaure a consulta e confirme os totais.|Compute order count and revenue by store with the SQL directory. Duplicate the 007 row inside VALUES. Does the sum still reconcile? Reset and verify the original amounts.',
     'O JOIN precisa de uma única linha de cadastro por código.|The join needs one directory row per store code.',
     'O plano físico decide como executar. O contrato define o resultado certo. O DuckDB aqui roda no navegador, sem o tráfego da simulação. Uma chave repetida prejudica as duas estratégias.|The physical plan decides how to execute. The contract defines correctness. DuckDB runs inside this browser without the simulated traffic. Duplicate directory keys affect both strategies.',
     sql(monthly(downtown,beach),[['007',downtown,4,420],['7',beach,3,230]],csv,{files:['orders.csv']}))
   ],
   [
    step('Sintoma|Symptom','Quatro workers pararam. Um continua ocupado.|Four workers stopped. One is still busy.',
     'Mil compras foram agrupadas por loja em cinco partições. Uma loja concentra 800. Compare a maior partição com a mediana. Reduza a concentração sem mudar o total.|One thousand orders were grouped into five store partitions. One store has 800. Compare the largest partition with the median. Reduce concentration without changing the total.',
     'Com 800 na primeira partição, cada uma das outras quatro recebe 50.|With 800 in the first partition, the other four each receive 50.',
     'A partição mais carregada recebeu 16 vezes a mediana. Esse desequilíbrio, o skew, explica por que uma tarefa continua enquanto as outras já acabaram. Em produção, confira também os bytes e o tempo por tarefa. Uma única linha grande pode dar mais trabalho que centenas de pequenas.|The busiest partition got 16 times the median load. That imbalance, known as skew, helps explain the one worker still running. In production, check bytes and task durations too. One large row can take more work than hundreds of small ones.',{panel:'skew'}),
    step('Evidência|Evidence','A demora acompanha a chave?|Does the slowdown follow the key?',
     'Confira a distribuição fixa de 800 e 4 × 50 com SQL. A tabela sales tem uma linha por compra. Retorne a loja e a contagem, da maior para a menor. Desempate pelo código.|Verify the fixed 800 and 4 × 50 distribution in SQL. Each sales row represents one purchase. Return store and count, largest first, breaking ties by store.',
     'Agrupe por store. O campo worker indica quem recebeu a linha antes de reagrupar.|Group by store. The worker field identifies the row’s original worker.',
     'A origem usa quatro workers e o resultado tem cinco grupos. Trocar o número de destinos sem mudar a chave ainda concentra as 800 linhas da mesma loja.|The source uses four workers and the result has five groups. Increasing destinations while preserving the key still routes all 800 rows for one store together.',
     sql('SELECT store FROM sales LIMIT 5;',[[0,800],[1,50],[2,50],[3,50],[4,50]],hot,{solution:'SELECT store, COUNT(*) AS n FROM sales\nGROUP BY store ORDER BY n DESC, store;'})),
    step('Redução|Reduction','Quantas linhas precisam atravessar a rede?|How many rows have to move?',
     'Cada worker pode somar suas vendas por loja antes do shuffle. Execute e compare o número de resumos enviados com o de compras na origem. Confirme a receita total.|Each worker can sum sales by store before the shuffle. Compare summaries sent with original sales rows and check revenue.',
     'Conte quantas lojas diferentes aparecem em um worker. Repita nos outros três. Se a mesma loja aparecer em dois workers, quantos resumos dela vão seguir pela rede?|Count the distinct stores on one worker, then repeat for the other three. If a store appears on two workers, how many summaries for that store will cross the network?',
     'De mil compras saem 20 resumos. A queda de 98% é em linhas. Para estimar tráfego, meça os bytes de cada representação. O SQL mostra o resultado lógico da redução, sem exigir uma execução distribuída.|One thousand purchases become 20 summaries. The 98% reduction is in rows. Measure bytes per representation to estimate traffic. SQL demonstrates the logical reduction without a distributed engine.',
     sql(partial,[[20,1000,14000]],hot)),
    step('Média|Mean','Qual informação a média perdeu?|What did the mean lose?',
     'Uma loja vendeu 800 itens a R$ 10. As outras quatro venderam 50 cada a R$ 30. A consulta dá o mesmo peso às cinco lojas. Corrija o preço médio por venda a partir dos componentes.|One store sold 800 items for $10 each. The other four sold 50 each for $30. This query weights stores equally. Fix the average per sale using the components.',
     'Some as receitas e divida pela soma das contagens.|Divide total revenue by total count.',
     'A média das lojas é 26. A média por venda é 14. Ao distribuir uma média, transporte soma e contagem até o último agrupamento. Contagens distintas pedem outro cuidado porque dois grupos podem compartilhar IDs.|The store mean is 26. The per-sale mean is 14. Carry sums and counts to the final grouping. Distinct counts need special handling because groups may share IDs.',
     sql(avg.replace('SUM(revenue)/SUM(n)','AVG(revenue/n)'),[[14]],hot,{solution:avg}))
   ],
   [
    step('Fluxo|Feed','O painel conta mensagens ou saldos?|Are we counting messages or balances?',
     'A operação quer saber quantas mensagens chegam à plataforma, inclusive reenvios e exclusões. Vamos simular streaming com o arquivo da área 05. A cada nova mensagem, atualize o painel sem esperar pelo restante. O que acontece com a contagem quando chega o DELETE?|Operations wants to count incoming messages, including retries and deletes. Simulate streaming with the area 05 file. Update the dashboard as each message arrives, before you have the full input. What happens to the count when DELETE arrives?',
     'A posição 5 é uma mensagem, mesmo sem valor de venda.|Position 5 is a message even without a sales amount.',
     'Lembra do reenvio de E01 na ingestão? O saldo não aumentou, mas o sistema precisou receber a mensagem outra vez. Aqui medimos esse trabalho contando cada posição do arquivo uma vez. Ao retomar a execução, ler de novo a mesma posição não aumenta a contagem.|Remember the E01 resend? The balance stayed put, but the system still had to receive another message. Here we measure that work by counting each file position once. Reading the same position again during recovery contributes nothing extra.',{panel:'flow'}),
    step('Lote|Batch','Como agrupar as oito mensagens de uma vez?|How can we group all eight messages at once?',
     'Agora processe em batch. O lote inteiro já está disponível antes da primeira conta. Cada janela dura dez minutos. O resultado deve ter o minuto inicial e a quantidade por horário do evento, em ordem. Veja onde cairia uma linha das 10h10 em ponto.|Read the entire file as a batch. Each window lasts ten minutes. Return the starting minute and count by event time in order. Where would an event at exactly 10:10 land?',
     'O início entra na janela e o fim pertence à seguinte. Neste arquivo todos os horários são da mesma hora.|The start is included and the end belongs to the next window. All timestamps in this file share one hour.',
     'Os minutos 0 e 10 representam 10h00 e 10h10. Dividir o minuto por dez funciona para esta amostra de uma hora. Em produção, preserve data, hora e fuso na chave da janela.|Minutes 0 and 10 stand for 10:00 and 10:10. Dividing minute values works within this hour. Keep the date, hour and time zone when defining production windows.',
     sql(windows('event_time'),[[0,5],[10,3]],events,{files:['events.jsonl']})),
    step('Chegada|Arrival','Onde foi parar o E03?|Where did E03 go?',
     'Troque o relógio no painel. Depois altere o SQL para usar arrival. Compare as três janelas de chegada com as duas de evento. O ID do E03 mudou?|Switch clocks in the panel. Then change SQL to use arrival. Compare the three arrival windows with two event windows. Did the ID of E03 change?',
     'O evento E03 ocorreu às 10h05 e chegou às 10h28. Localize esses dois horários na régua. Em qual janela você o contaria para medir o movimento da loja? E para medir o trabalho de quem recebe os dados?|E03 happened at 10:05 a.m. and arrived at 10:28 a.m. Find both times on the timeline. Which window measures store activity? Which one measures the receiving system’s workload?',
     'As duas leituras somam oito. O horário do evento descreve quando a atividade ocorreu. A chegada mostra quando a plataforma recebeu trabalho. Para dimensionar a entrada, a segunda pode ser mais útil.|Both readings total eight. Event time describes when activity occurred. Arrival time tells us when work reached the platform. For intake capacity planning the second may be more useful.',
     sql(windows('event_time'),[[0,3],[10,4],[20,1]],events,{files:['events.jsonl'],solution:windows('arrival'),panel:'flow'})),
    step('Frequência|Cadence','Vale publicar a cada mensagem?|Should we publish after each message?',
     'Compare a atualização a cada linha com microbatches de até três mensagens. Uma publicação acontece ao completar cada grupo e o último grupo é liberado no fim do arquivo. Observe a espera da linha mais antiga.|Compare publishing each row with microbatches of up to three messages. Publish when a group fills and flush the last group at end of file. Observe how long the oldest record waits.',
     'A primeira linha de um grupo espera a chegada da última.|The first record in a group waits for its last record.',
     'Um gatilho apenas por quantidade pode deixar dados parados numa tarde tranquila. Se há um prazo, combine quantidade com tempo máximo. O fim deste arquivo é conhecido. Um fluxo contínuo pode não terminar.|A count-only trigger can leave records waiting on a quiet afternoon. Add a maximum delay when a deadline matters. This file has a known end. A continuous stream may never finish.',{panel:'cadence',memo:'proc-cadence'})
   ],
   [
    step('Limite|Boundary','Quando posso fechar a janela das 10h00?|When can we close the 10:00 window?',
     'A Farol adotou uma regra para este laboratório. Subtraia cinco minutos do maior horário de evento já visto. Esse limite é o watermark. Avance até o DELETE. O limite já alcançou o fim da primeira janela?|Farol chose a rule for this lab. Subtract five minutes from the highest event time observed. That boundary is the watermark. Advance to DELETE. Has the boundary reached the end of the first window?',
     'Feche quando o fim da janela for menor ou igual ao watermark. O cálculo usa o relógio do evento.|Close when the window end is at or before the watermark. Use event time.',
     'O DELETE chegou às 10h17, mas o horário de evento mais recente era 10h16. Ao descontar cinco minutos desse horário, o watermark chega a 10h11. Como o fim da janela era 10h10, podemos fechá-la com três mensagens. Ao trocar de motor ou operador, confira qual regra ele usa para fechar janelas.|DELETE arrived at 10:17. The latest event time was 10:16, so subtracting five minutes puts the watermark at 10:11. That clears the 10:10 boundary and closes the first window with three messages. Check the closing rule again when you change engines or operators.',{panel:'water'}),
    step('Atraso|Late data','O que fazer com uma janela já publicada?|How do we handle a published window?',
     'Parta do fechamento e leia as posições 6, 7 e 8. Separe os eventos que exigem correção. Por que o E02 da posição 7 pode entrar normalmente mesmo tendo um horário menor que o máximo?|Start from the first close and read positions 6, 7 and 8. Identify the corrections. Why can E02 at position 7 enter normally even though it is older than the maximum?',
     'Localize o horário do evento E02 e o fim da janela que o contém. Qual desses dois horários a regra de fechamento compara com o watermark?|Find the timestamp of E02 and the end of its window. Which of those times does the closing rule compare with the watermark?',
     'As posições 6 e 8 pertencem à janela encerrada. A posição 7 cai na segunda, ainda aberta. Mantemos o valor publicado e as correções separadas para explicar a revisão. Uma mensagem atrasada não desaparece.|Positions 6 and 8 belong to the closed window. Position 7 belongs to the second, still open. We keep the published value and corrections separate so revisions remain explainable. Late records do not disappear.',{panel:'water'}),
    step('Retomada|Recovery','O processo caiu depois da quinta linha|The job stopped after row five',
     'O exemplo Python salva posição, máximo observado, contagens e atrasos. Ele retoma uma posição cedo demais. Corrija o início do range e compare uma execução inteira com a recuperação após cada linha.|The Python example saves the offset, maximum event time, counts and late arrivals. It restarts one record too early. Fix the start of range and compare a full run with recovery after every position.',
     'pos conta linhas já confirmadas. O índice Python da próxima linha é pos.|pos counts committed records. The next Python index is pos.',
     'O checkpoint precisa combinar posição e estado da mesma execução. Aqui o arquivo intermediário existe dentro do Python. Em um serviço real, guarde também versões da fonte e da regra e coordene o checkpoint com a publicação.|A checkpoint must pair a position and state from the same run. Here the intermediate file lives inside Python. A service also needs source and rule versions plus coordination with publication.',
     py(stream.replace('range(state["pos"], end)','range(max(0, state["pos"] - 1), end)'),`for split in range(9):
    assert simulate(5,split)=={"pos":8,"max":16,"counts":[3,3],"late":[6,8]}
    assert simulate(15,split)=={"pos":8,"max":16,"counts":[5,3],"late":[]}`,{solution:stream,files:['events.jsonl']})),
    step('Espera|Waiting','E se não chegar mais nada?|What if nothing else arrives?',
     'Leia até o fim com 15 minutos de tolerância. Veja o que ainda está aberto. Use o fechamento manual e compare com o cenário de cinco minutos. Qual janela só fechou porque o teste acabou?|Read to the end with 15 minutes of tolerance. Inspect open windows. Flush manually and compare with five minutes. Which windows closed only because the test ended?',
     'O relógio da plataforma avança até 10h28, mas o maior horário de evento continua em 10h16.|Arrival reaches 10:28 but the maximum event time stays at 10:16.',
     'Um watermark baseado só nos eventos pode ficar parado quando a origem silencia. O botão encerra uma entrada finita. Em streaming contínuo, combine atualizações provisórias com uma política explícita para inatividade e correções.|A watermark based solely on events can stall when a source goes quiet. The button ends a finite input. For a continuous stream define provisional updates, idle-source handling and corrections.',{panel:'water',memo:'proc-water'})
   ],
   [
    step('Perfil|Profile','Como provar que as duas partições cobrem o lote?|How can we prove both partitions cover the batch?',
     'A operação precisa de um volume provisório em cinco minutos e de uma contagem revisada para o fechamento. Execute duas tarefas. Uma recebe as posições ímpares, a outra as pares. Compare as somas por janela com o lote completo.|Operations needs provisional volume within five minutes and revised counts for closing. Run two tasks. One gets odd positions and the other even positions. Compare their window counts against the full batch.',
     'Compare as contagens janela por janela. Se uma mensagem sair de uma janela e entrar em outra, o que acontece com o total do turno?|Compare counts one window at a time. If a message moves from one window to another, what happens to the shift total?',
     'No perfil de tempo, você mediu inclusive a criação das duas threads locais. Já na contagem das janelas, acompanhe o arquivo na ordem em que as mensagens aparecem. As duas partições contribuem para cada janela e usam um único watermark global.|The timing includes starting both local threads. For the window counts, follow the messages in file order. Both partitions contribute to each window and share a single global watermark.',{panel:'workers'}),
    step('Incidente|Incident','O painel consegue voltar depois da queda?|Can the dashboard recover after a crash?',
     'Escolha cinco minutos. Salve após o DELETE, recarregue a página se quiser e retome a partir da linha 6. Encerre o arquivo. Repita com quinze minutos. Os dois resultados vão para a auditoria.|Choose five minutes. Save after DELETE, reload if you like and resume at row 6. Flush the file. Repeat at fifteen minutes. Both results feed the audit.',
     'Faça as três ações nas duas políticas. O estado de cada uma fica separado.|Complete the three actions under both policies. Each has its own state.',
     'A coluna Inicial guarda a contagem antes das correções. O fechamento no fim do arquivo é explicitamente forçado. A duração de estado é a soma dos minutos que cada janela ficou aberta desde a primeira mensagem recebida.|Initial holds counts before corrections. File-end closure is explicitly forced. State duration sums the time each window remained open since receiving its first record.',{panel:'recovery'}),
    step('Auditoria|Audit','Qual mensagem ficou de fora?|Did we leave any messages out?',
     'Compare os dois painéis com uma leitura independente do JSONL. Mostre tolerância, minuto inicial, contagem inicial, correções e diferença após revisão. Ordene por tolerância e minuto. A diferença deve ser zero em todas as linhas.|Compare both dashboards to an independent JSONL batch read. Return tolerance, start minute, initial count, corrections and revised gap. Sort by tolerance and minute. Every gap should be zero.',
     'Agrupe as linhas de <code>events</code> pelo horário do evento. Para cada janela de <code>panels</code>, some <code>initial</code> e <code>corrections</code>. Subtraia dessa soma a contagem do lote completo. O que a diferença indica?|Group the rows in <code>events</code> by event time. For each window in <code>panels</code>, add <code>initial</code> and <code>corrections</code>. Subtract the full batch count from that sum. What does the difference tell you?',
     'O JOIN com a leitura completa testa os totais. A conferência do projeto também verifica as posições de 1 a 8, porque uma duplicação pode compensar uma ausência. A referência permite estudar antes de concluir o incidente.|Joining to the full read tests totals. Project checks also cover positions 1 through 8 since a duplicate can hide an omission. A reference run lets you study before completing the incident.',
     sql('SELECT * FROM panels ORDER BY delay, start;',[[5,0,3,2,0],[5,10,3,0,0],[15,0,5,0,0],[15,10,3,0,0]],auditSetup,{solution:audit,files:['events.jsonl','windows.json'],panel:'audit'})),
    step('Decisão|Decision','Qual número vai para a operação?|What number should operations see?',
     'Às 10h05, quais mensagens já tinham chegado? Proponha uma frequência para o painel, uma regra de fechamento e um caminho para as correções. Justifique a escolha com os resultados das duas políticas e registre o que testar antes de implantar.|Which records were known by 10:05? Propose a refresh interval, a closing rule and a correction process. Use both runs to justify your choice and record what to test before deployment.',
     'Às 10h05 havia três entregas conhecidas. Diferencie a frequência de atualização do atraso tolerado pelo watermark.|Three messages were known by 10:05. Separate refresh cadence from the delay allowed by the watermark.',
     'Uma saída possível é atualizar o provisório a cada cinco minutos, publicar a primeira edição com uma tolerância curta e registrar ajustes por posição. Identifique a edição, a hora da revisão e o responsável pelo aceite. A decisão final pede revisão humana.|One option is a five-minute provisional refresh, a short tolerance for initial publication and position-based corrections. Identify the release, revision time and approver. A person should review the final choice.',{panel:'delivery',memo:'proc-decision'})
   ]
  ]
 }
 return {make,topics,auditSetup,stream}
})()
