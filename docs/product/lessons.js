const ProductLessons=(()=>{
 const topics=['descoberta entrevista requisitos escopo MVP stakeholders discovery requirements','critérios de aceite teste fronteira contrato approval acceptance tests','vendas caixa estorno publicação versão replay idempotência release reconciliation','runbook reprodução revisão independente rollback procedimentos handover clean room','incidente aviso comunicação erros compensados relatório incident communication postmortem','defesa prazo pico custo passagem plantão operação demo handoff','produto final rede farol rubrica portfólio portfolio entrega capstone Giro bicicletas rides dbt DuckDB Spark Python SQLite Giro Dagster cluster reconciliation reconciliação Giro Porto Kafka KRaft Airflow Spark Kubernetes K3s S3 SeaweedFS Parquet worker ETag If-Match 412 concorrência concurrent writers']
 const setup=`CREATE VIEW orders AS SELECT * FROM read_csv('orders.csv', types={'store_id':'VARCHAR'});
CREATE VIEW items AS SELECT * FROM read_csv('items.csv');
CREATE VIEW bank AS SELECT * FROM read_csv('payments.csv');
CREATE VIEW candidate AS SELECT * FROM read_csv('offset.csv');`
 const metrics=`SELECT COUNT(*) AS valid_orders,
       COUNT(*) FILTER (WHERE canceled = 0) AS sold,
       SUM(amount) FILTER (WHERE canceled = 0) AS sales,
       (SELECT SUM(amount) FROM bank) AS net_cash
FROM orders;`
 const compare=`SELECT COALESCE(b.event_id, c.event_id) AS event_id,
       b.amount AS expected, c.amount AS received,
       c.amount - b.amount AS delta
FROM bank b FULL OUTER JOIN candidate c USING (event_id)
WHERE b.amount IS DISTINCT FROM c.amount
   OR b.order_id IS DISTINCT FROM c.order_id
   OR b.posted_on IS DISTINCT FROM c.posted_on
ORDER BY event_id;`
 const acceptance=`def decide(age, statement, matched):
    board = "current" if age <= 15 else "stale"
    close = "submit" if statement and matched else "hold"
    return board, close

print(decide(15, False, True))
print(decide(16, True, True))`
 const run=`from release import exercise
import json
print(json.dumps(exercise()))`
 const plan=`def bound(rate, capacity, interval):
    queue = max(0, rate - capacity) * 600
    return queue / capacity + interval + 240 + 180

for rate in [300, 450, 600]:
    print(rate, bound(rate, 300, 60))`
 function make(lang){
  const L=x=>x.split('|')[lang]
  const step=(label,title,body,tip,why,extra)=>({label:L(label),title:L(title),body:L(body),tip:L(tip),why:L(why),...(typeof extra==='string'?{panel:extra}:extra)})
  const py=(code,checks,solution,files=[])=>({kind:'py',code,checks,solution,files})
  const sql=(code,solution,expected,files)=>({kind:'sql',code,solution,extra:setup,expected,files})
  return [[
   step('Conversa|Interview','“Dá para colocar tudo no mesmo painel?”|“Can we put everything on one dashboard?”',
    'Na reunião da Farol, as duas equipes pediram o mesmo painel. Converse com cada uma. Pergunte qual decisão está em jogo, até quando podem esperar e o que fazem quando falta informação.|Both teams asked for the same dashboard. Interview each one. Ask what decision they face, how long they can wait and what happens when information is missing.',
    'Compare as respostas sobre atraso. Qual equipe ainda pode trabalhar com a última atualização identificada?|Compare their answers about delays. Which team can still use a clearly labeled previous update?',
    'Operações quer decidir se precisa deslocar pessoas para a doca. O Financeiro vai ter de justificar cada recebimento. Se os dois olharem para a mesma tela durante um atraso, qual informação ainda serve para cada decisão? Defina a regra de publicação de cada equipe a partir dessas respostas.|Operations has to decide whether to send people to the dock. Finance has to account for each receipt. During a delay, which parts of a shared screen could each team still use? Their answers help you set a release rule for each decision.','interview'),
   step('Acordos|Agreements','Quem pode dizer que a entrega está pronta?|Who can accept this release?',
    'Monte um acordo para cada equipe. Escolha a evidência de que o produto atende ao pedido e indique quem aceita o resultado. Veja a consequência de trocar os papéis.|Build an agreement for each team. Choose the evidence that meets its needs and name the person who accepts it. See what happens if you swap their roles.',
    'O pipeline terminou sem erro. Quem pode confirmar isso? Agora imagine que falta um pagamento no relatório. Quem tem autoridade para decidir se o caixa pode fechar?|The pipeline finished without an error. Who can verify that? Now imagine a payment is missing from the report. Who can decide whether to close the books?',
    'Um acordo útil identifica o usuário, a decisão, o limite, a consequência e quem responde por ela. Se ainda falta uma resposta, escreva a pergunta em vez de inventar uma regra.|A useful agreement names the user, decision, limit, consequence and owner. If an answer is missing, record the question instead of inventing a rule.','agreements'),
   step('Escopo|Scope','O que entra na primeira sexta-feira?|What ships this Friday?',
    'Há cinco dias de trabalho disponíveis para uma pessoa. Escolha o que precisa estar pronto para a primeira entrega. As durações são estimativas do exercício. O painel e o caixa precisam funcionar mesmo quando uma origem atrasa.|One person has five workdays available. Choose what must ship first. Durations are exercise estimates. Both the dashboard and cash workflow need a response to a late source.',
    'Reserve espaço para conferir cada movimento e preservar a edição anterior. Um gráfico novo não resolve uma cobrança contestada.|Allow time to check each movement and retain the prior release. An extra chart cannot resolve a disputed charge.',
    'Deixar uma função de fora é uma decisão de produto. Registre quem vai sentir falta dela e quando a equipe voltará a discutir a prioridade.|Deferring a feature is a product decision. Record who will miss it and when the team will revisit the priority.','scope'),
   step('Proposta|Brief','O que você devolveria à gerente?|What would you tell the manager?',
    'Escreva um acordo curto com as duas entregas, os responsáveis e uma exclusão. Inclua uma pergunta que ainda dependa do fornecedor. Salve a proposta para a revisão final.|Write a short agreement covering both deliveries, owners and one exclusion. Include one open question for the supplier. Save the brief for your final review.',
    'Comece com a ação da gerente. Termine com o que o financeiro precisa receber antes de fechar o caixa.|Start with the manager’s action. End with the evidence Finance needs before closing.',
    'A primeira versão cobre o acompanhamento dos pedidos e o fechamento assistido. Qualquer débito, estorno ou transferência real está fora deste exercício.|This first version covers order tracking and assisted closing. The exercise performs no real charge, refund or transfer.',{panel:'brief',memo:'p12-brief'})
  ],[
   step('Painel|Dashboard','Uma atualização de 15 minutos ainda serve?|Is a 15-minute update still current?',
    'A regra aceita dados com até 15 minutos de atraso, inclusive. Antes de revelar a resposta, diga como o painel deve aparecer em cada caso. Teste os três horários.|Data up to and including 15 minutes old counts as current. Predict how each dashboard should look before revealing the result. Test all three times.',
    'Compare a hora da consulta com a do último corte confirmado. Um painel antigo pode continuar disponível se estiver identificado como histórico.|Compare the query time with the last verified cutoff. Older data can remain visible when clearly labeled historical.',
    'Uma entrega que levou exatamente 15 minutos cumpriu o acordo. Se a regra aceitar apenas tempos menores que 15, esse é o primeiro caso em que vai recusar uma entrega válida. Por isso vale testar o limite exato.|A delivery that takes exactly 15 minutes meets the agreement. A strict less-than check would reject it. Testing right at the boundary exposes that mistake.','boardTests'),
   step('Caixa|Cash','Quando o valor confere e o fechamento para?|When does a matching balance still require a hold?',
    'Preveja se o financeiro pode receber a edição para aprovação. Verifique uma conciliação completa, a ausência do extrato e duas diferenças que se anulam. Registre uma decisão por situação.|Predict whether Finance can review the edition for approval. Test a complete match, a missing statement and two offsetting errors. Record a decision for each.',
    'Duas diferenças podem se anular no total. Qual comparação revelaria as duas? Se o extrato ainda não chegou, você tem evidência suficiente para fazer essa comparação?|Two errors can cancel out in the total. Which comparison would expose both? If the bank statement has yet to arrive, do you have enough evidence to make that comparison?',
    'Encaminhar para aprovação não fecha o caixa. A publicação técnica fornece evidências. O aceite financeiro continua com uma pessoa autorizada.|Submitting for approval does not close the books. Technical publication supplies evidence. An authorized person still owns financial sign-off.','cashTests'),
   step('Python|Python','As duas entregas podem seguir caminhos diferentes?|Can the two releases diverge?',
    'A função usa a idade do painel para tomar a primeira decisão. Na segunda, ela esquece de exigir o extrato. Corrija o teste e confira o que acontece exatamente aos 15 minutos.|The first decision uses dashboard age. The second forgets to require a statement. Fix the rule and check the exact 15-minute boundary.',
    'A segunda condição precisa de duas evidências simultâneas. Use and entre statement e matched.|The second condition needs two simultaneous pieces of evidence. Use and between statement and matched.',
    'Um painel dentro do prazo pode continuar visível enquanto o fechamento aguarda o extrato. A decisão inversa também é possível se o caixa tiver evidência própria.|A current dashboard can stay visible while closing waits for the statement. The opposite is possible if Finance has independent evidence.',py(acceptance.replace('statement and matched','matched'),`for age in (8,15,16):
    for bank in (False,True):
        for same in (False,True):
            assert decide(age,bank,same)==("current" if age<=15 else "stale","submit" if bank and same else "hold")`,acceptance)),
   step('Aceite|Sign-off','O painel está em dia. O extrato não veio.|The dashboard is fresh. The statement is missing.',
    'O painel mostra pedidos de oito minutos atrás. O banco ainda não enviou o extrato. Decida o que pode seguir e indique quem precisa receber o alerta. Compare sua escolha com os seis casos de teste.|The dashboard shows orders from eight minutes ago. The bank statement has not arrived. Decide what can proceed and who needs an alert. Compare with the six test cases.',
    'Uma origem atrasada afeta apenas as decisões que dependem dela. Mantenha o horário de cada corte visível.|A late source affects the decisions that depend on it. Keep both cutoffs visible.',
    'Registre a entrada, a condição esperada e a evidência. No plantão, a pessoa que chega precisa conseguir repetir o teste sem perguntar qual era a intenção.|Record inputs, expected behavior and evidence. The next operator should be able to repeat the test without asking what you meant.','matrix')
  ],[
   step('Entrada|Intake','Oito pedidos e nove itens. Há uma duplicata?|Eight orders and nine items. Is one duplicated?',
    'Veja os itens do pedido 1001 e some os valores. Depois injete uma chave repetida e uma diferença de valor em cópias separadas. Veja por que conferir apenas o número de linhas não basta.|Inspect order 1001 and add its items. Inject a duplicate key and a value mismatch in separate copies. See why counting rows is insufficient.',
    'O item 1 pode aparecer em vários pedidos. Use <code>order_id</code> e <code>line_id</code> para localizar cada item. Para conferir o total do pedido, quais linhas você precisa somar juntas?|Several orders can have a line 1. Use <code>order_id</code> and <code>line_id</code> to identify each item. Which rows belong together when you check the order total?',
    'O pedido 1003 foi cancelado. A equipe ainda precisa validar o registro para saber por que ficou de fora das vendas. Se você apagar a linha logo na chegada, como explicará a ausência desse pedido no relatório?|Order 1003 was canceled. Validate its record so you can account for its exclusion from sales. If you drop it as soon as it arrives, how will you explain the gap in the report?','intake'),
   step('SQL|SQL','Por que vendas e caixa diferem em R$ 20?|Why do sales and cash differ by $20?',
    'Use o corte de 8 de fevereiro de 2026. A consulta conta corretamente os pedidos, mas inclui o cancelado na soma. Corrija a receita sem excluir o registro da contagem de entrada.|Use the February 8, 2026 cutoff. The query counts orders correctly but includes a cancellation in sales. Correct revenue while retaining all input records in the count.',
    'Use FILTER na soma da venda. Os movimentos do extrato já têm sinal e usam a data de lançamento.|Apply FILTER to the sales sum. Statement entries are signed and use posting date.',
    'Oito registros válidos representam sete vendas que somam R$ 650. A devolução de R$ 20 em E09 reduz o caixa para R$ 630. Os eventos de P05 pertencem a outro teste.|Eight valid records yield seven sales totaling $650. A $20 refund in E09 reduces cash to $630. P05 events belong to a separate test.',sql(metrics.replace('SUM(amount) FILTER (WHERE canceled = 0)','SUM(amount)'),metrics,[[8,7,650,630]],['orders.csv','payments.csv'])),
   step('Edição|Edition','Se eu rodar de novo, o caixa dobra?|Will a rerun double the balance?',
    'Publique v1 e repita o envio. Agora tente reutilizar o ID com duas linhas alteradas. Compare a edição disponível antes e depois de cada tentativa.|Publish v1 and repeat it. Now try reusing its ID with two changed rows. Compare the visible edition before and after each attempt.',
    'A identidade da entrega e o conteúdo devem ser verificados juntos. Uma repetição idêntica pode devolver a mesma referência.|Check identity and content together. An identical repeat can return the same reference.',
    'A edição publicada permanece disponível enquanto a candidata passa pelos controles. Um reenvio divergente não pode sobrescrever o histórico.|The published edition remains available while the candidate is checked. A conflicting resend must not overwrite history.','edition'),
   step('Execução|Run','Reproduza a entrega no navegador|Reproduce the release in your browser',
    'Execute o programa com os arquivos da Farol. O reenvio vem em outra ordem. Veja os indicadores e o histórico das tentativas. Encontre o momento em que a gravação terminou, mas a confirmação se perdeu.|Run the program with Farol files. The resend arrives in a different order. Inspect the metrics and attempt history. Find the point where writing finished but the response was lost.',
    'Cada linha de history tem edição solicitada, resultado da tentativa e edição visível. Procure ack_lost e veja a coluna final.|Each history row contains requested edition, attempt outcome and visible edition. Find ack_lost and inspect the last column.',
    'Depois de ack_lost, v3 já está visível. Consultar o registro antes de repetir evita criar outra edição. A aprovação final é uma etapa separada.|After ack_lost, v3 is already visible. Check the record before retrying to avoid another edition. Final approval is separate.',py(run,`result=exercise()
assert result["metrics"]=={"valid":8,"sold":7,"sales_cents":65000,"cash_cents":63000}
assert result["history"][-2:]==[["v3","ack_lost","v3"],["v3","replay","v3"]]
assert result["offset"]==["E01","E02"]`,null,['release.py','orders.csv','items.csv','payments.csv','delivery.csv','offset.csv','resend.csv']))
  ],[
   step('Plantão|Handoff','Você acabou de assumir o turno|You just took over the shift',
    'A instrução recebida foi “rode o script e confira se deu certo”. Monte um roteiro que funcione em uma pasta limpa. Escolha o que precisa acompanhar o código.|The handoff says “run the script and see if it works.” Build a runbook for a clean folder. Choose what must accompany the code.',
    'Imagine que você abriu o roteiro em uma pasta vazia. De quais arquivos e programas precisa? Que resultado indica que pode continuar? Em que situação deve parar?|Imagine opening the instructions in an empty folder. Which files and tools do you need? What result tells you to continue? When should you stop?',
    'Quem assume o turno recebe os dados fictícios, as instruções e os testes no kit. Imagine que essa pessoa extraiu tudo em outra pasta. Se algum comando depender do endereço completo de um arquivo no computador do autor, em qual passo ela vai parar?|The next operator has synthetic data, instructions and tests in the kit. Imagine they unpacked it in a different folder. Where would they get stuck if a command relied on the full path to a file on the author’s computer?','runbook'),
   step('Reprodução|Reproduction','Funcionaria em uma pasta nova?|Would it work in a new folder?',
    'Na primeira tentativa falta um arquivo. Leia o erro e identifique a dependência. Depois execute com o conjunto completo. O navegador cria um ambiente Python separado para cada tentativa.|The first run lacks a file. Read the error and identify the dependency. Then run with the full set. The browser creates a separate Python environment for each attempt.',
    'O arquivo de itens permite validar a soma por pedido. Pular a verificação mudaria o que você está tentando reproduzir.|The items file verifies each order total. Skipping that check would change the exercise.',
    'Para testar também no computador, extraia o kit em outra pasta e rode python3 verify.py. Uma reprodução feita por você é uma autoavaliação, mesmo em um ambiente limpo.|For a local test, unzip the kit into a fresh folder and run python3 verify.py. Testing it yourself in a clean environment is still a self-assessment.','reproduce'),
   step('Retorno|Rollback','E se a edição atual precisar sair do ar?|What if the current edition must be withdrawn?',
    'A versão v3 está publicada. Um alerta aponta risco em sua origem. Mantenha a evidência do caso, volte à última edição verificada e confira o que cada equipe verá.|Version v3 is live. An alert flags a risk in its source. Preserve evidence, revert to the last verified edition and inspect what each team sees.',
    'Retirar a edição da consulta não exige apagar os dados da investigação. Mostre o horário do corte anterior.|Removing an edition from view need not erase investigation evidence. Show the prior cutoff.',
    'Aqui o rollback troca a referência de leitura. Uma transferência financeira já executada exigiria tratamento próprio. Este laboratório não movimenta dinheiro.|Rollback switches a read pointer here. A real money transfer would require separate handling. This lab moves no money.','rollback'),
   step('Registro|Record','Qual lacuna você corrigiu no roteiro?|What gap did you fix in the runbook?',
    'Registre a modalidade de revisão, o comando testado, o erro encontrado e a instrução que faltava. Compare o que escreveu com a execução na pasta nova.|Record the review method, command, error and missing instruction. Compare your note with the clean run.',
    'Uma instrução verificável pode incluir o arquivo que faltava, onde obtê-lo e qual resultado deve aparecer depois da correção.|A reproducible instruction can name the missing file, where to get it and what should happen after the fix.',
    'Guarde o roteiro junto da versão que ele descreve. Uma revisão por outra pessoa precisa de evidência dessa participação.|Keep the runbook with the version it describes. A peer review requires evidence of another person’s involvement.',{panel:'record',memo:'p12-review'})
  ],[
   step('Alerta|Alert','O total bateu. Por que duas pessoas reclamaram?|The total matches. Why did two people complain?',
    'O arquivo da edição v2 foi recebido às 17h40. Compare a referência do banco com a cópia do fornecedor. Alterne entre total e movimentos. Escolha a ação enquanto a equipe investiga.|The v2 file arrived at 17:40. Compare the bank reference with the supplier copy. Switch between totals and movements. Choose an action while the team investigates.',
    'Calcule a diferença de cada lançamento e conserve o sinal. Se um deles estiver R$ 10 acima e outro R$ 10 abaixo, o que a pessoa que viu apenas o total deixou de perceber?|Calculate the difference for each entry and keep its sign. If one is $10 over and another is $10 under, what did someone who checked only the total miss?',
    'Os R$ 10 a mais em um lançamento compensam os R$ 10 a menos no outro. Por isso o total passou na conferência e os clientes ainda têm motivo para reclamar. Use a edição anterior como referência histórica enquanto investiga os dois movimentos.|A $10 increase in one entry cancels out a $10 decrease in the other. The total passes even though both customers have a reason to complain. Keep the prior edition available as a historical reference while you investigate.','alert'),
   step('Investigação|Investigation','Mostre o desvio sem esconder uma das pontas|Show both sides of the discrepancy',
    'As chaves desta amostra já foram verificadas como únicas. O SQL compara data e pedido. Acrescente o teste do valor e devolva as diferenças em ordem de evento.|Keys in this fixture are already unique. The query compares date and order. Add an amount check and return differences in event order.',
    'Use uma condição adicional com OR e IS DISTINCT FROM. O FULL OUTER JOIN também preserva chaves que só aparecem em um dos lados.|Add an OR condition with IS DISTINCT FROM. FULL OUTER JOIN also preserves keys present on just one side.',
    'E01 recebeu R$ 10 a mais e E02, R$ 10 a menos. Isso demonstra o efeito. A causa ainda precisa ser investigada com o produtor.|E01 is $10 high and E02 $10 low. That establishes impact. Investigate the cause with the producer.',sql(compare.replace('b.amount IS DISTINCT FROM c.amount\n   OR ',''),compare,[['E01',120,130,10],['E02',80,70,-10]],['payments.csv','offset.csv'])),
   step('Aviso|Notice','O que a gerente precisa saber agora?|What does the manager need to know now?',
    'Escreva um aviso curto para as equipes. Diga o que foi suspenso, se o painel de pedidos continua utilizável, qual edição do caixa é segura e quando você voltará com notícias.|Write a short team update. Say what is on hold, whether the order dashboard remains usable, which cash edition is safe and when you will follow up.',
    'Evite nomes, números de pedido e explicações de causa ainda não confirmadas. O leitor precisa saber qual decisão pode tomar.|Exclude names, order numbers and unverified explanations. Readers need to know what they can decide.',
    'O texto é um rascunho local. Nenhuma mensagem é enviada. O exemplo serve de comparação e não substitui sua decisão.|This is a local draft. Nothing is sent. The example helps you compare your own decision.',{panel:'notice',memo:'p12-alert'}),
   step('Nota técnica|Technical note','O que a próxima pessoa precisa reproduzir?|What must the next operator reproduce?',
    'Separe fato e hipótese. Registre a sequência do incidente, o teste que mostra a falha, a medida de contenção e como evitar uma nova publicação incorreta.|Separate facts from hypotheses. Record the incident sequence, reproducing test, containment and how to prevent another incorrect release.',
    'Aponte a consulta que revela as duas diferenças. Explique o que precisa vir do fornecedor antes de promover a nova edição.|Name the query showing both differences. State what the supplier needs to provide before promotion.',
    'Preserve a referência e a cópia contestada separadamente. A correção precisa de nova identidade, autorização de substituição e conciliação própria.|Keep reference and disputed copy separate. A correction needs a new identity, replacement authorization and its own reconciliation.',{panel:'technical',memo:'p12-tech'})
  ],[
   step('Demonstração|Demo','Você tem dez minutos com as duas equipes|You have ten minutes with both teams',
    'Monte uma apresentação com o produto funcionando, a falha e a recuperação. Distribua os dez minutos. Em cada trecho, escolha uma evidência que outra pessoa possa abrir.|Plan a demo covering normal behavior, failure and recovery. Allocate ten minutes. Pick reproducible evidence for each part.',
    'Comece pela decisão que o painel apoia. Mostre a falha por chave e termine repetindo o processamento sem duplicar a entrega.|Start with the dashboard decision. Show the per-key failure and finish with a safe replay.',
    'Separe parte dos dez minutos para mostrar uma falha. O que cada equipe ainda consegue consultar nessa hora? Termine dizendo o que falta confirmar e como essa informação pode mudar a decisão.|Save part of the ten minutes for a failure. What can each team still look up when it happens? Close with what remains uncertain and how it might change your decision.','demo'),
   step('Mudança|Change','O pico dobrou. A promessa ainda vale?|The peak doubled. Does the promise hold?',
    'Retome a proposta B do P11. São três workers, 300 eventos por segundo, coleta a cada minuto e sete minutos para processar, publicar e repetir. Mude o pico e observe o atraso após dez minutos de campanha.|Revisit P11 design B. Three workers process 300 events a second. Allow one minute for polling and seven for processing, publication and a retry. Change the burst and inspect delay after ten minutes.',
    'Antes da fila, a conta já inclui um minuto para a coleta e sete para as demais etapas. Quanto tempo sobra para esperar sem perder o prazo? Use os preços e a capacidade do cenário para avaliar se vale acrescentar um worker.|The estimate already includes one minute for polling and seven for the remaining steps. How much time can the event spend in the queue and still meet the deadline? Use the scenario’s prices and capacity to decide whether to add a worker.',
    'O modelo considera conexão ativa e ordem de chegada. Antes de prometer o prazo, meça a vazão no pico e o tempo de inicialização.|The model assumes a working link and arrival order. Measure peak throughput and startup before committing.','capacity'),
   step('Python|Python','Quanto tempo ficou fora da estimativa?|How much time did the estimate omit?',
    'A função calcula a fila ao fim de 600 segundos, mas esqueceu de incluí-la no limite de atraso. Corrija o retorno em segundos e teste o pico dobrado.|The function calculates backlog after 600 seconds but omits waiting time from the bound. Fix the result in seconds and test double the peak.',
    'Divida a fila pela capacidade total. Quem chega depois do seu evento não aumenta a espera dele neste modelo.|Divide backlog by full capacity. Later arrivals do not increase the wait of an earlier event in this model.',
    'Com 600 entradas por segundo e capacidade para 300, o limite sobe para 18 minutos. A equipe precisa renegociar ou rever o desenho.|With 600 arrivals per second and capacity 300, the bound rises to 18 minutes. Renegotiate or revisit the design.',py(plan.replace('queue / capacity + ',''),`for rate,cap,interval in [(300,300,60),(450,300,60),(600,300,60),(600,400,30),(100,300,60)]:
    assert bound(rate,cap,interval)==max(0,rate-cap)*600/cap+interval+420`,plan)),
   step('Passagem|Transfer','Quem atende se o próximo lote não chegar?|Who responds if the next batch is missing?',
    'Escolha o responsável por cada ação. Registre um limite conhecido, uma melhoria e a medição que justificaria o investimento. Leve esse argumento para o projeto final.|Assign owners. Record a known limit, an improvement and the measurement that would justify the investment. Use this reasoning in the capstone.',
    'O fornecedor confirma a origem. A engenharia testa e publica a edição técnica. O financeiro decide sobre o fechamento.|The supplier confirms provenance. Engineering tests and publishes the technical edition. Finance authorizes closing.',
    'Uma passagem de turno termina quando a próxima pessoa sabe o que verificar, onde está a evidência e quando pedir ajuda.|A handoff works when the next person knows what to check, where the evidence lives and when to escalate.',{panel:'transfer',memo:'p12-transfer'})
  ],[
   step('Entrega|Delivery','O que cada pessoa vê às 17h30?|What can each person see at 17:30?',
    'É 8 de fevereiro de 2026. Escolha o acesso da operação, rode o produto com os dados de teste e repita a publicação. Compare o que fica disponível no painel com o que vai para o financeiro.|It is February 8, 2026. Set Operations access, run the product on test data and repeat publication. Compare what appears on the dashboard with what goes to Finance.',
    'O painel da doca precisa da contagem e do corte. O detalhe por pagamento é restrito. O primeiro comando executa o programa de referência em Python.|Dispatch needs the count and cutoff. Payment details are restricted. The first action runs the reference Python program.',
    'Às 17h30, o Financeiro vê o extrato acumulado até o corte. Operações acompanha os pedidos. Se alguém pedir para autorizar uma movimentação financeira com base na tela de pedidos, qual conferência estaria faltando?|At 5:30 p.m. Finance sees the cumulative statement through the cutoff. Operations follows orders. If someone tried to authorize a transfer from the orders screen, which check would be missing?','deliver'),
   step('Incidente|Incident','São 17h40. Você libera o fechamento das 18h?|It’s 17:40. Do you release the 18:00 close?',
    'Duas cobranças foram contestadas. O fornecedor enviou outro arquivo. Investigue antes de decidir. Registre o impacto às 17h40 e a evidência que o financeiro verá às 18h. Ensaie a recuperação mesmo se uma confirmação se perder.|Two charges are disputed and the supplier resent a file. Investigate before deciding. Record the 17:40 impact and the evidence Finance will see at 18:00. Recover even if an acknowledgment goes missing.',
    'Compare as cobranças pelo código. Que mensagem do fornecedor autoriza substituir o arquivo? Que registro mostra se a nova edição foi gravada? Se uma resposta se perder, qual dessas evidências você ainda consegue consultar?|Compare charges by ID. Which message from the supplier authorizes replacing the file? Which record shows whether the new edition was written? If a reply gets lost, which evidence can you still check?',
    'Uma edição reconciliada pode seguir para aprovação. Só o financeiro confirma o fechamento. O aviso escrito aqui é um rascunho interno.|A reconciled release can go for approval. Only Finance signs off. The notice here is an internal draft.','shift'),
   step('Mudança|Change','Agora o caixa fecha às 17h45|Now closing moves to 17:45',
    'Volte às 17h40 em outro cenário. O reenvio confere por chave, mas o fornecedor não confirmou se ele substitui a edição anterior. A resposta das 17h50 do primeiro cenário não existe aqui. Registre quem precisa saber e quando você voltará a avaliar.|Return to 17:40 in a separate scenario. The resend matches by key but the supplier has not confirmed whether it replaces the previous file. The first scenario’s 17:50 confirmation is absent. Decide who needs an update and when to review again.',
    'É possível ter um arquivo correto para a finalidade errada. O próximo contato precisa acontecer depois do alerta e antes das 17h45.|A correct file can still have the wrong purpose. Review after the alert but before 17:45.',
    'O fornecedor ainda precisa dizer se o reenvio substitui o arquivo anterior ou se deve ser somado a ele. Sem essa resposta até as 17h45, qual edição você manteria visível? Escreva o que diria ao Financeiro e qual confirmação permitiria mudar a decisão.|The supplier still needs to say whether the resend replaces the earlier file or adds to it. If you hear nothing by 5:45 p.m., which edition will people see? Draft an update for Finance and name the confirmation that would change your decision.','change'),
   step('Defesa|Defense','Outra pessoa consegue assumir o produto?|Could someone else take over the product?',
    'Reveja a arquitetura e o custo, escreva o resumo executivo e avalie as quatro dimensões da grade. O pacote inclui suas decisões, a implementação de referência, os dados e os testes para uma revisão independente.|Review architecture and cost, write the executive summary and assess the four curriculum dimensions. The package includes your decisions, reference implementation, fixtures and tests for independent review.',
    'Use uma evidência por dimensão. Se ainda não reproduziu a entrega, registre a pendência e baixe o rascunho. Para revisar, execute o kit em uma pasta limpa.|Use one piece of evidence per dimension. If you have not reproduced the release, record that gap and download a draft. Rerun the kit in a clean folder for review.',
    'A rubrica é uma autoavaliação. Ela não certifica competência. Corrija qualquer exposição indevida, duplicação financeira ou publicação inválida e repita o ensaio antes de apresentar.|This rubric is a self-assessment. It does not certify proficiency. Fix any disclosure, duplicate charge or invalid release and repeat the drill before presenting.','defend')
  ]]
 }
 return {make,topics,setup,metrics,compare,run}
})()
