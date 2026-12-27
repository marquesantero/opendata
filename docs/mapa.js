// ID, títulos, tópicos planejados, evidência de aprendizagem, dependências e amostras.
const phases=[
 ['Ler e transformar dados','Read and transform data'],
 ['Construir produtos de dados','Build data products'],
 ['Operar com confiança','Run reliable systems'],
 ['Projetar e justificar soluções','Design and defend solutions']
]
const fields=[
 ['data','Dados e raciocínio quantitativo','Data and quantitative reasoning',
 'Linhas e colunas · tipos · chaves · ausências · proporções · distribuição · amostragem',
 'Rows and columns · types · keys · missing values · ratios · distributions · sampling',
 'Mostre como a escolha do denominador muda a taxa de entregas.','Show how the choice of denominator changes the delivery rate.',[],['grain','count']],
 ['code','Programação e ferramentas','Programming and tooling',
 'Lógica · estruturas de dados · complexidade · Python · terminal · Git · ambientes · testes unitários',
 'Logic · data structures · complexity · Python · shell · Git · environments · unit tests',
 'Escreva um leitor de arquivos e um teste que detecte a perda de zeros à esquerda.','Write a file reader and a test that detects lost leading zeros.',['data'],['types','python']],
 ['storage','SQL, bancos e armazenamento','SQL, databases and storage',
 'Álgebra relacional · SQL · transações · índices · planos · NoSQL · CSV, JSON e Parquet · armazenamento de objetos',
 'Relational algebra · SQL · transactions · indexes · query plans · NoSQL · CSV, JSON and Parquet · object storage',
 'Explique a cardinalidade de um JOIN e compare duas estratégias de leitura.','Explain join cardinality and compare two read strategies.',['data'],['join','sqlguide']],
 ['modeling','Modelagem e métricas','Modeling and metrics',
 'Requisitos de negócio · granularidade · fatos e dimensões · SCD · métricas aditivas · calendário · camada semântica',
 'Business requirements · grain · facts and dimensions · SCD · additive metrics · calendars · semantic layers',
 'Reconcilie vendas e caixa sem confundir a data do pedido com a data do pagamento.','Reconcile sales with cash flow using order and payment dates correctly.',['storage'],['model','grain']],
 ['ingestion','Ingestão e integração','Ingestion and integration',
 'APIs · arquivos · bancos de origem · mensageria · CDC · contratos de entrada · schema evolution · idempotência',
 'APIs · files · source databases · messaging · CDC · input contracts · schema evolution · idempotency',
 'Reprocesse uma entrega e prove que nenhuma venda entrou duas vezes.','Replay a delivery and prove that no sale was counted twice.',['code','storage'],['replay','events','ingest']],
 ['processing','Processamento e sistemas distribuídos','Processing and distributed systems',
 'CPU, memória, disco e rede · paralelismo · partições · shuffle · skew · batch · streaming · janelas e watermark',
 'CPU, memory, disk and networks · parallelism · partitions · shuffle · skew · batch · streaming · windows and watermarks',
 'Diagnostique uma tarefa lenta e mostre o efeito de receber um evento atrasado.','Diagnose a slow task and demonstrate the effect of a late event.',['code','storage'],['systems','late','spark']],
 ['delivery','Orquestração e entrega de software','Orchestration and software delivery',
 'Dependências · agendamento · retries · backfill · configuração · containers · infraestrutura como código · CI/CD · rollback',
 'Dependencies · scheduling · retries · backfills · configuration · containers · infrastructure as code · CI/CD · rollback',
 'Recupere uma execução interrompida sem repetir a parte já publicada.','Resume a failed run without duplicating published results.',['ingestion'],['repeat','ingest']],
 ['trust','Qualidade e observabilidade','Quality and observability',
 'Contratos de saída · testes · reconciliação · thresholds · drift · SLOs · alertas · incidentes · Data Quality Tax',
 'Output contracts · tests · reconciliation · thresholds · drift · SLOs · alerts · incidents · Data Quality Tax',
 'Diante de uma divergência, decida se publica, isola ou bloqueia e comunique o impacto.','Decide whether to release, isolate or block a discrepancy and explain its impact.',['modeling','ingestion'],['reliability','quality']],
 ['security','Segurança, privacidade e governança','Security, privacy and governance',
 'Classificação · acesso mínimo · segredos · catálogo · lineage · retenção · auditoria · responsabilidade pelo dado',
 'Classification · least privilege · secrets · catalog · lineage · retention · auditing · data ownership',
 'Rastreie uma coluna sensível da origem ao consumo e justifique cada acesso.','Trace a sensitive field from source to consumer and justify each grant.',['data'],[]],
 ['infra','Nuvem, desempenho e FinOps','Cloud, performance and FinOps',
 'Redes e identidade · armazenamento e compute · cache · elasticidade · escalabilidade · custo por execução e por consumidor',
 'Networking and identity · storage and compute · caching · elasticity · scalability · cost per run and per consumer',
 'Compare duas configurações sob a mesma carga, com custo, latência e volume lido.','Compare two configurations under the same load using cost, latency and bytes read.',['processing','security'],['bottleneck']],
 ['arch','Arquitetura de dados e system design','Data architecture and system design',
 'Requisitos · warehouse, lake e lakehouse · domínios · APIs de dados · disponibilidade · consistência · recuperação de desastres',
 'Requirements · warehouses, lakes and lakehouses · domains · data APIs · availability · consistency · disaster recovery',
 'Defenda uma arquitetura e mostre em que cenário a alternativa seria melhor.','Defend a design and explain when the alternative would win.',['delivery','trust','infra'],['architecture']],
 ['product','Produto, comunicação e projeto final','Product thinking, communication and capstone',
 'Descoberta com usuários · critérios de aceite · documentação · revisão por pares · decisão técnica · comunicação de incidentes',
 'User discovery · acceptance criteria · documentation · peer review · decision records · incident communication',
 'Entregue um produto reproduzível com instruções de operação e explique uma limitação a quem usa o dado.','Deliver a reproducible product with a runbook and explain one limitation to its users.',['arch'],[]]
]
function fieldMap(p){
 const jump=k=>'<a href="'+url('map')+'/area-'+k+'">'+fields.find(x=>x[0]===k)[1+lang]+'</a>'
 const where=location.hash.split('/')[3]
 return cta('grade',t('Abrir a grade curricular','Browse the curriculum'))+'<div class="guide"><p>'+t('Comece com os pedidos da Farol. Depois, escolha Python ou SQL para trabalhar com esses dados no navegador. Na quarta área, compare vendas e caixa. Na quinta, recupere uma carga interrompida. Na sexta, descubra quando revisar um painel. Na sétima, orquestre um pipeline. Na oitava, investigue dois pagamentos contestados. Na nona, decida o que compartilhar com uma transportadora. Na décima, compare custos e prazos. Na décima primeira, teste dois desenhos de arquitetura. Na última área, entregue o produto e passe o plantão.','Start with Farol’s orders, then use Python or SQL to work with them in the browser. Compare sales and cash in area four. Recover an interrupted load in area five. In area six, decide when to revise a dashboard. In area seven, orchestrate a pipeline. In area eight, investigate two disputed payments. In area nine, decide what to share with a carrier. In area ten, compare costs and deadlines. Test two architecture designs in area eleven. In the final area, deliver the product and hand it over.')+'</p></div>'+phases.map((stage,i)=>'<section class="phase"><h2>'+stage[lang]+'</h2>'+fields.slice(i*3,i*3+3).map(a=>{
 const dest='area-'+a[0], units=syllabus[a[0]].units
 return '<details id="'+dest+'" '+(where===dest?'open':'')+'><summary>'+a[1+lang]+'</summary><p>'+a[3+lang]+'</p><strong>'+t('Você consegue fazer isso?','Can you do this?')+'</strong><p>'+a[5+lang]+'</p><div>'+t('Antes de começar','Recommended background')+' · '+(a[7].map(jump).join(' + ')||t('Nenhum pré-requisito','No prerequisites'))+'</div><a class="gradeLink" href="'+courseLink(units[0].id)+'">'+(['data','code','storage','modeling','ingestion','processing','delivery','trust','security','infra','arch','product'].includes(a[0])?t('Começar as aulas','Start lessons'):t('Ver roteiro','View outline'))+' · '+(units.length-1)+t(' módulos e projeto',' modules and project')+' →</a><div class="chips">'+(a[8].length?a[8].map(k=>'<a href="'+url(k)+'">'+p[k].title+' ↗</a>').join(''):t('Veja as práticas propostas na grade','See the suggested activities in the curriculum'))+'</div></details>'
 }).join('')+'</section>').join('')
}
