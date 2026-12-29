const QualityLessons=(()=>{
 const topics=['contrato risco severidade quarentena contract severity owner','perfil nulos drift schema distribuição identity missing','reconciliação cobertura chave CSV reconciliation coverage duplicate','threshold igualdade fronteira limite denominador boundary','data quality tax custo falso positivo break even cost control','SLO SLI incidentes alerta error budget observabilidade freshness plantão 8h17 manifesto missing file coverage incident','P08 auditoria publicação incidente pagamentos release audit payments']
 const orders=`CREATE VIEW orders AS SELECT * FROM read_csv('orders.csv', types={'store_id':'VARCHAR'});`
 const payments=`CREATE VIEW bank AS SELECT * FROM read_csv('payments.csv');
CREATE VIEW candidate AS SELECT * FROM read_csv('candidate.csv');`
 const profile=`SELECT store_id, COUNT(*) AS orders,
       COUNT(*) FILTER (WHERE delivered_on IS NULL) AS missing
FROM orders GROUP BY store_id ORDER BY store_id;`
 const compare=`SELECT event_id, c.amount - b.amount AS delta
FROM bank b JOIN candidate c USING (event_id)
WHERE c.amount <> b.amount
ORDER BY event_id;`
 const coverage=`SELECT event_id,
       CASE WHEN b.event_id IS NULL THEN 'unexpected'
            ELSE 'missing' END AS issue
FROM bank b FULL OUTER JOIN changed c USING (event_id)
WHERE b.event_id IS NULL OR c.event_id IS NULL
ORDER BY event_id;`
 const rule=`def decision(bad, total, critical=False, confirmed=False):
    if critical:
        return "block"
    if total == 0:
        return "empty" if confirmed else "hold"
    if 100 * bad > 2 * total:
        return "block"
    return "isolate" if bad else "release"

for bad in [9, 10, 11]:
    print(bad, decision(bad, 500))`
 const cost=`def monthly(loss, alarms, review):
    a = 100 + 8 * loss
    b = 400 + 2 * loss + alarms * review
    return a, b

for n in [0, 10]:
    print(n, monthly(80, n, 20))`
 const service=`SELECT COUNT(*) AS expected,
       COUNT(*) FILTER (WHERE delay_min <= 0) AS on_time,
       ROUND(100.0 * COUNT(*) FILTER (WHERE delay_min <= 0)
             / COUNT(*), 2) AS sli
FROM windows;`
 const auditSetup=`CREATE VIEW bank AS SELECT * FROM read_csv('payments.csv');
CREATE VIEW copies AS SELECT * FROM read_csv('cases.csv');`
 const audit=`WITH ref AS (
  SELECT scenario, b.* FROM bank b
  CROSS JOIN (SELECT DISTINCT scenario FROM copies)
), counts AS (
  SELECT scenario, event_id, COUNT(*) AS n,
         MIN(order_id) AS order_id, MIN(posted_on) AS posted_on,
         MIN(amount) AS amount
  FROM copies GROUP BY scenario, event_id
), checks AS (
  SELECT scenario, event_id,
    CASE WHEN b.event_id IS NULL THEN 'unexpected'
         WHEN c.event_id IS NULL THEN 'missing'
         WHEN c.n > 1 THEN 'duplicate'
         WHEN b.order_id IS DISTINCT FROM c.order_id THEN 'order'
         WHEN b.posted_on IS DISTINCT FROM c.posted_on THEN 'date'
         WHEN b.amount IS DISTINCT FROM c.amount THEN 'amount'
    END AS issue
  FROM ref b FULL OUTER JOIN counts c USING (scenario, event_id)
)
SELECT * FROM checks WHERE issue IS NOT NULL
ORDER BY scenario, event_id;`
 const run=`from suite import exercise

reports = exercise()
for name, report in reports.items():
    print(name, report["action"], report["issues"], "late", report["late"])

assert reports["absent"]["action"] == "block"
assert reports["late"]["late"] is True
assert reports["revised"]["action"] == "release"`
 function make(lang){
  const L=x=>x.split('|')[lang]
  const step=(label,title,body,tip,why,extra)=>({label:L(label),title:L(title),body:L(body),tip:L(tip),why:L(why),...(typeof extra==='string'?{panel:extra}:extra)})
  const py=(code,checks,solution,x={})=>({kind:'py',code,checks,solution,...x})
  const sql=(code,solution,extra,expected,files,x={})=>({kind:'sql',code,solution,extra,expected,files,...x})
  return [
   [
    step('Fechamento|Closing','Os R$ 630 estão certos?|Is $630 correct?',
     'Faltam dez minutos para fechar o caixa da Farol. O banco enviou oito lançamentos. A cópia da loja também tem oito. Dois clientes contestaram os valores. Comece pelo total e depois abra cada pagamento.|Ten minutes before closing, the bank sent eight entries. The store’s copy also has eight. Two customers dispute the amounts. Compare totals first, then open individual payments.',
     'Para cada pagamento, subtraia o valor do banco do valor da cópia. O que acontece quando você soma uma diferença positiva e outra negativa de mesmo tamanho?|For each payment, subtract the bank amount from the amount in the copy. What happens when you add two differences of equal size and opposite sign?',
     'Se você conferir só os R$ 630, os dois erros se escondem. Um cliente ficou com R$ 10 a mais e outro com R$ 10 a menos. Por isso, antes do fechamento, a equipe confere cada pagamento com o lançamento correspondente no extrato.|A check against $630 misses both mistakes. One customer is $10 over and another is $10 under. That’s why the closing agreement calls for matching each payment to its statement entry.','balance'),
    step('Risco|Risk','Quem pode usar esta edição?|Who can use this edition?',
     'Uma analista quer investigar o problema. O financeiro quer receber o arquivo para fechar as contas. Escolha o que liberar para cada pessoa e veja o efeito.|An analyst wants to investigate. Finance wants the file for closing. Decide what each person can use and see the outcome.',
     'Separe acesso para investigação da autorização de usar uma edição como oficial.|Separate investigative access from authorization to use an official edition.',
     'Mantenha a edição anterior identificada com a data de corte. O financeiro precisa saber que a nova está bloqueada. A equipe autorizada pode examinar a cópia isolada.|Keep the previous edition labeled with its cutoff. Finance needs to know the new one is blocked. Authorized analysts may inspect an isolated copy.','risk'),
    step('Origens|Sources','E01 aparece em dois arquivos. É a mesma coisa?|Is E01 the same in both sources?',
     'O extrato de pagamentos e o fluxo de atualizações usam nomes parecidos. Selecione E01 e E02. Compare o histórico de cada fonte. Você usaria o DELETE de uma para apagar um pagamento da outra?|The payment statement and update stream use similar names. Select E01 and E02. Compare each source’s history. Would you use a DELETE in one to remove a payment from the other?',
     'O extrato pertence a P04. O fluxo de atualizações de P05 é uma simulação independente.|The statement belongs to P04. The P05 update stream is an independent simulation.',
     'Os IDs só identificam registros dentro da fonte que os definiu. O fechamento do extrato é R$ 630. O saldo ativo do fluxo é R$ 140. Esses números respondem a perguntas diferentes.|IDs identify records within the source that defined them. Statement cash is $630. The active stream balance is $140. They answer different questions.','source'),
    step('Contrato|Contract','Quem assume quando uma regra falha?|Who acts on a failed check?',
     'Defina a resposta para três problemas. Um pagamento mudou de valor, uma etiqueta opcional veio vazia ou o extrato ainda não chegou. Escolha a ação antes de consultar a orientação.|Set the response to three problems. An amount changed, an optional label is blank or a statement has not arrived. Choose an action before reading the guidance.',
     'Para a etiqueta, há uma única falha em 500 registros auxiliares. A equipe consegue recuperar esse campo em separado.|For labels, one of 500 auxiliary records failed. The team can recover it independently.',
     'Um contrato útil identifica quem decide, a evidência que precisa receber e o critério para liberar. Registre também quando uma exceção expira.|A useful contract names the decision maker, the evidence they need and the release condition. Record when exceptions expire too.','contract')
   ],
   [
    step('Perfil|Profile','Três datas vazias significam três erros?|Are three blank dates three errors?',
     'O arquivo contém oito pedidos de 30 de janeiro a 4 de fevereiro. Consulte a situação em 8 de fevereiro. Compare todos os pedidos com os que ainda contam para a entrega. Qual registro explica a diferença?|The file covers eight orders from January 30 to February 4. Check their status on February 8. Compare all orders with those eligible for delivery. Which record explains the difference?',
     'O pedido 1003 foi cancelado. A loja não espera uma data de entrega para ele.|Order 1003 was canceled. No delivery date is expected for it.',
     'Das oito linhas, três estão sem data. Quando você deixa o cancelamento de fora, sobram duas entre sete pedidos válidos. Os prazos de 1007 e 1008 já passaram. Vale pedir a confirmação à transportadora antes de dizer ao cliente que a encomenda se perdeu.|Three of eight rows have no date. Set the cancellation aside and you’re left with two out of seven valid orders. Orders 1007 and 1008 are overdue. Ask the carrier for confirmation before telling anyone their parcel is lost.','profile'),
    step('Lojas|Stores','Uma loja desapareceu sem perder uma linha|A store vanished without losing a row',
     'Alguém converteu store_id para número. Compare as frequências por loja antes e depois. Depois retire as duas últimas linhas. Qual sinal muda em cada caso?|Someone cast store_id to a number. Compare store frequencies before and after. Then drop the last two rows. Which signal changes in each case?',
     'Centro usa <code>007</code> e Praia usa <code>7</code>. Procure as duas lojas depois da conversão. A quantidade de linhas precisa diminuir para uma loja sumir do relatório?|Downtown uses <code>007</code> and Beach uses <code>7</code>. Find both stores after conversion. Can one disappear from the report even if the row count stays the same?',
     'Uma contagem estável pode esconder uma mudança de distribuição. Chamamos esse desvio em relação à referência de drift. Oito linhas ajudam a demonstrar o risco, mas não bastam para afirmar uma tendência.|A stable count can hide a distribution change. This shift from a baseline is called drift. Eight rows illustrate the risk but cannot establish a trend.','drift'),
    step('Schema|Schema','Uma coluna nova precisa parar a carga?|Should one new column stop the load?',
     'Acrescente channel, um campo opcional. O consumidor que lê colunas pelo nome aceita campos extras. Outro exige exatamente sete posições. Teste a mesma entrega com os dois contratos.|Add channel, an optional field. A consumer reading named columns accepts extras. Another expects exactly seven positions. Test the same input with both contracts.',
     'Compare a largura da linha com o que cada consumidor exige. Observe se os códigos das lojas foram preservados.|Compare the row width with each reader’s requirements. Check whether store codes survived.',
     'A compatibilidade depende do leitor. Negocie a mudança com quem usa posições fixas. A conversão de 007 em 7 destrói uma identidade que nenhum leitor recupera sem outra fonte.|Compatibility depends on the reader. Coordinate changes with fixed-position consumers. Casting 007 to 7 destroys an identity neither reader can restore without another source.','drift'),
    step('SQL|SQL','Como guardar uma referência por loja?|How do we record a store baseline?',
     'No arquivo original, devolva código da loja, quantidade de pedidos e número de datas de entrega ausentes. Inclua cancelamentos e ordene pelo código como texto.|Return the store code, order count and number of missing delivery dates in the original file. Include canceled orders and sort by the text code.',
     'COUNT(delivered_on) só conta datas preenchidas. Use FILTER com IS NULL ou subtraia do total.|COUNT(delivered_on) only counts known dates. Use FILTER with IS NULL or subtract from the total.',
     'Guarde o período e os filtros junto do perfil. Para avaliar uma mudança real, compare dias equivalentes e leve em conta o tamanho da amostra.|Save the period and filters alongside the profile. For real changes, compare equivalent days and account for sample size.',sql(profile.replace('COUNT(*) FILTER (WHERE delivered_on IS NULL)','COUNT(delivered_on)'),profile,orders,[['007',5,2],['7',3,1]],['orders.csv']))
   ],
   [
    step('Cobertura|Coverage','Qual teste encontra cada falha?|Which check catches each failure?',
     'Altere apenas a cópia. Troque E02 por E99 e observe o que acontece com o total. Depois use E01 duas vezes. Compare quantidade de linhas, soma, chaves únicas e diferenças por ID.|Change the copy only. Replace E02 with E99 and check the total. Then use E01 twice. Compare row count, sum, unique keys and differences by ID.',
     'Faça duas listas. Que IDs o banco enviou e a cópia perdeu? Que IDs só existem na cópia? Compare as listas mesmo quando o número de chaves distintas coincide.|Make two lists. Which IDs did the bank send that the copy lost? Which IDs appear only in the copy? Compare the lists even when the distinct counts match.',
     'Antes de comparar valores, tente formar pares. Se uma chave aparece só de um lado, faltou cobertura. Se a mesma chave aparece duas vezes onde você esperava uma, falhou a unicidade. Em qual desses casos daria para comparar o par sem investigar primeiro?|Try pairing the rows before comparing amounts. A key on just one side reveals a coverage gap. A key appearing twice where you expected it once fails the uniqueness check. In either case, which amount could you safely use for the comparison?','coverage'),
    step('Valores|Amounts','Quem recebeu a diferença de R$ 10?|Which payments shifted by $10?',
     'Use o extrato bank e a cópia candidate. Devolva apenas os IDs divergentes e a diferença entre cópia e banco, nessa ordem. Ordene por event_id.|Use bank and candidate. Return only mismatched IDs and the difference between copy and bank, in that order. Sort by event_id.',
     'O sinal importa. A primeira linha deve mostrar +10. Neste cenário todas as chaves existem uma vez em cada lado.|The sign matters. The first row should show +10. Here all keys occur once on both sides.',
     'A diferença líquida é zero. A soma das diferenças absolutas é R$ 20. Isso mede o valor total das divergências, sem estimar uma perda financeira.|Net difference is zero. Absolute differences sum to $20. This measures discrepancy size without estimating financial loss.',sql('SELECT SUM(amount) FROM candidate;',compare,payments,[['E01',10],['E02',-10]],['payments.csv','candidate.csv'])),
    step('Bancada|Workbench','Que erro você consegue esconder do total?|What can you hide from a sum?',
     'Edite a cópia, carregue um CSV sintético ou escolha uma falha pronta. Mantenha o cabeçalho e compare com payments.csv. Tente alterar só o pedido ou a data, conservando IDs e valores.|Edit the copy, load a synthetic CSV or choose a planted fault. Keep the header and compare against payments.csv. Try changing only the order or date while preserving IDs and amounts.',
     'No campo de valor, use ponto decimal e até duas casas. Os IDs de eventos começam com E e têm de dois a doze dígitos.|Use a decimal point and at most two decimal places. Event IDs start with E followed by two to twelve digits.',
     'A bancada executa a suíte Python no navegador. Primeiro corrige-se a estrutura e a unicidade. Depois vêm cobertura e comparação de campos. Um erro estrutural pode esconder diferenças que só surgirão na próxima rodada.|This workbench runs the Python suite in your browser. Resolve structure and uniqueness first, then compare coverage and fields. A structural error can conceal differences until the next run.','workbench'),
    step('Chaves|Keys','O que o INNER JOIN deixou de fora?|What did the inner join miss?',
     'Em changed, E99 substituiu E02. Execute a consulta. Recupere as duas diferenças com os rótulos missing e unexpected, em ordem de ID.|In changed, E99 replaced E02. Run the query. Return both differences labeled missing and unexpected in ID order.',
     'FULL OUTER JOIN preserva as chaves que só existem em um dos lados. Teste o ID qualificado de cada tabela.|FULL OUTER JOIN keeps keys present on only one side. Check the qualified ID of each table.',
     'A ausência de linhas no primeiro resultado engana. O INNER JOIN remove justamente os registros que explicam a falta de cobertura.|An empty first result is deceptive. The inner join removes exactly the rows needed to diagnose coverage.',sql(coverage.replace('FULL OUTER','INNER'),coverage,payments+`\nCREATE VIEW changed AS SELECT CASE WHEN event_id='E02' THEN 'E99' ELSE event_id END AS event_id FROM bank;`,[['E02','missing'],['E99','unexpected']],['payments.csv','candidate.csv']))
   ],
   [
    step('Fronteira|Boundary','Dez falhas em 500 já bloqueiam?|Do ten defects in 500 block release?',
     'A loja aceita isolar etiquetas inválidas até 2% do lote. Acima disso, interrompe a entrega. Teste 9, 10 e 11 etiquetas. Troque o operador de comparação e observe qual caso muda.|The store can isolate invalid labels up to 2% of a batch. Above that, hold the delivery. Test 9, 10 and 11 labels. Change the comparison operator. Which case changes?',
     'Dez etiquetas em 500 correspondem a 2%. Leia a regra em voz alta. “Acima de 2%” inclui o caso de exatamente 2%? E “a partir de 2%”?|Ten labels out of 500 is 2%. Read the rule aloud. Does “over 2%” include exactly 2%? What about “at least 2%”?',
     'Em 500 registros, 10 falhas dão exatamente 2%. Como a regra bloqueia só acima desse threshold, o primeiro bloqueio ocorre com 11. Se alguém mudar “acima de” para “a partir de”, os testes com 9 e 11 continuam passando. É o caso com 10 que denuncia a mudança.|Ten failures in 500 land exactly on the 2% threshold. The rule blocks only above it, so 11 is the first count that stops publication. Change “above” to “at least” and the tests for 9 and 11 still pass. The test at 10 catches the change.','boundary'),
    step('Base|Base','Por que a mesma falha mudou de gravidade?|Why did the same count change the decision?',
     'Mantenha dez linhas inválidas e mude o tamanho do lote. O contrato usa o total recebido antes da quarentena. Veja o que acontece se você dividir só pelas linhas boas.|Keep ten invalid rows and change batch size. The contract uses all received rows before quarantine. What if you divide by good rows alone?',
     'No lote de 500, o denominador errado seria 490.|In a batch of 500 the wrong denominator would be 490.',
     'Dez em 500 chegam ao limite. Dez em 490 passam dele. Para várias regras que falham na mesma linha, conte a linha uma vez se o indicador mede linhas afetadas.|Ten in 500 meets the cutoff. Ten in 490 exceeds it. If several rules fail on one row, count it once when measuring affected rows.','boundary'),
    step('Exceções|Exceptions','O arquivo vazio foi combinado?|Was an empty file expected?',
     'Compare ausência de confirmação, movimento zero confirmado pela origem e um único pagamento crítico divergente em 500 linhas. O que teria passado se você olhasse só para a taxa?|Compare unconfirmed emptiness, zero activity confirmed by the source and one critical payment discrepancy in 500 rows. What would a percentage alone let through?',
     'Sem linhas, a divisão não existe. Sem confirmação, o fechamento fica pendente.|With no rows, there is no rate to calculate. Without confirmation, closing stays on hold.',
     'O lote vazio confirmado recebe um registro próprio. A divergência financeira bloqueia a publicação mesmo com uma taxa pequena. O limite de 2% vale só para etiquetas não críticas.|Confirmed empty activity gets its own record. A financial discrepancy blocks release even at a low rate. The 2% rule covers noncritical labels only.','special'),
    step('Teste|Test','Uma alteração de um caractere|A one-character change',
     'A função Python está bloqueando dez falhas em 500. Corrija o operador. Os testes também cobrem zero linhas e uma falha crítica.|The Python function blocks ten failures in 500. Fix the operator. Checks also cover zero records and a critical issue.',
     'A comparação 100 × falhas > 2 × total evita arredondar o percentual antes de decidir.|Comparing 100 × defects > 2 × total avoids rounding the rate before deciding.',
     'O resultado isolate permite liberar a parte segura e exige acompanhar as linhas isoladas até a correção.|An isolate decision releases the safe portion and requires following the isolated rows through correction.',py(rule.replace('bad >','bad >='),`assert [decision(n,500) for n in [0,9,10,11]]==["release","isolate","isolate","block"]
assert decision(0,0)=="hold" and decision(0,0,confirmed=True)=="empty"
assert decision(0,500,critical=True)=="block"
assert decision(3,150)=="isolate"`,rule))
   ],
   [
    step('Escapes|Misses','O controle mais barato custa menos no fim do mês?|Is the cheapest check cheaper by month end?',
     'A custa R$ 100 por mês e deixa oito defeitos passarem. B custa R$ 400 e perde dois. Comece com R$ 80 de prejuízo por defeito. Varie essa perda e compare também com a opção sem controle.|A costs $100 a month and misses eight defects. B costs $400 and misses two. Start with $80 loss per miss. Change the loss and compare with the option of running no checks.',
     'Some o custo fixo à perda dos defeitos que passaram. Em A, são oito vezes R$ 80, mais R$ 100.|Add fixed cost to losses from missed defects. For A that is eight times $80 plus $100.',
     'Com as estimativas da loja, A custa R$ 100 mais oito perdas de R$ 80, ou R$ 740. B custa R$ 400 mais duas perdas de R$ 80, ou R$ 560. É esse conjunto de gastos com prevenção e erros que chamamos aqui de Data Quality Tax. Se cada erro custar menos, em que ponto deixa de compensar pagar mais por B?|At the store’s estimated $80 per missed defect, A costs $100 plus eight losses, or $740. B costs $400 plus two losses, or $560. We use Data Quality Tax here for the combined cost of checks and the errors they miss. How cheap would each miss have to be before B stopped paying for itself?','tax'),
    step('Alarmes|Alarms','Quanto custa parar para olhar?|What does it cost to stop and check?',
     'Cada alerta indevido de B toma R$ 20 de tempo da equipe. Acrescente dez falsos positivos. Quantos alertas bastam para consumir a vantagem inicial?|Each false B alert costs $20 of staff time. Add ten false positives. How many erase the initial savings?',
     'A política B começa com uma economia de R$ 180. Desconte R$ 20 por revisão desnecessária. Em qual revisão as duas políticas empatam? O que acontece na seguinte?|Policy B starts out $180 cheaper. Subtract $20 for each unnecessary review. At which review do the two policies break even? What happens on the next one?',
     'Com nove alertas os custos empatam. Com dez, B chega a R$ 760. Um alerta sem ação clara interrompe a equipe e pode tirar atenção do próximo incidente.|Nine alarms bring a tie. At ten, B reaches $760. An alert without a clear response interrupts work and can distract from the next incident.','tax'),
    step('Equilíbrio|Break-even','Quanto um defeito precisa custar para justificar B?|When is a missed defect expensive enough to justify B?',
     'B evita seis defeitos por mês. Varie o custo de revisão e os falsos positivos. Veja a perda por defeito em que os dois controles empatam. Registre a hipótese que mais afeta sua decisão.|B avoids six defects per month. Change review cost and false alarms. Find the loss per defect that makes both plans equal. Record the assumption that matters most.',
     'Divida o custo adicional de B pelo número de defeitos que ele evita.|Divide the additional cost of B by the number of defects prevented.',
     'O ponto de equilíbrio sobe de R$ 50 para cerca de R$ 83,33 com dez alarmes de R$ 20. Use a análise para controles ajustáveis. Uma exigência obrigatória de segurança continua valendo.|Break-even rises from $50 to about $83.33 with ten $20 alarms. This comparison applies to adjustable controls. Mandatory safety requirements still apply.',{panel:'tax',memo:'dq-cost-note'}),
    step('Cálculo|Calculation','A planilha esqueceu uma parcela|The estimate missed a cost',
     'O código soma o custo de uma única revisão, qualquer que seja a quantidade de alertas. Corrija o cálculo de B e confira os dois cenários.|The code charges for one review regardless of alarm count. Fix B and verify both scenarios.',
     'Multiplique alarms por review. Com zero alarmes a parcela é zero.|Multiply alarms by review. With zero alarms this term is zero.',
     'Reavalie a decisão com dados observados. Meça falsos positivos, tempo gasto e impacto dos defeitos que chegaram ao consumidor.|Revisit the choice with observed data. Measure false alarms, staff time and the impact of defects that reached users.',py(cost.replace('alarms * review','review'),`for loss,alarms,review in [(80,0,20),(80,10,20),(50,0,5),(40,4,7)]:
    assert monthly(loss,alarms,review)==(100+8*loss,400+2*loss+alarms*review)`,cost))
   ],
   [
    step('Prazo|Deadline','Quantos atrasos cabem na promessa?|How many delays fit the promise?',
     'A equipe prometeu entregar no horário em pelo menos 99% das 200 janelas previstas. Simule atrasos e descubra quando a equipe deixa de cumprir a meta. Depois teste outras metas.|The team promised on-time delivery for at least 99% of 200 scheduled windows. Simulate late releases and find when the target is missed. Then test other targets.',
     'O indicador observado é o SLI. A meta combinada é o SLO. O orçamento de falhas é a quantidade de atrasos tolerados no período.|The measured indicator is the SLI. The agreed target is the SLO. The error budget is the number of delays allowed in this period.',
     'A meta de 99% permite dois atrasos em 200 entregas. Com o terceiro, só 197 chegam a tempo e a taxa cai para 98,5%. Se uma entrega nem chegou até o prazo, mantenha essa janela na conta das falhas.|At 99%, two of 200 deliveries can be late. A third leaves 197 on time, or 98.5%. Keep a missed delivery in the failure count even if nothing arrived by the deadline.','slo'),
    step('Recuperação|Recovery','O arquivo chegou. O atraso desapareceu?|The file arrived. Is the delay gone?',
     'Três janelas perderam o prazo. A última segue pendente. Registre a chegada e depois a validação. Diferencie a situação de agora do compromisso assumido no período.|Three windows missed the deadline. The latest is pending. Record arrival and validation. Separate current status from the period commitment.',
     'Uma janela que acabou de passar na validação ainda está pendente? E se o prazo dela venceu ontem, em qual contagem ela continua aparecendo?|Is a window still pending once it passes validation? If its deadline was yesterday, which count still includes it?',
     'Depois da validação, a entrega pode voltar a ser usada. O descumprimento permanece no histórico. Apagar os atrasos esconderia o risco de recorrência.|After validation the release can be used again. The breach remains in history. Removing delays would hide the risk of recurrence.','recovery'),
    step('Alerta|Alert','Que informação falta para o plantão agir?|What does on-call need to act?',
     'O extrato das 7h não apareceu. Escolha o aviso que permite ao próximo turno saber o que está bloqueado, quem investiga e quando haverá uma atualização. Escreva a sua versão.|The 7 am statement is missing. Pick the alert explaining what is blocked, who is investigating and when to expect an update. Write your own version.',
     'Inclua impacto, última edição íntegra, responsável, próximo horário e condição para encerrar.|Include impact, last safe release, owner, next update and closure condition.',
     'O alerta chama alguém para agir. Um registro de histórico pode ser útil mesmo quando não há ação imediata. Separe os dois canais.|An alert calls someone to act. History remains useful even without immediate action. Keep the channels separate.',{panel:'alert',memo:'dq-alert'}),
    step('SQL|SQL','Por que o indicador parece melhor do que está?|Why does the metric look too good?',
     'A tabela windows tem 200 janelas. Duas atrasaram e uma ainda está sem entrega depois do prazo. Devolva total previsto, pontuais e percentual com duas casas. Retire o filtro que esconde a falha.|The windows table has 200 windows. Two were late and one remains missing past its deadline. Return scheduled, on-time and percentage rounded to two decimals. Remove the filter hiding the miss.',
     'COUNT(*) inclui a janela com delay_min nulo. Ela precisa entrar no denominador.|COUNT(*) includes the null delay_min window. It belongs in the denominator.',
     'A agenda fornece o denominador. Olhar só para arquivos presentes apaga entregas ausentes da medição.|The schedule supplies the denominator. Counting only present files makes missing releases disappear.',sql(service.replace('FROM windows;', 'FROM windows WHERE delay_min IS NOT NULL;'),service,'CREATE VIEW windows AS SELECT i, CASE WHEN i=200 THEN NULL WHEN i IN (47,128) THEN 12 ELSE 0 END AS delay_min FROM range(1,201) t(i);',[[200,197,98.5]],[]))
   ],
   [
    step('Auditoria|Audit','De onde vieram as contestações?|What triggered the disputes?',
     'Seis cópias do extrato estão em cases.csv. Confronte cada uma com o banco. A consulta inicial confere só os totais. Complete a auditoria para devolver cenário, ID e motivo em ordem de cenário e ID. Abra a pista para consultar os rótulos.|Six statement copies are in cases.csv. Compare each against the bank. The starter checks totals only. Return scenario, ID and issue ordered by scenario and ID. Open the hint for the labels.',
     'Use missing, unexpected, duplicate, order, date e amount. Conte por cenário e ID antes do FULL OUTER JOIN. Para uma chave duplicada, reporte apenas duplicate.|Use missing, unexpected, duplicate, order, date and amount. Count by scenario and ID before the full outer join. For duplicates return duplicate only.',
     'As duas cópias têm oito linhas e somam o mesmo valor. Mesmo assim, o SQL aponta oito ocorrências para investigar. E se um arquivo inteiro não chegasse? Ele não deixaria linhas em copies. Para descobrir a falta, compare os arquivos recebidos com a lista de entregas previstas.|Both copies have eight rows and the same total, yet SQL flags eight cases for review. What if an entire file never arrived? It would leave no rows in copies. Check received files against an expected delivery list as well.',sql('SELECT scenario, COUNT(*), SUM(amount) FROM copies GROUP BY scenario ORDER BY scenario;',audit,auditSetup,Quality.cases.slice().sort().flatMap(k=>Quality.issues(k).map(([id,reason])=>[k,id,reason])),['payments.csv','cases.csv'],{panel:'qaSQL'})),
    step('Suíte|Suite','O que acontece se o arquivo nem chegar?|What if no file arrives?',
     'Execute as dez situações em Python. Veja a diferença entre absent, empty e late. O último representa uma entrega íntegra que já chegou fora do prazo. Consulte suite.py para ver como cada cópia é produzida.|Run ten cases in Python. Compare absent, empty and late. Late is an intact file that arrived after the deadline. Open suite.py to see how each copy is built.',
     'Escolha um relatório e siga uma volta do <code>for</code>. Leia cada <code>assert</code> como uma previsão. Que resultado faria o teste parar nessa linha?|Pick one report and trace one pass through the <code>for</code> loop. Read each <code>assert</code> as a prediction. What result would make the test stop on that line?',
     'O código compara valores em centavos e nunca altera a referência. Em um arquivo com chave repetida, a suíte para na unicidade antes de comparar valores. O SQL também lista a chave ausente.|The code compares integer cents and leaves the reference untouched. The suite stops at uniqueness before comparing values. SQL also lists the missing key.',py(run,`from suite import exercise
assert reports == exercise() and len(reports)==10
assert [k for k,r in reports.items() if r["action"]=="release"]==["clean","late","revised"]
assert reports["offset"]["issues"]==[["E01","amount"],["E02","amount"]]
assert reports["swap"]["issues"]==[["E02","missing"],["E99","unexpected"]]
assert reports["late"]["late"] and reports["empty"]["issues"]==[["-","empty"]]`,null,{files:['suite.py','payments.csv'],panel:'qaPy'})),
    step('Decisões|Decisions','Qual edição você libera?|What would you release?',
     'Decida o que fazer em oito testes independentes. Para etiquetas auxiliares, isole os registros ruins se a taxa não ultrapassar 2%. Um atraso fica registrado mesmo quando o arquivo já pode ser usado. Ao final, publique a correção de E01 e E02.|Make a decision on eight independent tests. For auxiliary labels, isolate bad rows up to 2%. A late release stays in history even when it is usable. Finally publish the E01 and E02 correction.',
     'Para publicar a edição revisada, confira o SQL e a suíte nas partes anteriores. A edição v1 permanece ativa enquanto você investiga.|Verify SQL and the suite in the earlier steps to release the revised edition. v1 stays active during the investigation.',
     'Os testes são independentes da troca de versão. A edição revisada deve apontar para a correção verificada. Preserve o histórico do incidente e avise quem recebeu uma cópia incorreta.|Test cases are separate from the live switch. Point the new edition to the verified correction. Preserve incident history and notify anyone who received a bad copy.','triage'),
    step('Comunicado|Notice','O que dizer ao financeiro antes das 7h?|What should Finance know before 7 am?',
     'Escreva o aviso com os dois IDs, impacto, edição segura, responsável, próximo horário e condição de encerramento. Na estimativa de custo, justifique A ou B. O registro inclui os valores escolhidos e as decisões.|Write a notice with both IDs, impact, safe edition, owner, next update and closure criteria. Justify A or B in the cost estimate. The record includes your assumptions and decisions.',
     'Explique como o total pôde bater. Separe o custo mensal dos controles do valor das duas divergências.|Explain how the total could match. Keep monthly control cost separate from the two payment discrepancies.',
     'Baixe os arquivos na mesma pasta. Rode python3 suite.py para repetir os testes. Abra audit.sql em DuckDB na pasta dos CSVs. Peça a um colega para revisar o comunicado.|Download the files into one folder. Run python3 suite.py to repeat the tests. Open audit.sql in DuckDB from the CSV directory. Ask a peer to review the notice.',{panel:'qaReport',memo:'dq-notice'})
   ]
  ]
 }
 return {make,topics,auditSetup}
})()
