const OpsLessons=(()=>{
 const topics=['orquestração DAG dependências grafo barreira dependencies','agendamento intervalo timezone concorrência lock schedule partition','timeout retry backoff recibo receipt schema','backfill rollback histórico replay versões','Docker containers infraestrutura código IaC Terraform ambientes','deploy testes tombstone CI/CD promoção rollback','job plantão DAG recuperação incident on call runbook Giro Dagster NATS JetStream ACK retry reentrega redelivery Giro Porto Kafka KRaft Airflow Spark Kubernetes K3s S3 SeaweedFS Parquet worker ETag If-Match 412 concorrência concurrent writers Giro Porto Airflow @continuous agendamento contínuo scheduling ciclos idle checkpoint correção correction recuperação retomada commit Kafka S3 divergência recovery offset replay']
 const graph=`from job import DAG, waves

# publish waits for both tasks
DAG["publish"] = ["apply", "audit"]
for group in waves(DAG):
    print(group)
print(DAG["publish"])`
 const windowSQL=`SELECT batch, count(*) AS n
FROM arrivals
WHERE arrived >= TIME '10:00:00'
  AND arrived < TIME '10:15:00'
GROUP BY batch ORDER BY batch;`
 const policy=`def decide(error, attempt, receipt):
    if error == "schema":
        return "stop"
    if receipt == "match":
        return "confirmed"
    if receipt != "absent":
        return "stop"
    if error == "timeout" and attempt < 3:
        return "retry"
    return "stop"

print(decide("timeout", 2, "match"))`
 const diff=`SELECT edition, after_a - first_value(after_a) OVER w AS delta_a,
       after_b - first_value(after_b) OVER w AS delta_b, conflicts
FROM versions WINDOW w AS (ORDER BY edition)
ORDER BY edition;`
 const config=`import json
from pathlib import Path

params = json.loads(Path("params.json").read_text())

def target(env):
    if env not in ("dev", "prod"):
        raise ValueError("unknown environment")
    return "out/" + env

print(target(params["env"]))
print(target("prod"))`
 const test=`from pathlib import Path
from ingest import process

lines = Path("events.jsonl").read_text().splitlines()
report = process(lines, [5, 8, 8])
by_id = {r["id"]: r for r in report["state"]}
assert by_id["E01"]["op"] == "DELETE"
assert report["balance"] == 140
assert len(report["quarantine"]) == 1
print(report["balance"], by_id["E01"])`
 const demo=`from job import run

for action in ["before", "after", "resume", "backfill", "rollback"]:
    result = run(action)
    print(result["attempts"][-1])

for name, data in result["editions"].items():
    print(name, data["after_A"], data["after_B"], data["quarantine"])
print("active", result["active"])`
 function make(lang){
  const l=x=>x.split('|')[lang]
  const step=(label,title,body,tip,why,extra)=>({label:l(label),title:l(title),body:l(body),tip:l(tip),why:l(why),...(typeof extra==='string'?{panel:extra}:extra)})
  const py=(code,checks,files,solution)=>({kind:'py',code,checks,files,solution})
  const sql=(code,solution,extra,expected,file)=>({kind:'sql',code,solution,extra,expected,files:[file]})
  return [
   [
    step('Dependências|Dependencies','O que pode começar agora?|What can start right now?',
     'São 7h. A loja quer abrir o painel de saldos. Chegaram dois arquivos, A e B. Antes de liberar o painel, precisamos validar as linhas, calcular o saldo e conferir se a entrega veio completa. Avance o relógio até o minuto 2. Quais tarefas começaram juntas?|It’s 7 am. The store wants to open its balance dashboard. Files A and B have arrived. Before releasing it, we must validate rows, compute balances and check that the delivery is complete. Advance to minute 2. Which tasks started together?',
     'Selecione uma tarefa no desenho para ver o que ela lê e o que deixa pronto.|Select a task in the diagram to inspect its inputs and outputs.',
     'Siga as setas que saem da validação. Aplicar calcula o saldo em uma cópia e Auditar conta as linhas já validadas. As duas tarefas podem começar juntas porque nenhuma usa o resultado da outra. O conjunto de tarefas forma um pipeline. Esse desenho das dependências é um DAG, um grafo direcionado sem ciclos.|Follow the arrows out of validation. Apply works out a candidate balance while Audit counts validated rows. Both can start together because neither needs the other’s output. The tasks form a pipeline. This map of dependencies is a directed acyclic graph, or DAG.','dag'),
    step('Paralelismo|Parallel work','O que a fila acrescentou ao prazo?|How much time did the queue add?',
     'O relatório precisa sair até 7h08. Uma equipe colocou a auditoria depois do cálculo. Execute até o fim. Depois escolha o desenho paralelo e rode novamente. Qual dos dois cumpre o prazo?|The report is due at 7:08. One team put audit after the calculation. Run to completion. Then try the parallel design. Which one meets the deadline?',
     'Considere duas vagas disponíveis. Receber e validar levam um minuto cada. Aplicar leva dois, auditar leva quatro e publicar leva um.|Assume two available slots. Receipt and validation each take one minute. Apply takes two, audit takes four and publishing takes one.',
     'Em série, o painel sai às 7h09. Em paralelo, às 7h07. O caminho que passa pela auditoria determina a duração mínima neste exemplo. Se a auditoria precisasse do saldo calculado, essa dependência seria obrigatória.|Serial execution finishes at 7:09, parallel at 7:07. The audit path sets the minimum duration here. An audit of the computed balance would have to follow the calculation.','dag'),
    step('Bloqueio|Gate','Como um painel errado ficou disponível?|How did a bad dashboard go live?',
     'A entrega veio incompleta. Falta a última linha de B. O fluxo começou sem exigir o aval da auditoria. Avance até o minuto 5 e depois até o fim. Troque para o desenho paralelo e repita a falha. Teste também uma dependência circular.|The final row of B is missing. The workflow started without requiring audit approval. Advance to minute 5 and then finish. Retry with the parallel design and the same failure. Try a circular dependency too.',
     'Anote quando Publicar fica verde e quando Auditar termina. Se alguém abrir o painel entre esses dois momentos, que edição poderá ver?|Note when Publish turns green and when Audit finishes. Which edition could someone see if they opened the dashboard between those two events?',
     'A barreira exige o sucesso das duas tarefas. Com sete mensagens, falta E03 e o saldo seria R$ 90. O painel anterior deve continuar visível. Um ciclo é outro problema. Nenhuma tarefa consegue começar.|The gate requires both tasks to succeed. With seven messages, E03 is missing and the balance would be $90. Keep the prior release visible. A cycle is a different failure. No task can start.','dag'),
    step('Em Python|In Python','Onde está a regra no código?|Where is the rule in code?',
     'Abra job.py se quiser ver o programa inteiro. No editor, cada lista reúne as tarefas que precisam acabar antes da próxima. A lista de publish está incompleta. Inclua audit e execute. O teste também confere a lista, pois duas filas podem parecer iguais no papel.|Open job.py to see the full program. In the editor, each list names tasks that must finish first. Add audit to the incomplete publish list and run. The check also inspects the list because two schedules can look alike on paper.',
     'Use dois nomes entre aspas, separados por vírgula. O for imprime um grupo por vez.|Use two quoted names separated by a comma. The for loop prints each group in turn.',
     'O planejador separa tarefas independentes. O executor Python do kit percorre cada grupo em sequência para facilitar a depuração. A duração mostrada no desenho é uma simulação.|The planner identifies independent tasks. The Python kit runs each group sequentially for easier debugging. The diagram uses simulated durations.',py(graph.replace('["apply", "audit"]','["apply"]'),'assert set(DAG["publish"]) == {"apply", "audit"} and len(list(waves(DAG))) == 4',['job.py'],graph))
   ],
   [
    step('Intervalo|Interval','Que dia o job das 7h deve ler?|Which day belongs to the 7 am run?',
     'Os arquivos só trazem horas. Para o laboratório, a loja confirmou que são de 3 de fevereiro de 2026, no fuso UTC−03. O job roda na manhã seguinte. Selecione a primeira metade da entrega e descubra em qual intervalo entra a mensagem das 10h15.|The files only contain times. For this lab the store confirmed February 3, 2026, UTC−03. The job runs the following morning. Choose the first half and find out which interval owns the 10:15 message.',
     'O intervalo inclui o início e exclui o fim. Use a hora de chegada para selecionar as linhas.|Include the start and exclude the end. Use arrival time to select rows.',
     'Às 10h15 começa o segundo intervalo. A mensagem da posição 4 entra nele uma única vez porque o primeiro intervalo termina antes de incluir esse horário. Isso resolve quais mensagens ler. Para calcular o saldo de B, você ainda precisa saber como A terminou.|The message at position 4 arrived at 10:15, just as the second interval opened. Excluding that instant from the first interval counts the message only once. That settles what to read. To work out B’s balance, you still need the state left by A.','interval'),
    step('Reexecução|Rerun','O que muda se o job rodar amanhã?|What changes if it runs tomorrow?',
     'A equipe quer reproduzir a entrega do dia 3. Adie a execução em um dia. Compare os parâmetros fixos com a regra de buscar ontem. A origem só tem o arquivo do dia 3.|Reproduce the February 3 delivery. Delay the run one day and compare fixed parameters with a rule that always reads yesterday. Only the February 3 file exists.',
     'Compare o dia dos dados com o dia em que o programa começou. Uma leitura vazia aqui pede investigação.|Compare the data date with the actual start date. An empty read here needs investigation.',
     'O identificador muda a cada nova execução. O intervalo lógico pode permanecer o mesmo. Em produção, registre também a versão da origem e a do código para conseguir reproduzir o resultado.|A new run gets a new ID. Its logical interval can stay the same. Record source and code versions as well to reproduce an outcome.','interval'),
    step('Concorrência|Concurrency','Duas execuções querem a mesma partição|Two runs want the same partition',
     'R1 e R2 leram a edição 8 antes de começar. Publique R1 e depois R2. Repita com a checagem de versão ligada. Experimente colocar R2 em outro ambiente.|R1 and R2 both read edition 8 before starting. Publish R1 then R2. Try again with version checking on. Move R2 to a different environment.',
     'R2 leu a edição 8. Qual edição está ativa quando ele tenta gravar? Imagine que outra publicação ocorra entre a conferência e a gravação. Por que as duas ações precisam ser atômicas, como uma única operação?|R2 read edition 8. Which edition is live when R2 tries to write? Imagine another release slips in between the version check and the write. Why do the two steps need to be atomic, acting as one operation?',
     'Sem proteção, a última escrita substitui a anterior mesmo tendo usado uma base antiga. Com controle otimista, R2 deve reler e recalcular. Ambientes separados têm destinos independentes.|Without protection the last writer replaces the earlier result using stale input. With optimistic concurrency, R2 must read again and recompute. Separate environments have independent targets.','lock'),
    step('SQL|SQL','Por que apareceu uma linha de B?|Why did one B row slip in?',
     'A equipe esperava só as três linhas de A. Execute a consulta e ajuste a comparação do fim do intervalo. O arquivo cobre uma única data local.|The team expected just three rows from A. Run the query and fix the upper bound. The file covers a single local date.',
     'Troque <= por <. Confira se a linha das 10h15 saiu.|Change <= to <. Check that 10:15 is gone.',
     'Em uma tabela com vários dias, filtre pelo timestamp completo com o fuso acordado. Ordenar ou filtrar apenas pela hora misturaria datas.|Across days, filter on full timestamps in the agreed timezone. Time alone would mix dates.',sql(windowSQL.replace(' < TIME',' <= TIME'),windowSQL,"LOAD json;\nCREATE VIEW arrivals AS SELECT batch, arrival::TIME AS arrived FROM read_json_auto('events.jsonl', format='newline_delimited');",[['A',3]],'events.jsonl'))
   ],
   [
    step('Tentativas|Attempts','Quanto tempo podemos esperar?|How long can we wait?',
     'A origem só responde na terceira chamada. Dê ao job duas tentativas no total e depois três. Compare a espera. Agora derrube a origem por toda a manhã. Em que momento o plantão recebe o alerta?|The source responds on the third call. Allow two total attempts, then three. Compare the wait. Now take the source down for the morning. When is on-call alerted?',
     'A primeira chamada já conta. O relógio mostra só a pausa entre chamadas.|The first call counts. The clock only measures pauses between calls.',
     'A espera entre tentativas sobe de 2 para 4 segundos. Esse aumento é o backoff. Se muitos clientes voltarem juntos, uma pequena variação aleatória na espera, o jitter, ajuda a espalhar as chamadas. Para saber se ainda dá tempo, some também a duração das próprias chamadas.|The wait grows from 2 to 4 seconds between attempts. That’s backoff. If many clients retry together, a small random variation called jitter spreads their calls out. When checking the deadline, include the time spent on the calls themselves.','retry'),
    step('Recibo|Receipt','O timeout veio antes ou depois da escrita?|Was the timeout before or after the write?',
     'O monitor mostra o mesmo erro nas duas situações. Consulte o recibo, escolha uma ação e veja quantas publicações chegaram ao consumidor. Repita a experiência sem consultar o recibo.|The monitor shows the same error either way. Inspect the receipt, choose an action and count what reached the consumer. Try again without checking the receipt.',
     'A resposta pode se perder depois que o destino grava. Confira o recibo antes de repetir a chamada. Neste exemplo, cada nova escrita acrescenta uma cópia.|The reply can get lost after the destination saves the data. Check the receipt before retrying. In this example, each new write adds a copy.',
     'O destino precisa reconhecer a mesma entrega em novas tentativas. Use uma chave estável, como ambiente, intervalo e edição. Compare também o conteúdo. Um recibo divergente exige investigação.|The destination must recognize a repeated release. Use a stable key such as environment, interval and edition. Compare the content too. A mismatched receipt needs investigation.','receipt'),
    step('Contrato|Contract','Vale tentar de novo com as mesmas colunas?|Should we retry with these columns?',
     'A origem trocou version por revision. Selecione cinco tentativas. Quantas chamadas o job deve fazer? Volte ao cenário de timeout para comparar.|The source renamed version to revision. Set five attempts. How many calls should the job make? Compare with a timeout.',
     'Nenhuma espera traz a coluna de volta. Preserve o arquivo e registre qual campo falta.|Waiting will not restore a column. Keep the file and record the missing field.',
     'Um erro de contrato bloqueia a entrega até a equipe corrigir o arquivo ou aprovar um novo mapeamento. Uma indisponibilidade temporária pode justificar novas tentativas com limite.|A contract error blocks release until the file is fixed or a new mapping approved. Temporary unavailability may warrant bounded retries.','retry'),
    step('Regra|Policy','Quando interromper o retry?|When should retries stop?',
     'Uma função recebe o erro, o número da tentativa e o estado do recibo. Ela já para diante de um contrato inválido. Corrija o limite para permitir no máximo três chamadas no total.|A function receives the error, attempt number and receipt status. It already stops on invalid input. Fix the limit to allow at most three calls in total.',
     'Se attempt já vale 3, retornar retry abriria a quarta chamada. O return encerra a função.|If attempt is already 3, returning retry would allow a fourth call. Return exits the function.',
     'A confirmação é segura quando o recibo confere. Uma nova escrita só é candidata se o destino confirmar ausência. Se o próprio destino estiver indisponível, pare e investigue.|A matching receipt confirms success. Only a confirmed absence makes a new write eligible. If the destination itself is unavailable, stop and investigate.',py(policy.replace('attempt < 3','attempt <= 3'),`for n in range(1,6):
    assert decide("timeout",n,"absent")==("retry" if n<3 else "stop")
    assert decide("timeout",n,"match")=="confirmed"
    assert decide("timeout",n,"unknown")=="stop"
    assert decide("schema",n,"absent")=="stop"`,[],policy))
   ],
   [
    step('Impacto|Impact','Corrigimos A. Por que mexer em B?|A changed. Why revisit B?',
     'O financeiro revisou E02 de R$ 80 para R$ 85 no lote A. O lote B parte do estado deixado por A. Escolha o que recalcular e peça a prévia. O relatório de estoque usa outra origem.|Finance revised E02 from $80 to $85 in A. Batch B starts from the state left by A. Pick what to rebuild and preview the impact. Inventory uses a separate source.',
     'Parta do lote A e siga as setas até o painel. Em cada etapa, pergunte qual resultado mudaria com a correção de E02. Alguma seta desse caminho chega ao estoque?|Start at batch A and follow the arrows to the dashboard. At each step, ask what would change after correcting E02. Does any arrow on that path lead to inventory?',
     'B começa com o saldo que A deixou. Ao refazer esse trecho do histórico, o backfill, você precisa conferir B também. Mesmo que o resultado final coincida, é a comparação das duas edições que permite demonstrar isso.|B starts from A’s closing balance. When you recompute that stretch of history in a backfill, check B too. Even if its final balance is unchanged, you need the two editions side by side to show that.','impact'),
    step('Comparação|Compare','Cinco reais sumiram?|Where did the five dollars go?',
     'Calcule v2 em uma área separada. Abra a linha do tempo de E02. Descubra por que o saldo depois de A mudou e o saldo depois de B ficou igual.|Build v2 in isolation. Inspect the E02 timeline. Why did the balance after A change while the balance after B stayed the same?',
     'A versão 2 de E02 substitui a versão 1. Na linha 7, o valor muda de novo sem mudança de versão.|E02 version 2 replaces version 1. At row 7 the amount changes again without a new version.',
     'A correção soma R$ 5 em A. Em B, a atualização válida fixa E02 em R$ 90. Os R$ 95 conflitantes vão para análise. E03 soma R$ 50. O arquivo bruto continua intacto.|The correction adds $5 in A. B sets E02 to $90. The conflicting $95 goes to review. E03 adds $50. The raw file stays intact.','switch'),
    step('Retorno|Restore','Qual versão os leitores estão vendo?|Which edition can readers see?',
     'O painel ainda aponta para v1. Calcule a candidata, publique v2 e depois volte à anterior. Confira o histórico após cada ação. Que evidência ainda existe depois de voltar?|The dashboard still points to v1. Build the candidate, publish v2 and switch back. Check history after each step. What evidence remains after restoring?',
     'A edição ativa é uma referência. As duas cópias continuam guardadas.|The active edition is a reference. Both copies remain stored.',
     'Trocar a referência permite voltar rapidamente. Um consumidor que já copiou v2 pode precisar de uma correção própria. Registre quem recebeu cada edição.|Switching the reference makes recovery quick. A consumer that already copied v2 may need its own correction. Record who received each edition.','switch'),
    step('Diferenças|Differences','Como provar o que mudou?|How do we prove what changed?',
     'Compare cada edição com v1. Devolva edição, diferença depois de A, diferença depois de B e número de conflitos. Use a ordem das edições.|Compare each edition to v1. Return edition, difference after A, difference after B and conflict count. Order by edition.',
     'FIRST_VALUE encontra o primeiro saldo na ordem da janela. Subtraia esse valor do atual.|FIRST_VALUE finds the first balance in window order. Subtract it from the current one.',
     'Resultado final igual pode esconder uma mudança intermediária. A reconciliação precisa cobrir o que os consumidores realmente consultaram.|A matching final balance can hide intermediate changes. Reconciliation must cover what consumers actually read.',sql('SELECT * FROM versions ORDER BY edition;',diff,"LOAD json;\nCREATE VIEW versions AS SELECT * FROM read_json_auto('versions.json');",[['v1',0,0,1],['v2',5,0,1]],'versions.json'))
   ],
   [
    step('Ambientes|Environments','O teste pode escrever no painel da loja?|Could a test change the store dashboard?',
     'No simulador, a equipe quer testar o programa que vai para produção. Aponte <code>dev</code> para a pasta de <code>prod</code> apenas na simulação e examine o plano. Que dados o teste poderia alterar? Separe os destinos e compare as identidades.|In the simulator, the team wants to test the build headed for production. Try pointing <code>dev</code> at the <code>prod</code> folder in the simulation and inspect the plan. What could the test overwrite? Separate the destinations and compare the identities.',
     'O artefato é o programa empacotado. Podem mudar os parâmetros e a permissão de quem o executa.|The artifact is the packaged program. Its parameters and the runner’s permissions can differ.',
     'Imagine que o teste receba por engano o caminho do painel da loja. Validar o caminho ajuda a perceber a troca. Quem impede a escrita é o destino ao conferir as permissões. Use uma identidade por ambiente, com acesso de escrita só ao destino correspondente.|Suppose a test gets the store dashboard path by mistake. A path check can flag the mix-up. The destination enforces the write restriction, so give each environment its own identity with write access only to its assigned destination.','env'),
    step('Container|Container','O que fica depois que o container termina?|What survives the container?',
     'O container reúne o Python e o programa. Teste a execução sem a pasta de saída montada. Depois conecte uma pasta externa e simule a remoção do container. Confira o Dockerfile do kit.|The container packages Python and the program. Try a run without an output mount. Connect an external directory and simulate removing the container. Inspect the kit’s Dockerfile.',
     'Os dados brutos e os parâmetros entram somente para leitura. O estado do job precisa de uma saída gravável.|Raw data and parameters enter read-only. Job state needs a writable destination.',
     'Com o sistema de arquivos somente para leitura, a gravação sem montagem falha. O digest fixa a imagem base. Este programa usa a biblioteca padrão. Revise a imagem periodicamente e injete segredos por um mecanismo próprio do ambiente.|With a read-only filesystem, writing without a mount fails. The digest pins the base image. This job uses the standard library. Review the image periodically and supply secrets through the environment’s secret manager.','container'),
    step('Infraestrutura|Infrastructure','O plano cria o quê?|What will the plan create?',
     'Compare os dois recursos descritos em main.tf. Provoque uma colisão de caminhos e veja qual condição impede a mudança. O painel faz uma prévia didática. O kit inclui o arquivo para testar com Terraform.|Compare the two resources in main.tf. Trigger a path collision and identify the condition that blocks it. The panel models a plan. The kit includes the file to try in Terraform.',
     'for_each repete a definição para cada ambiente. O destino esperado combina out/ com o nome do ambiente.|for_each repeats the definition for each environment. Its expected target joins out/ with the environment name.',
     'Os recursos terraform_data guardam metadados no estado local. Criar um job real exigiria recursos e permissões da plataforma. Revise o plano antes de aplicar e proteja o estado.|The terraform_data resources track metadata in local state. A real job needs platform resources and permissions. Review the plan before applying and protect the state.','env'),
    step('Parâmetros|Parameters','E se alguém digitar prdo?|What if someone types prdo?',
     'O programa rejeita ambientes desconhecidos, mas o destino ficou fixo em produção. Use a variável env para separar os dois caminhos e rode os testes.|The program rejects unknown environments but always writes to production. Use env to separate the paths and run the tests.',
     'Junte "out/" e env com o sinal +. Não remova a verificação de nomes.|Join "out/" and env with +. Keep the name check.',
     'Um erro de digitação deve interromper a execução antes da escrita. Evite escolher produção como valor padrão.|A typo should stop the run before writing. Avoid production as a default.',py(config.replace('"out/" + env','"out/prod"'),`assert target("dev")=="out/dev" and target("prod")=="out/prod"
try:
    target("prdo")
except ValueError:
    pass
else:
    assert False`,['params.json'],config))
   ],
   [
    step('Testes|Tests','Por que uma venda excluída voltou?|Why did a deleted sale return?',
     'Uma nova versão remove a chave quando chega DELETE. Rode os testes e observe a linha 6. Compare com a versão que preserva o marcador de exclusão, chamado tombstone.|A new build removes the key on DELETE. Run the checks and inspect row 6. Compare it with the build that keeps a deletion marker, called a tombstone.',
     'A linha 5 apaga E01 na versão 2. A linha 6 traz uma versão anterior de R$ 120.|Row 5 deletes E01 at version 2. Row 6 brings back an older $120 version.',
     'Na linha 6, os R$ 120 de E01 voltam a entrar e levam o saldo de R$ 140 a R$ 260. Sem a versão do DELETE, o programa perdeu a informação que permitiria recusar o reenvio. Inclua na integração contínua (CI) um teste que execute a exclusão e a chegada do evento antigo nessa ordem.|Row 6 adds the $120 from E01 back in, taking the balance from $140 to $260. Discarding the DELETE version cost the job its way to recognize the stale event. Include the deletion followed by the older event in one continuous integration (CI) test.','ci'),
    step('Integração|Integration','Como reproduzir a falha em um teste?|How can a test reproduce the incident?',
     'O teste lê os dados reais do exercício. Interrompa na linha 5 e repita o arquivo inteiro duas vezes. Edite a lista de limites para representar as três passagens.|The test reads the actual exercise data. Stop at row 5 and replay the whole file twice. Edit the list of limits to represent all three passes.',
     'Use [5, 8, 8]. Cada número diz até qual linha a leitura recomeçada deve ir.|Use [5, 8, 8]. Each number tells a fresh pass where to stop.',
     'Um teste unitário pode verificar só o DELETE. A integração cobre também arquivo, replay, rejeição do evento antigo e quarentena sem duplicação.|A unit test may check only DELETE. Integration also covers the file, replay, rejection of the old event and deduplicated quarantine.',py(test.replace('[5, 8, 8]','[5]'),`assert [sum(e["attempt"]==n for e in report["history"]) for n in (1,2,3)]==[5,8,8]
assert report["history"][10]["decision"]=="stale"`,['events.jsonl','ingest.py'],test)),
    step('Aprovação|Approval','Quem pode liberar o novo código?|Who can release this build?',
     'Tente promover a versão com defeito. Depois selecione a corrigida, rode a CI e aprove a entrega. Troque o código mais uma vez. A aprovação antiga continua valendo?|Try promoting the broken build. Select the fixed version, run CI and approve the release. Change the code again. Does the old approval still apply?',
     'Compare o identificador do programa aprovado com o da versão que você quer publicar. A equipe testou exatamente o que vai entregar?|Compare the ID of the approved build with the ID of the one you want to release. Did the team test exactly what it is about to ship?',
     'Nesta rotina de entrega contínua, a publicação em produção precisa de autorização humana. Registre o artefato, os testes e a decisão. A política real depende da equipe.|This continuous delivery workflow requires human approval for production. Record the artifact, checks and decision. Actual policies vary by team.','ci'),
    step('Rollback|Rollback','O código voltou. E o saldo?|Code is back. What about the balance?',
     'Em outro incidente, a versão com defeito chegou a produção antes de existir esse teste. Volte o código e consulte o painel. Agora restaure a edição dos dados. Compare as duas ações.|In a separate incident, the broken build went live before the test existed. Revert the code and inspect the dashboard. Now restore the data edition. Compare both actions.',
     'O painel lê a última saída materializada. Alterar o executável não muda o arquivo gravado.|The dashboard reads the last materialized output. Changing the executable does not change the saved file.',
     'Suspenda novas execuções, recupere código e dados, reconcilie o saldo e avise os consumidores afetados antes de retomar a agenda.|Pause incoming runs, restore code and data, reconcile the balance and notify affected consumers before resuming the schedule.','rollback')
   ],
   [
    step('Plantão|Incident','São 7h. O job falhou. Podemos repetir?|It’s 7 am. The job failed. Can we retry?',
     'Reproduza o incidente de ontem. Na primeira tentativa, provoque a falha antes de gravar. Consulte o destino. Na segunda, perca a resposta depois da escrita. Recarregue a página, confira o recibo e confirme a entrega sem repetir a gravação.|Reproduce yesterday’s incident. Fail before writing, then inspect the target. On attempt two lose the response after the write. Reload, inspect the receipt and confirm delivery without repeating the write.',
     'A versão v1 só pode aparecer uma vez no destino. A coluna de escritas conta edições gravadas, mesmo quando o job não recebeu a resposta.|There must be only one v1 at the destination. Writes count saved editions even when the job missed the reply.',
     'Imagine o que alguém da loja veria depois de três tentativas. Ainda há uma única edição para consultar. Para investigar o que aconteceu durante a execução, procure o run_id. Para conferir o que chegou aos leitores, procure a edição.|Three attempts can still produce a single edition for the store. Use the run_id to investigate the execution. To check what readers actually received, look up the edition.','incident'),
    step('Correção|Backfill','A equipe corrigiu o lote A|The team corrected batch A',
     'Confira o impacto, recalcule A e B em separado e injete uma reprovação na auditoria. Verifique se v1 continua ativa. Depois repita a auditoria com sucesso, publique v2 e pratique a volta a v1.|Preview impact, rebuild A and B in isolation and fail the audit. Check that v1 is still live. Then pass audit, publish v2 and practice switching back to v1.',
     'No histórico, procure a tentativa que falhou na auditoria. Que edição o consumidor ainda conseguia ler naquele instante? Compare com o que aparece depois da volta a v1.|Find the failed audit in the history. Which edition could a reader still access at that point? Compare it with what readers see after the rollback to v1.',
     'O teste de auditoria bloqueada acontece na área de preparação. A publicação troca a edição ativa. Os leitores anteriores podem precisar de aviso mesmo depois do rollback.|The failed audit happens in staging. Publishing changes the live edition. Earlier readers may need notice even after rollback.','repair'),
    step('Reprodução|Replay','Outra pessoa consegue repetir o incidente?|Can someone else reproduce it?',
     'Execute o DAG em Python. O for passa por cinco ações. Cada chamada a run lê o arquivo de estado deixado pela anterior. Compare os resultados com o plantão. A conferência verifica também a recusa de uma auditoria inválida.|Run the Python DAG. The loop walks five actions. Each call to run reads the previous state file. Compare the result with your incident. The check also tests refusal of a failed audit.',
     'Se estiver acompanhando sem programar, execute como está. Abra job.py para localizar a lista de dependências e a função que grava o estado.|If you are following without coding, run it as supplied. Open job.py to find the dependencies and the function that saves state.',
     'O Python usa uma pasta nova por execução do editor. No kit local, o estado sobrevive entre comandos. O laboratório supõe um escritor por vez. Um destino compartilhado precisaria de controle de concorrência.|The editor starts with a fresh directory each time. The local kit keeps state across commands. This lab assumes a single writer. A shared target needs concurrency control.',{...py(demo,`from job import prepare, load
from pathlib import Path
assert [r["status"] for r in result["attempts"]]==["timeout_before","ack_lost","confirmed_existing","published","restored"]
assert [r["writes"] for r in result["attempts"]]==[0,1,1,2,2]
assert result["active"]=="v1"
assert [v["after_A"] for v in result["editions"].values()]==[200,205]
assert all(v["after_B"]==140 and v["quarantine"]==[7] for v in result["editions"].values())
try:
    prepare(Path("events.jsonl").read_text(),load(Path("params.json")),"v2",False)
except ValueError:
    pass
else:
    assert False`,['params.json','events.jsonl','job.py','ingest.py']),panel:'replay'}),
    step('Entrega|Handoff','O que você deixa para o próximo turno?|What does the next shift need?',
     'Registre a última edição confirmada, a evidência de que não houve duplicação e o saldo depois de cada lote. Diga em que situação o colega deve parar e quem avisar se uma edição errada já tiver sido lida.|Record the last confirmed edition, evidence against duplicates and the balance after each batch. State when a colleague should stop and whom to notify if a bad edition was read.',
     'Inclua a chave da entrega, os totais, o local do recibo e um critério de parada. Não escreva dados pessoais nem credenciais.|Include the release key, totals, receipt location and a stop condition. Keep personal information and credentials out.',
     'Entregue o kit e o registro do plantão. Peça a um colega que reproduza a falha a partir de uma pasta vazia e explique quando é seguro confirmar a publicação.|Share the kit and incident record. Ask a peer to reproduce the failure in an empty directory and explain when confirmation is safe.',{panel:'runbook',memo:'ops-notes'})
   ]
  ]
 }
 return {make,topics}
})()
