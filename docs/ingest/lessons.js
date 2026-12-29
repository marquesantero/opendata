const IngestLessons=(()=>{
 const topics=['jsonl raw bronze contrato upsert delete rastreabilidade payload','manifesto arquivos integridade bytes reenvio vazio manifest retry','api paginação cursor HTTP 429 retry backoff checkpoint world bank banco mundial','snapshot watermark incremental CDC exclusão fronteira log captura','fila tombstone offset replay idempotência conflito duplicata','schema drift quarantine validação migração correção reprocessamento','handoff incident recovery replay runbook plantão saldo Giro Porto Kafka KRaft Airflow Spark Kubernetes K3s S3 SeaweedFS Parquet']
 const load=`from pathlib import Path
import json

lines = Path("events.jsonl").read_text().splitlines()
events = [json.loads(line) for line in lines]
`
 const reader=load+`
for n, e in enumerate(events, 1):
    print(n, e["batch"], e["id"], e["version"], e["arrival"])`
 const contract=load+`
def valid(e):
    if e["op"] == "DELETE":
        return e.get("amount") is None
    value = e.get("amount")
    return (e["op"] == "UPSERT" and type(value) is int
            and 0 <= value <= 10**9)

test = events + [dict(events[0], amount=None)]
bad = [n for n, e in enumerate(test, 1) if not valid(e)]
print(bad)`
 const manifest=`from pathlib import Path

def describe(batch):
    path = Path(batch + ".jsonl")
    raw = path.read_bytes()
    return (batch, path.name, len(raw.splitlines()), len(raw))

print(describe("A"))
print(describe("B"))`
 const guard=`from pathlib import Path

def receive(reference, incoming):
    if incoming is None:
        return "missing"
    if incoming != reference:
        return "changed"
    return "empty" if incoming == b"" else "same"

a = Path("A.jsonl").read_bytes()
for candidate in [None, a, a[:-1], a.replace(b"120", b"125")]:
    print(receive(a, candidate))
print(receive(b"", b""))`
 const paging=`import csv
from pathlib import Path

with Path("orders.csv").open() as stream:
    rows = list(csv.DictReader(stream))

pages = {
    "start": (rows[:3], "p7k"),
    "p7k": (rows[3:6], "x2q"),
    "x2q": (rows[6:], None)
}
sink = {}
cursor = "start"
while cursor:
    data, after = pages[cursor]
    for row in data:
        sink[row["order_id"]] = row
    print(cursor, len(sink), after)
    cursor = after`
 const retries=`def fetch(statuses):
    waits = []
    for attempt, status in enumerate(statuses[:3], 1):
        if status == 200:
            return "ok", waits
        if status != 429 or attempt == 3:
            break
        retry_after = 3
        waits.append(max(retry_after, 2 ** attempt))
    return "stop", waits

print(fetch([429, 429, 200]))
print(fetch([429, 429, 429, 200]))
print(fetch([403, 200]))`
 const snapshot=`CREATE TABLE src AS SELECT * FROM (VALUES
  (1001, TIMESTAMP '2026-02-02 10:00:00',120),
  (1002, TIMESTAMP '2026-02-02 10:00:00',80),
  (1004, TIMESTAMP '2026-02-02 10:03:00',150)
) t(id, updated_at, total);
CREATE TABLE previous AS SELECT * FROM src;`
 const boundary=`SELECT id, total FROM src
WHERE (updated_at, id) > (TIMESTAMP '2026-02-02 10:00:00',1001)
ORDER BY updated_at, id;`
 const changes=snapshot+`
DELETE FROM src WHERE id = 1002;
UPDATE src SET total=155, updated_at=TIMESTAMP '2026-02-02 10:04:00' WHERE id=1004;`
 const logSQL=`CREATE TABLE snapshot AS SELECT * FROM (VALUES
 (1001,120),(1002,80)
) t(id,total);
CREATE TABLE change_log AS SELECT * FROM (VALUES
 (40,1002,'UPSERT',80), (41,1002,'DELETE',NULL),
 (42,1004,'UPSERT',150),(43,1001,'UPSERT',125)
) t(seq,id,op,total);`
 const bootstrap=`WITH combined AS (
 SELECT 40 AS seq, id, 'UPSERT' AS op, total FROM snapshot
 UNION ALL
 SELECT seq, id, op, total FROM change_log WHERE seq > 40
), latest AS (
 SELECT * FROM combined
 QUALIFY ROW_NUMBER() OVER (PARTITION BY id ORDER BY seq DESC) = 1
)
SELECT id, total FROM latest WHERE op <> 'DELETE' ORDER BY id;`
 const replay=load+`from ingest import process

for limits in ([3], [5], [8], [5, 8, 8]):
    result = process(lines, limits)
    print(limits, result["balance"], len(result["quarantine"]))`
 const answer=`SELECT id, version, op, amount
FROM positions ORDER BY id;`
 function make(lang){
  const py=Delivery.filesFor(lang)['ingest.py']
  const currency=lang?'USD':'BRL',foreign=lang?'BRL':'USD'
 const normalize=`def amount(x):
    if type(x) is int and 0 <= x <= 10**9:
        return x
    if isinstance(x, dict) and x.get("currency") == "${currency}":
        value = x.get("value")
        if type(value) is int and 0 <= value <= 10**9:
            return value
    raise ValueError("invalid_amount")`
 const samples=`

for v in [0, 35, {"value": 75, "currency": "${currency}"},
          {"value": 75, "currency": "${foreign}"}, True, None]:
    try:
        print(amount(v))
    except ValueError as error:
        print(error)`
 const repair=`import json
from ingest import process
`+normalize+`

raw = '{"batch":"C","id":"E04","version":1,"op":"UPSERT","amount":{"value":75,"currency":"${currency}"},"event_time":"10:33","arrival":"10:34"}'
before = process([raw], [1])
rejected = before["quarantine"][0]
fixed = json.loads(rejected["raw"])
fixed["amount"] = amount(fixed["amount"])
after = process([json.dumps(fixed)], [1, 1])
print(rejected["decision"], after["balance"])
print([x["decision"] for x in after["history"]])`

  const L=x=>x.split('|')[lang]
  const step=(label,title,body,tip,why,opt={})=>({label:L(label),title:L(title),body:L(body),tip:L(tip),why:L(why),...opt})
  const python=(code,checks,other={})=>({kind:'py',code,checks,...other})
  const sql=(code,expected,extra='',other={})=>({kind:'sql',code,expected,extra,...other})
  const testAmount=`assert amount(0)==0 and amount(35)==35
assert amount({"currency":"${currency}","value":75})==75
for v in (False, None, -1, 4.5, "5", {}, {"currency":"${foreign}","value":1}):
    try:
        amount(v)
    except ValueError:
        continue
    raise AssertionError(str(v))`
  return [
   [
    step('Chegada|Arrival','Chegaram oito linhas. São oito compras?|Eight lines arrived. Are they eight orders?',
     'Dois lotes de atualizações de saldo acabaram de chegar à Farol. A fonte é outra, independente do extrato da área 04. Compare as linhas 1 e 3. O que se repetiu e o que mudou? Use essa diferença para decidir o que cada linha representa.|Farol just received two batches of balance updates from a new source, separate from the statement in area 04. Compare lines 1 and 3. Which fields stayed the same and which changed? What does that tell you about what one line represents?',
     'Leia as linhas 1 e 3 como se fossem recibos. Qual horário foi registrado por quem fez a operação? Qual foi registrado por quem recebeu a mensagem?|Read lines 1 and 3 as receipts. Which timestamp did the sender record when the event happened? Which one did the receiver add?',
     'Cada linha do JSONL contém um objeto JSON. O mesmo evento pode chegar mais de uma vez. A linha identifica a entrega física. O par id e version identifica a mudança que precisamos avaliar. Os horários são do mesmo dia e fuso.|Each JSONL line holds one JSON object. One event can arrive multiple times. Line number identifies the delivery. The id and version pair identifies the change we must evaluate. All times share a day and time zone.',
     {panel:'raw',...python(reader,'assert len(events)==8 and events[0]["id"]==events[2]["id"] and events[0]["arrival"]!=events[2]["arrival"]')}),
    step('Relógios|Clocks','Quais mensagens demoraram mais de dez minutos?|Which messages took over ten minutes?',
     'A equipe monitora o atraso da origem. Retorne linha, ID e atraso em minutos para as entregas que levaram mais de dez minutos. O arquivo foi lido na ordem física.|The team monitors upstream delay. Return line number, ID and delay in minutes for deliveries that took over ten minutes. The file has been read in physical order.',
     'Subtraia event_time de arrival. Converta os dois textos para TIME e use date_diff.|Subtract event_time from arrival. Cast both strings to TIME and use date_diff.',
     'O reenvio de E01 levou 17 minutos e E03 chegou 23 minutos depois de ocorrer. Ordenar tudo por event_time apagaria a sequência em que o sistema recebeu as mudanças. Guarde os dois horários e uma posição de leitura.|The E01 retry took 17 minutes and E03 arrived 23 minutes late. Sorting everything by event_time would hide the sequence seen by the receiver. Preserve both clocks and a read position.',
     sql('SELECT line_no, id, event_time, arrival\nFROM events ORDER BY line_no;',[[6,'E01',17],[8,'E03',23]],Delivery.sqlSetup,{solution:`SELECT line_no, id,
       date_diff('minute', event_time::TIME, arrival::TIME) AS delay_min
FROM events WHERE delay_min > 10 ORDER BY line_no;`})),
    step('Contrato|Contract','Excluir também exige um valor?|Does a deletion need an amount?',
     'O parceiro usa UPSERT para definir o novo saldo e DELETE para excluir uma chave. Acrescentamos uma nona linha sem valor. O validador rejeitou também a linha 5. Corrija a regra para distinguir as operações.|The partner uses UPSERT to set a new balance and DELETE to remove a key. A ninth line has no amount. The validator also rejected line 5. Fix the operation-specific rule.',
     'Teste DELETE antes de exigir o inteiro. Um saldo zero é válido.|Check DELETE before requiring an integer. A zero balance is valid.',
     'Aqui os valores são reais inteiros de 0 a um bilhão. Em contratos com centavos, defina a escala e use centavos inteiros ou decimal. O validador completo de ingest.py também verifica chave, versão e horários.|This feed uses whole dollars from zero to one billion. For fractional amounts, specify the scale and use integer cents or a decimal type. The full ingest.py validator checks keys, versions and timestamps too.',
     python(contract.replace('return e.get("amount") is None','return False'),`assert bad==[9]
assert valid({"op":"UPSERT","amount":0})
assert not valid({"op":"UPSERT","amount":True})
assert not valid({"op":"DELETE","amount":2})`,{solution:contract})),
    step('Evidência|Evidence','Qual linha você devolveria ao fornecedor?|Which line would you send back?',
     'Simule um corte no fim de uma linha e uma mensagem sem ID. Execute o parser e localize cada rejeição pelo nome do arquivo e pela linha. Confira se o original continua igual.|Simulate a truncated line and a missing ID. Run the parser and trace each rejection to the source file and line. Check the original is unchanged.',
     'Abra ingest.py e procure parse. A evidência precisa apontar para o texto anterior à conversão.|Open ingest.py and find parse. Evidence must point to the original text before conversion.',
     'A área de entrada, às vezes chamada landing, guarda o recebido. Para investigar, registre também versão do objeto, lote e horário da coleta. Restrinja acesso ao bruto se houver dados pessoais. Uma mensagem ilegível ainda precisa de endereço.|The landing area preserves what arrived. For investigations also record object version, batch and collection time. Restrict access to sensitive raw data. Even an unreadable message needs an address.',
     python(load+`from ingest import parse

copy = lines.copy()
copy[1] = copy[1][:-1]
copy[5] = json.dumps({k:v for k,v in events[5].items() if k != "id"})
issues = []
for n, raw in enumerate(copy, 1):
    event, error = parse(raw)
    if error:
        issues.append((n, error))
        print("events.jsonl", n, error)
print(lines == Path("events.jsonl").read_text().splitlines())`,'assert issues == [(2, "invalid_json"), (6, "missing_id")] and lines!=copy',{memo:'trace'}))
   ],

   [
    step('Manifesto|Manifest','Como saber se a entrega veio inteira?|Did the whole batch arrive?',
     'Como descobrir se ficou faltando parte da entrega antes de ler os pedidos? O parceiro envia um <b>manifesto</b> com o nome do arquivo, o lote, o número de registros e o tamanho em bytes. Complete a medida que falta e confira os lotes A e B.|Could you spot an incomplete delivery before reading any orders? The partner sends a <b>manifest</b> listing the file name, batch, record count and size in bytes. Fill in the missing measurement and check batches A and B.',
     'read_bytes preserva inclusive o último caractere de quebra de linha. Conte os bytes de raw.|read_bytes includes even the final line break. Count the bytes in raw.',
     'O manifesto esperado deve vir de uma fonte confiável. Calcular o esperado a partir do arquivo já cortado faria a validação passar. Aqui as referências foram calculadas antes das falhas.|The expected manifest must come from a trusted source. Deriving expectations from a truncated file would let it pass. Here references were computed before faults were introduced.',
     python(manifest.replace('len(raw))','0)'),`assert describe("A")==("A","A.jsonl",3,308)
assert describe("B")==("B","B.jsonl",5,499)`,{solution:manifest,panel:'manifest'})),
    step('Reenvio|Resend','Mesmo nome, mesmo tamanho. É o mesmo lote?|Same name, same size. Same batch?',
     'O parceiro reenviou A.jsonl. Experimente a cópia idêntica, a troca de valor e o corte do arquivo. Antes de comparar o conteúdo, veja se só o tamanho e a contagem ajudam a decidir.|The partner resent A.jsonl. Try an identical copy, an amount change and a truncated file. Decide whether size and row count alone are enough before comparing content.',
     'Trocar 120 por 125 ocupa os mesmos três bytes.|Changing 120 to 125 still takes three bytes.',
     'Para estes arquivos pequenos, compare os bytes. Em produção, combine uma versão imutável do objeto com um checksum fornecido pelo produtor. Se o conteúdo mudar com o mesmo identificador de lote, preserve as duas cópias e peça confirmação.|Compare bytes for these small files. In production combine immutable object versions with a producer checksum. If a batch ID returns with different content, preserve both copies and request confirmation.',
     {panel:'receive'}),
    step('Ausência|Missing','Nenhum pedido ou nenhuma entrega?|No orders or no delivery?',
     'Um arquivo de zero bytes chegou com manifesto de zero linhas. Em outro dia não chegou arquivo. Execute os dois casos. Depois experimente trocar a primeira condição por if not incoming e veja o teste falhar.|A zero-byte file arrived with a zero-row manifest. Another day no file arrived. Run both cases. Try replacing the first condition with if not incoming and watch the check fail.',
     'Experimente <code>bool(None)</code> e <code>bool(b"")</code>. Se os dois testes derem o mesmo resultado, como você vai distinguir um arquivo vazio de uma entrega que faltou?|Try <code>bool(None)</code> and <code>bool(b"")</code>. If both tests give the same result, how can you tell an empty file from a missing delivery?',
     'O código empty permite fechar o período sem movimento porque houve confirmação. Com missing, o período continua em aberto. Um arquivo vazio quando eram esperadas três linhas também bloqueia a publicação.|Empty permits a quiet close only with confirmation. Missing leaves the window open. An empty file when three records were expected also blocks publication.',
     python(guard,`assert receive(b"",None)=="missing"
assert receive(b"",b"")=="empty"
assert receive(b"a",b"")=="changed"
assert receive(b"a",b"a")=="same"`)),
    step('Publicação|Publish','Você liberaria só a primeira metade?|Would you release just the first half?',
     'O relatório exige A e B. Receba A, tente publicar e depois envie uma cópia parcial de B. Recupere o arquivo completo e tente publicar duas vezes. Quantas edições ficaram visíveis?|The report requires A and B. Receive A, try publishing and then send a partial B. Recover the complete file and try publishing twice. How many editions are visible?',
     'Uma edição só fica pronta quando os dois arquivos conferem.|A release is ready only when both files match.',
     'A simulação troca um único ponteiro para a edição pronta. Em produção, grave os arquivos em uma versão nova e publique a referência de forma atômica. Registre a identificação da edição para reconhecer a repetição após uma falha de confirmação.|The simulation switches a single pointer to a ready edition. In production write a new version and publish its reference atomically. Record the release ID so retries after a lost acknowledgment are recognizable.',
     {panel:'publish',memo:'publish'})
   ],
   [
    step('Páginas|Pages','O que vem depois da página 1?|What follows page 1?',
     'A API da loja entrega no máximo três pedidos por página. Para pedir a próxima, devolva o token que a loja enviou. Só ela sabe interpretar essa posição. Siga start, p7k e x2q. Ao final, o número de linhas coincide com o de pedidos distintos?|The store API returns up to three orders per page. To keep reading, send back the token it gives you. Only the store knows what position the token represents. Follow start, p7k and x2q. How does the final row count compare with the number of distinct orders?',
     'O próximo token vem da resposta. None encerra a leitura.|The next token comes from the response. None ends the read.',
     'O cursor marca de onde continuar. As páginas desta simulação são estáveis. Em uma API real, confirme validade do token e consistência da listagem enquanto a origem recebe novas linhas.|A cursor marks where to resume. These simulated pages are stable. On real APIs, check token lifetime and whether concurrent writes can change the listing.',
     python(paging,'assert len(sink)==8 and cursor is None and sink["1001"]["store_id"]=="007"')) ,
    step('Retomada|Recovery','A página foi gravada. A confirmação sumiu.|The page was saved. Its acknowledgment was lost.',
     'Grave a primeira página. Na segunda, provoque uma falha antes da escrita e outra depois da escrita. Reenvie a mesma página e conclua a coleta. Acompanhe o cursor e a quantidade de IDs.|Commit page one. On page two fail before writing, then lose the acknowledgment after writing. Resend that page and finish. Watch the cursor and the unique ID count.',
     'Anote os IDs que você já tinha ao terminar a página 2. Releia a mesma página. Algum pedido novo apareceu ou você só recebeu outra cópia?|Write down the IDs you had after page 2. Read that page again. Did you get any new orders or just another copy?',
     'Um checkpoint guarda o progresso confirmado. Se a escrita e o checkpoint não puderem ser gravados juntos, o destino deve tolerar reenvios. Aqui usamos a chave do pedido sobre uma cópia estável.|A checkpoint stores confirmed progress. If writes and checkpoints cannot commit together, the destination must tolerate retries. We use order keys on a stable copy.',{panel:'cursor'}),
    step('Limite|Rate limit','O servidor pediu três segundos. E agora?|The server asked for three seconds. Now what?',
     'Injete HTTP 429, avance o relógio virtual e tente de novo. Repita até esgotar três tentativas. No código, faça o tempo de espera respeitar Retry-After e o backoff exponencial. A última falha precisa encerrar a coleta.|Inject HTTP 429, advance the virtual clock and retry. Exhaust three attempts. Edit the code to honor both Retry-After and exponential backoff. The last failure must stop collection.',
     'Escolha o maior valor entre três segundos e 2 elevado à tentativa.|Take the larger of three seconds and two raised to the attempt number.',
     'O primeiro intervalo é de 3 s e o segundo de 4 s. O exemplo recebe Retry-After em segundos. Um cliente real também trata datas HTTP, usa jitter para dispersar novas tentativas e mantém um prazo total. Um erro de permissão exige outra ação.|Delays here are 3 s and 4 s. This example receives Retry-After in seconds. Real clients also handle HTTP dates, add jitter to spread retries and enforce a deadline. Permission errors require a different response.',
     python(retries.replace('max(retry_after, 2 ** attempt)','2 ** attempt'),`assert fetch([429,429,200])==("ok",[3,4])
assert fetch([429]*3+[200])==("stop",[3,4])
assert fetch([403,200])==("stop",[])`,{solution:retries,panel:'limit'})),
    step('API real|Live API','O cadastro público chegou completo?|Did the full public directory arrive?',
     'Consulte a API do Banco Mundial. Busque a primeira página, interrompa a coleta e retome. Ao terminar, compare os registros com o total informado pelo serviço. Use SQL para contar códigos distintos e identificar agregados.|Query the World Bank API. Fetch the first page, pause and resume. Compare the final count with the service total. Use SQL to count unique codes and identify aggregates.',
     'O serviço usa números de página. A área de entrada só avança depois de conferir a página recebida.|The service uses page numbers. Staging advances only after checking the response.',
     'A lista inclui economias e grupos. Contar tudo como países seria um erro. A verificação de ID e total detecta algumas mudanças entre páginas, mas a API não garante aqui uma fotografia imutável. Se a origem mudar durante a leitura, reinicie a coleta.|The directory includes economies and groups. Treating every entry as a country would mislead. Checking IDs and totals catches some changes across pages. This exercise has no immutable source snapshot. Restart if the directory changes mid-read.',
     sql("SELECT COUNT(*) AS records, COUNT(DISTINCT id) AS ids,\n       COUNT(*) FILTER (WHERE region = 'Aggregates') AS groups_found\nFROM directory;",[], "LOAD json; CREATE VIEW directory AS SELECT * FROM read_json_auto('directory.json');",{panel:'live'}))
   ],
   [
    step('Snapshot|Snapshot','O banco muda enquanto você lê?|Does the database change while you read?',
     'Às 10h03, a extração guardou em <code>previous</code> a cópia de três pedidos. Enquanto você lê, a origem altera o 1004 e remove o 1002. Coloque a cópia e os dados atuais lado a lado. Como você identificaria o pedido que sumiu?|At 10:03 a.m. the extract saved three orders in <code>previous</code>. While you read them, the source updates 1004 and removes 1002. Compare the saved and current rows side by side. How can you spot the missing order?',
     'Parta da cópia completa e preserve suas linhas no JOIN.|Start from the complete copy and preserve its rows in the join.',
     'Um snapshot é um retrato consistente de um conjunto definido. Aqui o SQL de carga cria essa cópia antes das alterações. Em produção, confirme se todas as páginas enxergam a mesma versão e quais filtros delimitam a origem.|A snapshot is a consistent view of a defined set. The setup SQL copies it before updates. In production check that pages use the same version and that the source scope is explicit.',
     sql('SELECT id, p.total AS old_total, s.total AS current_total\nFROM previous p LEFT JOIN src s USING (id) ORDER BY id;',[[1001,120,120],[1002,80,null],[1004,150,155]],changes)),
    step('Empate|Ties','Dois pedidos no mesmo segundo|Two orders in the same second',
     'Em uma cópia estável, a página anterior terminou em 1001 às 10h00. O filtro por hora pulou 1002. Faça a retomada pelo par de colunas usado na ordenação.|In another stable copy, the last page ended at 1001 at 10:00. A timestamp-only filter skipped 1002. Resume using both sort columns.',
     'Compare (updated_at, id) com (TIMESTAMP \'2026-02-02 10:00:00\',1001).|Compare (updated_at, id) with (TIMESTAMP \'2026-02-02 10:00:00\',1001).',
     'O par fornece uma ordem total nesta foto. Ele não resolve uma atualização retroativa em uma tabela viva. Uma janela de sobreposição com deduplicação pode reduzir perdas. Avalie CDC quando precisar de todas as mudanças.|The pair gives a total order in this snapshot. It cannot fix backdated changes in a live table. Overlapping windows with deduplication can reduce misses. Consider CDC when every change matters.',
     sql("SELECT id, total FROM src\nWHERE updated_at > TIMESTAMP '2026-02-02 10:00:00'\nORDER BY updated_at, id;",[[1002,80],[1004,150]],snapshot,{solution:boundary})),
    step('Exclusão|Delete','O pedido sumiu sem atualizar o relógio|The order vanished without a timestamp update',
     'A carga incremental encontrou a atualização de 1004. Descubra qual ID da cópia anterior desapareceu da origem. Retorne apenas o ID que saiu.|The incremental read found the change to 1004. Find the ID missing from the current source. Return only the removed ID.',
     'Comece pelos IDs de <code>previous</code>. Para cada um, procure um par em <code>src</code>. Qual lado do <code>ANTI JOIN</code> deve guardar os IDs sem par?|Start with the IDs in <code>previous</code>. Look for a match in <code>src</code> for each one. Which side of the <code>ANTI JOIN</code> should supply the unmatched IDs?',
     'O registro apagado já não tem updated_at para consultar. Uma comparação desse tipo só autoriza exclusão se as duas fotos estiverem completas e cobrirem o mesmo universo. Um filtro de permissão pode fazer uma linha parecer excluída.|A deleted row has no updated_at left to query. This comparison justifies deletion only with complete snapshots of equal scope. A permission filter can make a row look deleted.',
     sql("SELECT id FROM src WHERE updated_at > TIMESTAMP '2026-02-02 10:03:00';",[[1002]],changes,{solution:'SELECT id FROM previous ANTI JOIN src USING (id);',memo:'delete'})),
    step('CDC|CDC','Como ligar a foto ao histórico de mudanças?|How do we connect a snapshot to a change log?',
     'A foto inclui tudo até a posição 40. O log de CDC registra cada mudança seguinte. A consulta remove exclusões cedo demais. Faça a seleção da versão mais recente antes de retirar as chaves excluídas.|The snapshot covers log position 40. The CDC log records subsequent changes. This query removes deletes too soon. Pick the latest version before filtering deleted keys.',
     'O filtro de operação deve ficar no SELECT final. Mantenha seq > 40 no log.|Move the operation filter to the final SELECT. Keep seq > 40 on the log.',
     'CDC significa captura de mudanças. A posição 41 remove 1002. Se você eliminar o DELETE antes do ranking, a linha antiga vence. Na implantação, coordene o ponto do snapshot com o log e monitore a retenção até terminar a cópia.|CDC means change data capture. Position 41 removes 1002. Discarding that delete before ranking brings the old row back. Coordinate the snapshot boundary with the log and monitor retention until copying finishes.',
     sql(bootstrap.replace('seq > 40',"seq > 40 AND op <> 'DELETE'").replace("latest WHERE op <> 'DELETE'","latest"),[[1001,125],[1004,150]],logSQL,{solution:bootstrap,panel:'log'}))
   ],
   [
    step('Fila|Queue','Três mensagens e só dois saldos|Three messages, two balances',
     'Acompanhe o saldo depois de cada uma das duas primeiras mensagens. Antes de processar a terceira, decida se espera um aumento e por quê. Processe a mensagem e abra o histórico. Que informação explica a decisão do programa?|Track the balance through the first two messages, one at a time. Before processing the third, decide whether you expect the balance to rise. Open the history after processing it. Which detail explains the program’s decision?',
     'A hora de chegada mudou. Compare ID, versão, operação, valor e hora do evento.|Arrival time changed. Compare ID, version, operation, amount and event time.',
     'O offset identifica uma posição na fila. Aqui usamos o número da linha em uma única sequência. Uma posição diferente pode entregar o mesmo evento. O UPSERT substitui o saldo de uma chave. Somar todos os valores recebidos duplicaria créditos.|An offset identifies a queue position. Here the line number belongs to a single sequence. Different positions can carry the same event. An upsert replaces a key’s balance. Adding every incoming amount would duplicate credits.',
     {panel:'queue',limit:3}),
    step('Exclusão|Delete','Por que E01 voltou depois de excluído?|Why did E01 return after deletion?',
     'Comece após A e processe até a linha 6. Compare guardar o marcador e apagar a chave. A linha das 10h18 é uma nova venda ou uma versão antiga?|Start after A and process through line 6. Compare retaining the marker with removing the key. Is the 10:18 arrival new or stale?',
     'Compare o saldo com E01 v2 e sem o registro da versão 2.|Compare the balance with and without the E01 v2 record.',
     'Chamamos o marcador de tombstone. Ele guarda a versão da exclusão para impedir a volta de uma mensagem antiga. Só descarte esse marcador quando houver garantia de que nenhuma versão antiga pode voltar, inclusive em um replay.|A tombstone records the delete version and blocks stale updates. Retire it only when older versions cannot return, including during a replay.',
     {panel:'queue',start:3,limit:6,forget:true}),
    step('Conflito|Conflict','O fornecedor insiste que o valor é 95|The supplier insists the value is 95',
     'Receba a linha 7. Ela disputa a mesma versão que os R$ 90 já aceitos. Conclua B, registre a decisão e depois teste uma correção autorizada com versão 3. A correção é um cenário à parte.|Receive line 7. It competes with the accepted $90 at the same version. Finish B, record a decision, then test an approved version 3 correction. This correction is a separate scenario.',
     'Compare a versão e o valor da linha 7 com os da mensagem já aceita. Se você inverter a ordem de chegada, terá alguma evidência nova sobre qual valor está certo?|Compare the version and amount on line 7 with the message you accepted earlier. Would reversing the arrival order give you any new evidence about which amount is right?',
     'O acordo da Farol conserva a primeira mudança válida e isola a divergência. Outra política poderia bloquear a chave inteira. Guarde as duas evidências e solicite uma versão superior ao responsável pela origem. A versão 3 leva o total a R$ 145.|Farol keeps the first valid change and quarantines the conflict. Another policy could block the key. Keep both records and request a higher version from the source owner. Version 3 brings the total to $145.',
     {panel:'queue',start:6,limit:8,correction:true,memo:'conflict'}),
    step('Replay|Replay','Repetir dá o mesmo resultado?|Does replay give the same result?',
     'Execute quatro cenários independentes. Em [5, 8, 8], o processo para depois da linha 5 e relê o arquivo inteiro duas vezes, preservando o estado. Compare os saldos e o número de rejeições únicas.|Run four independent scenarios. In [5, 8, 8], processing stops after line 5 and rereads the whole file twice while retaining state. Compare balances and unique quarantined lines.',
     'O resultado precisa ficar igual ao de [8]. O histórico de tentativas deve crescer.|The result must match [8]. The attempt log should grow.',
     'Idempotência significa que reaplicar a mesma entrada mantém o efeito de negócio. O histórico registra 21 tentativas de linha e a quarentena referencia uma única linha conflitante. Abra ingest.py para ver o código usado.|Idempotency means reapplying the input preserves the business effect. The log records 21 row attempts while quarantine points to a single conflicting line. Open ingest.py for the implementation.',
     python(replay,`assert result["balance"]==140 and len(result["history"])==21
assert len(result["quarantine"])==1
assert process(lines,[8])["state"]==result["state"]`))
   ],
   [
    step('Extensão|Extension','Uma coluna nova derruba o consumidor?|Will one extra field break the reader?',
     'O parceiro acrescentou a coluna source. Uma equipe exige a lista exata de campos e outra lê só os que usa. Compare o que acontece com a mesma entrega em cada caso. Se amanhã precisarem dessa coluna, o que poderão recuperar do arquivo original?|The partner added a source column. One team checks the exact field list and another reads only the fields it uses. Try the same delivery with each. If they need that column tomorrow, what can they recover from the original?',
     'Mantenha os campos extras no bruto, mesmo que a projeção ainda não os use.|Keep new fields in raw storage even when the projection ignores them.',
     'Uma extensão opcional pode ser compatível para um leitor e quebrar outro. Combine a mudança com os consumidores e mantenha testes para as duas versões.|An optional extension can be safe for one reader and break another. Coordinate changes with consumers and keep tests for both versions.',
     python(load+`
old = events[0]
new = dict(old, source="mobile")
strict = set(new) == set(old)
view = {k: new[k] for k in old}
print(strict, view == old, new["source"])`,'assert not strict and view==old and new["source"]=="mobile"')),
    step('Quebra|Breaking change','O valor virou um objeto|The amount became an object',
     'Um novo produtor passou a enviar valor e moeda juntos. Processe essa linha e examine o motivo da rejeição. Abra o registro bruto e confirme que o valor não virou zero.|A new producer sends value and currency together. Process the row and inspect its rejection. Open the raw record and make sure the amount did not become zero.',
     'Examine state e quarantine. Um estado vazio é diferente de um saldo aceito com valor zero.|Check state and quarantine. Empty state is different from an accepted zero balance.',
     'Uma quarentena útil preserva a referência ao original, a razão e a versão do leitor. Defina quem corrige o problema e até quando. O exemplo conserva a linha original e a decisão. Você vai registrar a versão da correção na próxima atividade.|Useful quarantine retains the source reference, reason and reader version. Assign an owner and a deadline. Here we preserve the raw row and decision. Record the adapter version in the next exercise.',
     python(repair.slice(0,repair.indexOf('fixed =')).replace(normalize,'')+'print(before["state"])\nprint(rejected)', 'assert not before["state"] and rejected["decision"]=="invalid_amount" and rejected["raw"]==raw')),
    step('Adaptação|Adapter','Como aceitar BRL sem converter USD por engano?|How do we accept USD without treating BRL as dollars?',
     'O adaptador recebe inteiros antigos e objetos novos. Corrija a validação para aceitar apenas inteiros em BRL, incluindo zero. Recuse booleanos, texto, moeda ausente e valores negativos. Anote qual versão da regra aprovaria.|The adapter receives old integers and new objects. Fix validation to accept only whole USD amounts including zero. Reject booleans, strings, missing currency and negatives. Record which rule version you would approve.',
     'Compare <code>isinstance(True, int)</code> com <code>type(True) is int</code>. Qual teste mantém o zero e recusa o booleano? Confira também a moeda do novo formato.|Compare <code>isinstance(True, int)</code> with <code>type(True) is int</code>. Which check keeps zero and rejects a Boolean? Remember to check the currency in the new format too.',
     'O contrato da loja usa reais inteiros. Um valor em dólares exige outra regra de negócio, com fonte e data de câmbio. Uma conversão silenciosa alteraria o significado do saldo.|The contract uses whole dollars. An amount in BRL needs a separate rule specifying the exchange rate source and date. A silent conversion would change the balance’s meaning.',
     python(normalize.replace(` and x.get("currency") == "${currency}"`,'').replace('type(x) is int','isinstance(x, int)')+samples,testAmount,{solution:normalize+samples,memo:'adapter'})),
    step('Reprocessar|Redrive','Como liberar apenas a linha corrigida?|How can we redrive just the repaired row?',
     'Reabra o original da quarentena, aplique o adaptador aprovado e reenvie a linha normalizada duas vezes. Observe o primeiro crédito e o segundo processamento. Confira o valor preservado na evidência.|Read the quarantined original, apply the approved adapter and send the normalized row twice. Inspect the first credit and the second attempt. Check the retained evidence.',
     'O exemplo isola E04 em um cenário separado de A e B.|This example isolates E04 in a separate scenario from A and B.',
     'A correção preserva a chave e a versão de origem. O adaptador tem versão própria. Registre a ligação entre a rejeição e o reprocessamento e só resolva o alerta quando o destino confirmar a escrita.|The repair preserves the source key and version. The adapter has its own version. Link the rejection to the redrive and resolve the alert only after the destination confirms the write.',
     python(repair,`assert after["balance"]==75
assert [x["decision"] for x in after["history"]]==["applied","retry"]
assert json.loads(rejected["raw"])["amount"]["value"]==75`))
   ],
   [
    step('Incidente|Incident','A carga caiu às 10h17. De onde você retoma?|The load crashed at 10:17. Where do you resume?',
     'O parceiro vai reenviar tudo porque perdeu a confirmação. Processe até o DELETE e simule a queda. Anote a posição, o saldo e a quarentena. Retome do começo e repita o lote completo. Ao comparar os resultados, que evidência você guardaria para mostrar se algum pagamento voltou a valer?|The partner lost the acknowledgment and plans to resend everything. Process through DELETE and simulate the crash. Note the position, balance and quarantined records. Restart from the beginning and replay the full batch. Keep evidence that would show whether a canceled payment came back.',
     'A interrupção acontece depois da gravação da linha 5. Preserve o estado ao retomar.|The interruption occurs after line 5 commits. Preserve state on recovery.',
     'Aqui o destino preserva as escritas confirmadas e o consumidor perde o cursor. Essa escolha é proposital. Em produção, teste também falhas na gravação do histórico e do próprio checkpoint.|Here the destination retains committed writes while the consumer loses its cursor. In production also test failures during audit logging and checkpoint persistence.',
     {panel:'incident'}),
    step('Código|Code','Conserte a regra que deixou o saldo em R$ 145|Fix the rule that left $145 in the account',
     'O código aceita qualquer atualização de versão igual. Corrija decide para distinguir reenvio de conflito. Execute os testes. O relatório só fica disponível para a próxima etapa quando os controles passam.|The code accepts any same-version update. Fix decide so it distinguishes a retry from a conflict. Run the tests. The report is passed to the next step only after validation.',
     'Use a comparação de versão menor para atraso e de igualdade para decidir entre retry e conflict. O restante de ingest.py já está preparado.|Handle older versions as stale and use equality to distinguish retry from conflict. The rest of ingest.py is ready.',
     'O script combina interrupção e replay na memória de uma execução. O teste cobre todos os pontos de interrupção da amostra. Persistência real exigiria guardar estado e histórico em armazenamento durável.|The script combines a crash and replay in memory in one run. Tests cover every interruption point in this sample. Production needs durable storage for state and history.',
     python(py.replace('if version == old["version"]:','if version < old["version"]:'),`assert report["balance"]==140, "balance"
assert len(report["history"])==21 and len(report["quarantine"])==1
assert report["quarantine"][0]["line_no"]==7
for n in range(9):
    r = process(lines, [n,8,8])
    assert r["balance"]==140 and len(r["quarantine"])==1
    assert sorted((x["id"],x["version"],x["op"],x["amount"]) for x in r["state"]) == [
        ("E01",2,"DELETE",None),("E02",2,"UPSERT",90),("E03",1,"UPSERT",50)]`,{solution:py,project:true})),
    step('Auditoria|Audit','O que o destino gravou de fato?|What actually reached the destination?',
     'Use SQL para auditar o relatório. Liste chave, versão, operação e valor por ID, em ordem. Inclua o marcador de exclusão. Depois confronte a linha em quarentena com o arquivo recebido.|Audit the report with SQL. Return ID, version, operation and amount in ID order. Include the deletion marker. Compare the quarantined line with the original file.',
     'A view positions contém o estado. decisions registra as tentativas. rejected guarda a linha em conflito.|positions holds state. decisions logs attempts. rejected retains the conflicting line.',
     'E01 v2 continua excluído. E02 v2 permanece em 90. E03 soma 50 mesmo tendo chegado tarde. O replay gera novas tentativas, sem criar uma nova chave ou liberar o valor 95.|E01 v2 stays deleted. E02 v2 remains at 90. E03 adds 50 despite its late arrival. Replays create more attempts without adding keys or releasing the 95 amount.',
     sql('SELECT * FROM decisions ORDER BY attempt, line_no;', [['E01',2,'DELETE',null],['E02',2,'UPSERT',90],['E03',1,'UPSERT',50]],Delivery.sqlSetup,{solution:answer,project:true,panel:'audit'})),
    step('Plantão|Handoff','Você libera o saldo para a equipe?|Would you release the balance?',
     'Registre o último ponto confirmado, o que pode ser publicado e como repetir a carga. Nomeie quem deve resolver a divergência de E02. Diga o que faria se chegasse uma versão superior. Reúna as evidências para quem assume o plantão.|Document the last confirmed point, what can be published and how to replay the load. Name the owner of the E02 dispute. Explain how to handle a higher version. Hand over the evidence to the next shift.',
     'Separe o saldo utilizável do valor contestado. Registre quando bloquearia a publicação.|Separate usable state from disputed data. State when you would block publication.',
     'O caso permite publicar R$ 140 com o conflito isolado. Outra organização pode exigir bloqueio por completo. Justifique a decisão com a política acordada e as evidências, além da soma final.|This policy allows publishing $140 with the conflict isolated. Another organization might block the whole release. Justify the decision using the agreed policy and evidence along with the total.',
     {panel:'handoff',memo:'handoff'})
   ]
  ]
 }
 return {make,topics}
})()
