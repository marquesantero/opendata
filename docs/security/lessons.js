const SecurityLessons=(()=>{
 const topics=['finalidade minimização classificação contato purpose classification minimization','identidade RBAC permissões least privilege acesso temporário revogação entitlement','segredo credencial sanitização logs rotação vault secrets rotation','catálogo lineage impacto schema rename rastreabilidade blast radius','privacidade máscara retenção descarte backups hold retention masking privacy LGPD pseudonimização anonimização deletion rights personal data','auditoria eventos revisão incidente grupo revogação audit logs access review','compartilhamento supressão agregação inferência total disclosure suppression sharing Giro NATS PostgreSQL IAM GRANT role permissões privileges Giro Porto OIDC OpenID Connect RBAC K3s Kubernetes identidade federada identity federation audience audiência 401 403']
 const setup=`CREATE VIEW orders AS
SELECT * FROM read_csv('orders.csv',types={'store_id':'VARCHAR'});`
 const metric=`SELECT store_id, COUNT(*) AS eligible,
       COUNT(*) FILTER (WHERE delivered_on <= due_on
                  AND delivered_on <= DATE '2026-02-08') AS on_time
FROM orders
WHERE canceled = 0
GROUP BY store_id
ORDER BY store_id;`
 const temporary=`def can_read(hour, active, approved):
    return active and approved and 9 <= hour < 11

for hour in [8, 9, 10, 11]:
    print(hour, can_read(hour, True, True))`
 const log=`def event(row):
    fields = ["run_id", "task", "status"]
    return {key: row[key] for key in fields}

row = {"run_id": "R17", "task": "load", "status": "failed",
       "contact": "DEMO_ONLY", "credential": "DEMO_ONLY"}
print(event(row))`
 const lineage=`WITH RECURSIVE downstream(asset, depth) AS (
  SELECT 'due_on', 0
  UNION ALL
  SELECT e.output_asset, d.depth + 1
  FROM downstream d
  JOIN edges e ON e.input_asset = d.asset
)
SELECT asset, MIN(depth) AS distance
FROM downstream WHERE depth > 0
GROUP BY asset ORDER BY distance, asset;`
 const edges=`CREATE TABLE edges(input_asset VARCHAR, output_asset VARCHAR);
INSERT INTO edges VALUES
 ('due_on','on_time'), ('delivered_on','on_time'),
 ('on_time','daily_kpi'), ('daily_kpi','dashboard'),
 ('daily_kpi','partner_report'), ('contact','support'),
 ('support','case_queue');`
 const safe=`SELECT store_id, COUNT(*) AS eligible
FROM orders
WHERE canceled = 0
GROUP BY store_id
HAVING COUNT(*) >= 5
ORDER BY store_id;`
 const auditSetup=`CREATE VIEW audit AS SELECT * FROM read_csv('audit.csv', all_varchar=true);`
 const audit=`SELECT at_utc, principal, reason
FROM audit
WHERE principal = 'analyst' AND resource = 'schedule_007'
  AND operation = 'read'
  AND at_utc >= '2026-02-09T11:00:00Z'
  AND decision = 'allow' AND outcome = 'completed'
ORDER BY at_utc;`
 const expiry=`from datetime import date, timedelta

def expires(closed):
    return closed + timedelta(days=30)

closed = date(2026, 2, 9)
print(expires(closed))`
 function make(lang){
  const L=x=>x.split('|')[lang]
  const step=(label,title,body,tip,why,extra)=>({label:L(label),title:L(title),body:L(body),tip:L(tip),why:L(why),...(typeof extra==='string'?{panel:extra}:extra)})
  const py=(code,checks,solution)=>({kind:'py',code,checks,solution})
  const sql=(code,solution,extra,expected,files)=>({kind:'sql',code,solution,extra,expected,files})
  return [
   [
    step('Pedido|Request','O parceiro precisa saber quem comprou?|Does the partner need to know who ordered?',
     'A transportadora quer comparar a pontualidade das lojas Centro e Praia. Alguém sugeriu enviar a planilha inteira. Escolha os campos que a Farol precisa para calcular o indicador. Depois confira o que pode sair da empresa.|The carrier wants to compare on-time delivery at Downtown and Beach. Someone suggested sending the whole spreadsheet. Pick the fields Farol needs for the calculation. Then inspect what may leave the company.',
     'A loja separa os grupos. O cancelamento define quem entra na conta. Compare o prazo com a entrega, inclusive no último dia.|The store defines the groups. The cancellation flag determines eligibility. Compare delivery with the deadline, including the due date itself.',
     'Se o contato do cliente mudasse, a taxa mudaria? Com uma linha já validada por pedido, os quatro campos bastam para o cálculo dentro da Farol. Antes de entregar o resultado ao parceiro, decida separadamente o que ele tem autorização para receber.|Would changing a customer’s contact details change the rate? With one validated row per order, four fields are enough to calculate it inside Farol. Before sharing the result, check separately what the partner is allowed to receive.','fields'),
    step('Risco|Risk','Um código também pode identificar alguém?|Can a code identify someone?',
     'O pedido 1001 não traz o nome do cliente. O atendimento, porém, consegue localizar a compra por esse número. Classifique cada campo para este uso. Confira quem responde por ele e em qual etapa faz falta.|Order 1001 has no customer name. Support can still locate the purchase using its number. Classify each field for this use. See who owns it and where it is needed.',
     'Imagine que uma pessoa do atendimento receba só o número do pedido. Que outras informações ela consegue consultar com esse número? A resposta depende do acesso que ela tem.|Suppose a support agent receives only the order number. What else can they look up with it? The answer depends on what the agent can access.',
     'O risco depende do contexto. Um identificador pode ligar duas bases. Um valor e uma data podem distinguir uma compra rara. A classificação aqui orienta o uso dentro da Farol.|Risk depends on context. An identifier may link datasets. An amount and a date may single out a rare purchase. The categories here guide use within Farol.','classify'),
    step('Finalidade|Purpose','A mesma informação serve para duas equipes?|Can two teams use the same information?',
     'A análise mede pontualidade. O atendimento precisa falar com quem abriu um chamado. Alterne entre as tarefas e decida em qual delas liberar o contato fictício. Veja como a justificativa muda.|Analytics measures timeliness. Support needs to contact the person who opened a case. Switch tasks and decide when to allow the fictional contact. Notice how the justification changes.',
     'Para atendimento, limite o contato ao chamado ativo. Para análise, teste o cálculo sem o campo.|For support, scope contact to an open case. For analytics, try the metric without the field.',
     'Finalidade responde para quê. Escopo responde quais registros. Duração responde até quando. Dar acesso a uma coluna inteira para resolver um único caso amplia o risco.|Purpose describes why, scope identifies which records, and duration sets a deadline. Exposing a full column for one case increases risk.','purpose'),
    step('Cálculo|Calculation','Quantos pedidos entram na conta?|Which orders count?',
     'Execute o SQL interno. Ele ainda inclui um pedido cancelado. Exclua os cancelados e confira quantos pedidos elegíveis e pontuais há em cada loja. As entregas em aberto ficam no denominador.|Run the internal SQL. It still includes a canceled order. Exclude cancellations and check eligible and on-time counts by store. Open orders stay in the denominator.',
     'Inclua WHERE canceled = 0 antes de GROUP BY. O filtro dentro de COUNT conta apenas quem chegou no prazo.|Add WHERE canceled = 0 before GROUP BY. The filter inside COUNT counts only on-time deliveries.',
     'Em 8 de fevereiro, Centro tem dois pedidos pontuais em quatro e Praia tem dois em três. A rede tem quatro em sete. Esta tabela é interna. A regra de compartilhamento vem no projeto.|By February 8, the Downtown store had delivered two of four orders on time. The Beach store had delivered two of three on time. That gives Farol four on-time deliveries out of seven orders. This table is internal. The project sets the sharing rule.',sql(metric.replace('WHERE canceled = 0\n',''),metric,setup,[['007',4,2],['7',3,2]],['orders.csv']))
   ],
   [
    step('Perfis|Roles','Quem pode fazer o quê?|Who can do what?',
     'O job de ingestão precisa acrescentar pedidos à entrada. Uma analista consulta o indicador. A gestora aprova os acessos. Selecione cada identidade e teste o que acontece se uma delas tentar executar a tarefa de outra.|The ingestion job appends orders to the landing area. An analyst reads the metric. A manager approves access. Select each identity and try to do another role’s work.',
     'Uma conta de serviço representa um programa. Ela também precisa de permissões específicas e de uma equipe responsável.|A service identity represents a program. It also needs explicit permissions and an accountable team.',
     'A pessoa entrou na conta. Isso confirma a identidade dela, a autenticação. Para saber se pode abrir aquele arquivo, a equipe verifica a autorização para essa ação e esse recurso. Na matriz do exercício, sem uma permissão explícita o acesso é negado.|Signing in establishes who the person is. That’s authentication. Whether they can open this file is a separate authorization check for this action on this resource. In this matrix, access is denied unless a rule grants it.','matrix'),
    step('Escopo|Scope','Uma loja pode ver a fila da outra?|Should a store see another store’s queue?',
     'A equipe Centro precisa investigar pedidos em aberto. Compare a fila da rede com a visão autorizada para Centro. Selecione um pedido de Praia e teste a leitura. Depois tente incluir o contato.|The Downtown team investigates open orders. Compare the network queue with Downtown’s authorized view. Select a Beach order and test access. Then try including contact.',
     'Faça duas verificações. A fila de Centro ainda mostra algum pedido de Praia? Para os pedidos de Centro, quais colunas a equipe consegue abrir?|Check two things. Does the Downtown queue still show any Beach orders? For Downtown orders, which columns can the team open?',
     'A visão de Centro traz o pedido 1008. O pedido 1007 pertence a Praia. Aplique a política na camada que fornece os dados e limite o acesso à tabela de origem. Esconder um botão não protege a tabela.|Downtown’s view contains order 1008. Order 1007 belongs to Beach. Enforce the policy where data is served and restrict access to the source table. Hiding a button cannot protect a table.','scope'),
    step('Prazo|Expiry','Até que hora vale a autorização?|When does access end?',
     'Uma analista vai ajudar Centro entre 9h e 11h UTC. Solicite a leitura da fila, peça aprovação e teste horários diferentes. Depois simule o desligamento às 10h. Confira se a permissão temporária ainda funciona.|An analyst is helping Downtown from 09:00 to 11:00 UTC. Request queue access, obtain approval and try different times. Then simulate offboarding at 10:00. Does temporary access still work?',
     'A solicitação sozinha não libera nada. O intervalo inclui 9h e termina antes das 11h.|A request alone grants nothing. The interval includes 09:00 and excludes 11:00.',
     'Aprovação e prazo só valem para uma identidade ativa. No desligamento, revise também grupos herdados, sessões e acessos externos. A simulação verifica o novo pedido de leitura.|An approved time window only applies to an active identity. During offboarding review inherited groups, sessions and external access too. This simulation evaluates a new read request.','grant'),
    step('Teste|Test','Por que o teste das 11h falhou?|Why did the 11 am test fail?',
     'A função Python decide se uma leitura temporária pode acontecer. Corrija o instante de encerramento sem alterar as verificações de aprovação e de identidade ativa.|The Python function decides whether a temporary read can proceed. Fix the end boundary while retaining the approval and active identity checks.',
     'O último símbolo de comparação precisa excluir 11. As três condições ligadas por and devem ser verdadeiras.|The last comparison must exclude 11. All conditions joined by and must hold.',
     'Teste sempre os dois limites, a identidade desativada e a autorização ausente. Uma função didática ajuda a revisar a regra antes de implementá-la na plataforma.|Test both boundaries, a disabled identity and missing approval. A classroom function helps review the rule before platform implementation.',py(temporary.replace('hour < 11','hour <= 11'),`for hour in range(24):
    for active in (True, False):
        for approved in (True, False):
            assert can_read(hour,active,approved)==(active and approved and 9 <= hour < 11)`,temporary))
   ],
   [
    step('Referência|Reference','O que entra no notebook?|What belongs in the notebook?',
     'O job de entregas precisa se identificar na origem. Monte o caminho entre o ambiente, a identidade de serviço e o cofre. Alterne entre desenvolvimento e produção. Tudo aqui é fictício.|The delivery job needs to identify itself to the source. Connect the environment, service identity and vault. Switch between development and production. Everything here is fictional.',
     'A configuração informa onde procurar o segredo. O serviço recebe autorização apenas para o caminho do próprio ambiente.|Configuration identifies where to look up the secret. The service may use only its environment’s path.',
     'Ao compartilhar o notebook, a equipe pode deixar na configuração a referência ao segredo. Confira se o valor continua protegido quando o código roda, inclusive nas saídas. Se a plataforma oferecer uma identidade gerenciada adequada, verifique se ainda precisa manter um segredo fixo.|A shared notebook can refer to a secret in its configuration. Check that the value stays protected while the code runs, including in the output. If the platform offers a suitable managed identity, do you still need a static secret?','vault'),
    step('Registro|Logs','O que sobrou na saída da célula?|What remained in the cell output?',
     'O notebook foi salvo depois de uma falha. Revise a saída da célula, o log e a mensagem enviada ao suporte. Selecione os trechos que precisam ser removidos. Os marcadores são fictícios.|A notebook was saved after a failure. Review the cell output, log and support message. Select the parts that must be removed. All markers are fictional.',
     'O suporte precisa localizar a execução e reconhecer a falha. Que identificadores permitem fazer isso sem copiar credenciais, dados de contato ou o conteúdo do pedido?|Support needs to locate the run and identify the failure. Which identifiers would help them do that without copying credentials, contact details or the contents of the order?',
     'Editar o notebook não corrige uma cópia compartilhada. Em uma exposição real, restrinja o acesso, acione a resposta a incidentes, trate o segredo como exposto e preserve evidência controlada.|Editing a notebook cannot fix an already shared copy. For a real exposure, restrict access, invoke incident response, treat the secret as exposed and preserve controlled evidence.','logs'),
    step('Rotação|Rotation','Como trocar sem parar a carga?|How can we rotate without downtime?',
     'A equipe do cofre preparou uma nova versão para uma troca programada. Teste a candidata, mude a referência ativa e verifique a carga antes de retirar a anterior. Simule uma falha no teste.|The vault team prepared a new version for planned rotation. Test the candidate, switch the active reference and verify a load before retiring the previous version. Simulate a failed check.',
     'O job usa a referência. A equipe do cofre altera as versões. Uma candidata que falhou não deve ser promovida.|The job uses the reference. The vault team changes versions. Do not promote a failed candidate.',
     'A troca gradual supõe que duas versões possam coexistir. Em caso de comprometimento, siga o plano de contenção. Manter uma credencial exposta ativa pode ser inaceitável.|Gradual rotation assumes two versions can coexist. In a compromise use the containment plan. Keeping an exposed credential active may be unacceptable.','rotate'),
    step('Python|Python','O novo campo vai parar no log?|Will the new field enter the log?',
     'O programa de diagnóstico copiou todos os campos da entrada. Faça a função devolver apenas os três nomes definidos em fields. O teste acrescenta um campo inesperado.|A diagnostic program copied every input field. Return only the three names listed in fields. The test adds an unexpected field.',
     'Em vez de percorrer row, percorra fields. A expressão row[key] busca o valor pelo nome.|Iterate over fields. The expression row[key] looks up the corresponding value.',
     'Uma lista de campos permitidos reduz o risco quando o schema muda. Valide também o conteúdo de cada campo permitido. Um texto de erro livre ainda pode incluir dados sensíveis.|An allowlist limits exposure when the schema changes. Validate the contents of each allowed field too. Free-form errors may still include sensitive data.',py(log.replace('for key in fields','for key in row'),`assert event(dict(row,unexpected="SAMPLE"))=={"run_id":"R17","task":"load","status":"failed"}
assert event({"run_id":"R18","task":"audit","status":"ok"})["run_id"]=="R18"`,log))
   ],
   [
    step('Catálogo|Catalog','Qual é a data prometida ao cliente?|Which date did we promise?',
     'Uma equipe nova quer reproduzir a taxa de pontualidade. Abra as fichas de due_on e delivered_on. Veja a definição, o responsável, o tipo e como interpretar uma data ausente.|A new team wants to reproduce the on-time rate. Open the entries for due_on and delivered_on. Check definitions, owners, types and how to interpret missing dates.',
     'O prazo vem do pedido. A confirmação de entrega vem da operação logística.|The promise comes from the order. Delivery confirmation comes from logistics.',
     'Imagine que outra pessoa precise calcular a taxa amanhã. Pelo catálogo, ela deve conseguir localizar a data prometida e saber quem pode esclarecer uma mudança na definição. Registre também os filtros e a data de corte para que ela consiga repetir a conta.|Could a teammate calculate the rate tomorrow? The catalog should point them to the promised date and tell them who can clarify changes to its definition. Include the filters and cutoff they’ll need to reproduce the calculation.','catalog'),
    step('Lineage|Lineage','Quem depende dessa coluna?|Who relies on this column?',
     'Selecione um campo de origem e siga as etapas até o consumidor. Compare due_on com contact. Que equipe precisa receber um aviso se o prazo mudar de nome?|Choose a source field and follow the steps to the consumer. Compare due_on with contact. Who needs notice if the deadline column is renamed?',
     'Siga primeiro quem lê o campo direto da origem. Depois acompanhe quem usa o indicador calculado com ele. Quem sentiria o efeito de uma mudança sem nunca ter lido o campo original?|First trace who reads the source field directly. Then follow the people who use the metric built from it. Who could be affected by a change without ever reading the original field?',
     'O lineage descreve o caminho que o dado percorreu. Um catálogo automatizado pode não enxergar uma planilha baixada. Complete o inventário com os consumidores que recebem cópias.|Lineage describes the path taken by data. An automated catalog may miss a downloaded spreadsheet. Add known recipients of copies to the inventory.','lineage'),
    step('Mudança|Change','Podemos trocar due_on amanhã?|Can we rename due_on tomorrow?',
     'A origem vai chamar o prazo de promised_on. Teste a troca direta e depois uma transição com um nome compatível. Avise o time que calcula a pontualidade e os dois consumidores finais. Confira se o indicador continua igual.|The source will rename the deadline to promised_on. Try a direct rename and then a compatible transition. Notify the metric team and both downstream consumers. Check whether the measure still matches.',
     'Um alias mantém o nome antigo durante a migração. A igualdade dos valores precisa ser conferida em uma cópia.|An alias preserves the old name during migration. Verify value equality on a copy.',
     'O alias ajuda enquanto a equipe migra. Combine a retirada com os consumidores, registre a data e confira se ainda há consultas usando o nome antigo.|An alias helps during migration. Agree on a retirement date with consumers and check for remaining reads under the old name.','rename'),
    step('Consulta|Query','Quantos passos separam a coluna do painel?|How far is the field from the dashboard?',
     'A tabela edges guarda cada ligação uma vez. A consulta inicial mostra só o primeiro nível. Percorra todos os níveis a partir de due_on e retorne o nome do ativo e a menor distância. Ordene por distância e nome.|The edges table records each link once. The starter shows only the first level. Follow all paths from due_on and return the asset name and shortest distance. Sort by distance and name.',
     'A solução usa WITH RECURSIVE. A primeira linha começa no nível zero. A cada JOIN, acrescente um passo. Este grafo pequeno não tem ciclos.|The example uses WITH RECURSIVE. Begin at depth zero and add one per join. This small graph has no cycles.',
     'on_time lê a coluna. daily_kpi consome a classificação. O painel e o relatório dependem do indicador. Em grafos desconhecidos, trate ciclos e limite a profundidade antes de percorrer os caminhos.|on_time reads the field. daily_kpi uses that classification. Both reports consume the metric. Handle cycles and limit depth before walking unknown graphs.',sql("SELECT output_asset, 1 FROM edges WHERE input_asset = 'due_on';",lineage,edges,[['on_time',1],['daily_kpi',2],['dashboard',3],['partner_report',3]],[]))
   ],
   [
    step('Máscara|Mask','Os asteriscos foram para o arquivo?|Did the mask reach the file?',
     'A tela de atendimento mostra um contato abreviado. Compare a tela com uma exportação da fonte e outra preparada para análise. Confira o cabeçalho de cada arquivo.|Support sees an abbreviated contact. Compare that screen with an export from the source and one prepared for analysis. Check both file headers.',
     'Confira a exportação. O campo que ficou escondido na tela ainda está no arquivo? Confira quais colunas a consulta selecionou para exportar.|Check the export. Is the field hidden on screen still in the file? Look at which columns the query selected for export.',
     'Os asteriscos mostram o que a pessoa vê naquela tela. Para saber o que o parceiro vai receber, confira o arquivo exportado. Retirar a coluna da exportação evita levar o valor junto. O dado continua na origem tanto com essa escolha quanto com o mascaramento.|The asterisks tell you what someone sees on that screen. Check the exported file to see what the partner receives. Omitting the column keeps the value out of the file. Both masking and omission leave the source value in place.','mask'),
    step('Prazo|Retention','Quando começa a contar o prazo?|When does the clock start?',
     'O chamado foi encerrado em 9 de fevereiro de 2026, às 12h UTC. A Farol definiu 30 dias para as cópias de trabalho deste laboratório. Avance o relógio e verifique a origem do chamado, a exportação, o cache e o backup.|A case closed on February 9, 2026 at noon UTC. Farol set a 30-day rule for these working copies. Advance time and inspect the case record, export, cache and backup.',
     'O evento inicial é o encerramento. No instante em que se completam 30 dias, as cópias de trabalho saem de uso.|Start at case closure. Working copies leave service when 30 full days have elapsed.',
     'Usamos uma política fictícia. O backup isolado expira no dia 35, em uma agenda própria. As retenções de outros produtos, como o extrato financeiro, precisam de regras específicas.|This policy is fictional. An isolated backup expires on day 35 on a separate schedule. Other products such as the financial statement need their own policies.','retention'),
    step('Restauração|Restore','Um backup pode trazer de volta o que já saiu?|Can a backup bring back deleted records?',
     'No dia 31, uma falha exige restauração. Teste a reabertura antes e depois de reaplicar os descartes. Ative também a exceção aprovada para um único chamado e confira o dia 37.|A failure on day 31 requires a restore. Try reopening before and after reapplying deletions. Enable an approved exception for one case and check day 37.',
     'O registro de descartes deve acompanhar a restauração. Uma exceção restrita não libera outras cópias.|Use the deletion ledger during restoration. A narrow exception does not authorize other copies.',
     'A equipe de privacidade autoriza a exceção até o dia 37 em arquivo restrito. A operação registra contagens e o resultado da verificação, sem copiar o contato para o log.|The privacy team authorizes a restricted archive until day 37. Operations records counts and verification results without copying contact details into logs.','retention'),
    step('Calendário|Calendar','Um mês e trinta dias dão na mesma?|Is a month the same as thirty days?',
     'O código usa 28 dias porque o chamado encerrou em fevereiro. Corrija a duração para 30 dias e teste também a virada do ano.|The code uses 28 days because the case closed in February. Correct the period to 30 days and test across year end.',
     'timedelta soma uma duração à data. O dia do encerramento é o dia zero.|timedelta adds a duration. The closure date is day zero.',
     'O prazo desta cópia termina em 11 de março de 2026, às 12h UTC. A função trabalha só com datas. Para cumprir um horário, registre o instante inicial e o fuso.|This copy expires on March 11, 2026 at noon UTC. The function only uses dates. For precise time enforcement record the start instant and time zone.',py(expiry.replace('days=30','days=28'),`assert expires(closed)==date(2026,3,11)
assert expires(date(2026,12,20))==date(2027,1,19)
assert expires(date(2028,2,1))==date(2028,3,2)`,expiry))
   ],
   [
    step('Evidência|Evidence','O que precisamos guardar para investigar?|What evidence do we need?',
     'Monte um evento de auditoria para uma leitura autorizada. Guarde o suficiente para localizar a decisão e saber se a leitura terminou. Evite levar o conteúdo da compra para a trilha.|Build an audit event for an authorized read. Keep enough to locate the decision and see whether the read completed. Keep purchase details out of the trail.',
     'Horário, identidade, recurso, ação, decisão, resultado e motivo são os sete campos pedidos neste contrato.|This contract needs time, identity, resource, action, decision, outcome and reason.',
     'Quem pode consultar o registro de auditoria daqui a um mês? Defina quem tem acesso, por quanto tempo o log ficará guardado e como proteger o histórico contra mudanças. Os identificadores técnicos deste exercício são fictícios.|Who could read the audit log a month from now? Decide who gets access, how long to retain it and how to guard against changes. The technical IDs in this exercise are fictional.','evidence'),
    step('Investigação|Investigation','A leitura aconteceu mesmo?|Did the read actually happen?',
     'A permissão temporária terminou às 11h UTC. Examine as tentativas da analista. Qual evento comprova que a fila foi lida depois do vencimento? Escolha um horário e confira o motivo.|Temporary access ended at 11:00 UTC. Inspect the analyst’s attempts. Which event proves the queue was read after expiry? Pick a time and inspect the reason.',
     'Leia os dois campos do mesmo evento. <code>allow</code> indica que a regra permitiu a leitura. Que valor no resultado comprova que a leitura terminou? Confira também a hora da ação.|Read both fields in the same event. <code>allow</code> means the policy permitted the read. Which result shows that it finished? Check the time of the action too.',
     'Às 11h a tentativa foi recusada. Às 11h04 outro caminho, um grupo antigo, ainda permitiu a leitura. O log comprova a execução e não informa o que a pessoa fez depois com os dados.|The attempt at 11:00 was denied. At 11:04 another path, an old group, allowed a read. The log confirms execution but cannot tell what the person later did with the data.','trail'),
    step('Resposta|Response','Remover o acesso temporário resolveu?|Did removing the temporary grant help?',
     'Reproduza a decisão das 11h04. Retire a autorização temporária já vencida e teste. Agora remova o vínculo antigo, invalide a sessão simulada e tente de novo. Registre quem precisa avaliar o impacto.|Replay the 11:04 decision. Remove the expired grant and test. Then remove the old membership, invalidate the simulated session and retry. Record who should assess impact.',
     'Neste cenário, a sessão guarda as permissões de grupo até ser renovada. Confira a nova tentativa, além de revisar a configuração.|This session caches group membership until refreshed. Test a fresh request as well as reviewing the configuration.',
     'A recusa às 11h12 confirma o bloqueio naquele caminho. Preserve a leitura anterior, delimite o período afetado e encaminhe a avaliação ao responsável pelos dados e à segurança.|The denial at 11:12 confirms the block on that path. Preserve the earlier read, bound the impact window and involve the data owner and security.',{panel:'remedy',memo:'sec-incident'}),
    step('SQL|SQL','Como separar tentativas de leituras concluídas?|How can we isolate completed reads?',
     'Consulte audit.csv e devolva horário, identidade e motivo das leituras concluídas pela analista em schedule_007 a partir das 11h UTC. Ordene pelo horário.|Query audit.csv for time, identity and reason for completed analyst reads of schedule_007 at or after 11:00 UTC. Sort by time.',
     'Exija allow e completed. Os horários no arquivo estão todos em UTC e têm o mesmo formato.|Require allow and completed. All timestamps use the same UTC format.',
     'A consulta retorna uma leitura, via legacy_group. Para combinar sistemas diferentes, normalize o horário e associe a decisão à execução com um identificador de requisição.|One read was completed through legacy_group. Across systems normalize time and correlate authorization with execution using a request ID.',sql(audit.replace("  AND decision = 'allow' AND outcome = 'completed'\n",''),audit,auditSetup,[['2026-02-09T11:04:00Z','analyst','legacy_group']],['audit.csv']))
   ],
   [
    step('Acesso|Access','O que a transportadora poderá abrir?|What can the carrier open?',
     'O parceiro quer acompanhar a pontualidade. Monte uma autorização para ler somente o relatório aprovado em 9 de fevereiro, das 9h às 11h UTC. A gestora dos dados precisa aprovar. Teste o pedido antes de avançar.|The carrier wants to monitor on-time delivery. Set up read access only to the approved report on February 9 from 09:00 to 11:00 UTC. The data owner must approve. Test the request before moving on.',
     'A tabela de entrada contém detalhes desnecessários. Aprovar o próprio acesso elimina a revisão independente.|The landing table contains unnecessary detail. Self-approval removes independent review.',
     'A autorização permite uma ação específica da transportadora, para uma finalidade, um recurso e um período definidos. Antes de montar o relatório, confira se cada informação que você pretende incluir cabe nesse pedido.|The carrier’s approval covers a particular action, purpose, resource and time period. Before building the report, check whether each field you plan to include falls within that request.','design'),
    step('Divulgação|Disclosure','Dá para descobrir o resultado da outra loja?|Can a network total expose the other store?',
     'Aqui a Farol oculta grupos com menos de cinco pedidos elegíveis. Compare as lojas e a rede. Teste também o cenário em que o parceiro já recebeu os números de Centro para o mesmo corte. Decida o que liberar em cada cenário.|Farol withholds groups with fewer than five eligible orders in this exercise. Compare stores and network. Now assume the partner already received Downtown’s counts for this cutoff. Choose what to release in each scenario.',
     'Se o parceiro já conhece os números de Centro, subtraia-os dos totais da rede. O que ele consegue descobrir sobre Praia? Confira quantos pedidos elegíveis há no grupo que a conta revela.|If the partner already knows the Downtown counts, subtract them from the network totals. What can they learn about Beach? Check the number of eligible orders in the group that the subtraction reveals.',
     'Com quatro e três pedidos, nenhuma loja passa. Sem publicação anterior conhecida, a política do exercício aceita só a rede. Se Centro já circulou, espere outra base aprovada. O corte de cinco não garante anonimato.|Neither store meets the five-order minimum. Without a known previous release this exercise permits a network-only report. If the partner already has the Downtown figures, wait for a new approved dataset. Five is not a guarantee of anonymity.','disclose'),
    step('Conferência|Checks','Como provar que a regra funciona?|How do you show the rule works?',
     'Execute uma leitura do relatório, uma tentativa de abrir a entrada e uma leitura no instante do vencimento. Escolha o plano de descarte das cópias de trabalho. O SQL opcional mostra se alguma loja alcança o mínimo.|Test report access, an attempt to open the landing table and a read at expiry. Choose a disposal plan for working copies. Optional SQL checks whether either store qualifies.',
     'O resultado esperado do SQL é uma tabela sem linhas. Use HAVING para filtrar cada grupo depois da contagem.|The expected SQL output is an empty table. HAVING filters each group after counting.',
     'O teste das 9h30 verifica o acesso ao arquivo aprovado, que pode conter apenas um aviso de retenção. O parceiro nunca recebe os registros de auditoria.|The 09:30 check verifies access to the approved file, which may contain only a withholding notice. The partner never receives the audit trail.',{...sql(safe.replace('>= 5','>= 3'),safe,setup,[],['orders.csv']),panel:'proof'}),
    step('Entrega|Handoff','Qual arquivo pode sair da Farol?|Which file can leave Farol?',
     'Escreva uma nota interna. Explique o pedido original, a decisão, a limitação da amostra e o que pode mudar em outra revisão. Confira a prévia externa. Baixe cada arquivo para o destino certo, sem enviá-lo a ninguém.|Write an internal note covering the request, decision, sample limitation and what could change in a future review. Check the external preview. Download the files separately without sending them to anyone.',
     'O CSV contém apenas o que foi liberado. O JSON interno traz política, evidência, catálogo e sua justificativa. Nunca inclua dados reais nas anotações.|The CSV contains only the approved output. Internal JSON holds the policy, evidence, catalog and your reasoning. Never include real data in notes.',
     'A revisão da justificativa é humana. Antes de compartilhar em um ambiente real, confira a identidade do destinatário, outras publicações e as regras aplicáveis à organização.|A person must review the reasoning. Before real sharing, verify the recipient, previous releases and applicable organizational requirements.',{panel:'handover',memo:'sec-note'})
   ]
  ]
 }
 return {make,topics,metric,safe,audit,auditSetup,setup}
})()
