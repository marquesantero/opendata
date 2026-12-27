// As APIs públicas são consultadas apenas quando o aluno executa o laboratório.
const SqlLab=(()=>{
 const api='https://servicodados.ibge.gov.br/api/v1/localidades/'
 const base='SELECT *\nFROM orders\nORDER BY order_id;'
 const aggregate=`SELECT u.region,
       COUNT(DISTINCT u.uf_id) AS states,
       COUNT(m.city_id) AS localities
FROM uf u
LEFT JOIN municipalities m ON u.uf_id = m.uf_id
GROUP BY u.region
ORDER BY localities DESC, u.region;`
 const starter=aggregate.replace('COUNT(DISTINCT u.uf_id)','COUNT(u.uf_id)')
 // Only display labels change. Keep the two IBGE responses intact.
 const regionNames={Norte:'North',Nordeste:'Northeast','Centro-Oeste':'Central-West',Sudeste:'Southeast',Sul:'South'}
 const regionSQL=Object.entries(regionNames).map(([pt,en])=>`WHEN '${pt}' THEN '${en}'`).join('\n         ')
 const ibgeSQL=en=>`LOAD json;
CREATE OR REPLACE TABLE uf AS
SELECT id AS uf_id, sigla AS uf, nome AS name, ${en?`CASE regiao.nome
         ${regionSQL}
         ELSE regiao.nome END`:'regiao.nome'} AS region
FROM read_json_auto('uf.json');
CREATE OR REPLACE TABLE municipalities AS
SELECT "municipio-id" AS city_id, "municipio-nome" AS name, "UF-id" AS uf_id
FROM read_json_auto('${en?'municipalities':'municipios'}.json');`
 async function fetchIBGE(signal,en,local){
  const read=async path=>{
   const response=await fetch(local?'samples/'+(path.startsWith('estados')?'states':'cities')+'.json':api+path,{credentials:'omit',signal})
   if(!response.ok)throw Error('HTTP '+response.status)
   const rows=await response.json()
   if(!Array.isArray(rows)||!rows.length)throw Error('JSON')
   return rows
  }
  const [states,cities]=await Promise.all([read('estados?orderBy=id'),read('municipios?view=nivelado')])
  const byState=new Map(),names=new Map(),groups=new Map(),ids=new Set()
  for(const {id,regiao} of states){
   if(!regiao?.nome||!Number.isInteger(id)||names.has(id))throw Error('uf')
   const region=en?regionNames[regiao.nome]??regiao.nome:regiao.nome
   names.set(id,region)
   byState.set(id,[states.find(x=>x.id===id).sigla,0])
   if(!groups.has(region))groups.set(region,[region,0,0])
   groups.get(region)[1]++
  }
  for(const city of cities){
   const id=city['municipio-id'],name=names.get(city['UF-id'])
   if(!name||!Number.isInteger(id)||ids.has(id))throw Error('municipio')
   ids.add(id)
   byState.get(city["UF-id"])[1]++
   groups.get(name)[2]++
  }
  return {files:{'uf.json':JSON.stringify(states),[en?'municipalities.json':'municipios.json']:JSON.stringify(cities)},sql:ibgeSQL(en),review:[...byState.values()].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])).slice(0,3),
   expected:[...groups.values()].sort((a,b)=>b[2]-a[2]||a[0].localeCompare(b[0])),
   states:states.length,cities:cities.length}
 }
 async function fileData(file){
  const ext=file.name.split('.').pop().toLowerCase()
  const reader={parquet:"LOAD parquet;\n",json:"LOAD json;\n",csv:""}
  if(!Object.hasOwn(reader,ext)||file.size>16*1024*1024||!file.size)throw Error('file')
  const name='input.'+ext
  const sql=reader[ext]+`CREATE OR REPLACE TABLE imported AS
SELECT * FROM read_${ext==='json'?'json_auto':ext}('${name}');`
  return {sql,files:{[name]:new Uint8Array(await file.arrayBuffer())}}
 }
 const worldSQL=`LOAD json;
CREATE OR REPLACE TABLE economies AS
SELECT iso2Code AS code, name, region.id AS region_id,
       trim(region.value) AS region
FROM read_json_auto('economies.json');
CREATE OR REPLACE TABLE population AS
SELECT country.id AS code, date AS period, value AS people
FROM read_json_auto('population.json');`
 const worldAnswer=`SELECT e.region, COUNT(p.people) AS observations,
       SUM(p.people) AS people
FROM population p
JOIN economies e ON p.code = e.code
WHERE e.region_id <> 'NA'
GROUP BY e.region
ORDER BY people DESC, e.region;`
 async function fetchWorld(signal,local){
  const read=async path=>{
   const response=await fetch(local?'samples/'+(path.startsWith('country/all')?'population':'country')+'.json':'https://api.worldbank.org/v2/'+path,{credentials:'omit',signal})
   if(!response.ok)throw Error('HTTP '+response.status)
   const [meta,rows]=await response.json()
   if(!rows?.length||+meta.pages!==1||rows.length!==+meta.total)throw Error('incomplete')
   return rows
  }
  const [economies,pop]=await Promise.all([read('country?format=json&per_page=400'),read('country/all/indicator/SP.POP.TOTL?date=2023&format=json&per_page=400')])
  const keys=new Map(economies.map(r=>[r.iso2Code,r.region]))
  const groups=new Map(),ids=new Set()
  if(keys.size!==economies.length)throw Error('key')
  for(const {date,country,value} of pop){
   const region=keys.get(country.id)
   if(date!=='2023'||!region?.id||ids.has(country.id))throw Error('country')
   ids.add(country.id)
   if(region.id==='NA')continue
   const name=region.value.trim()
   if(!groups.has(name))groups.set(name,[name,0,0])
   if(value==null)continue
   if(!Number.isSafeInteger(value))throw Error('population')
   groups.get(name)[1]++
   groups.get(name)[2]+=value
  }
  const published=pop.find(x=>x.country.value==='World')?.value
  if(!Number.isSafeInteger(published))throw Error('World')
  const parts=[...groups.values()].reduce((sum,g)=>sum+g[2],0)
  return {review:[[parts,published,published-parts]],files:{'economies.json':JSON.stringify(economies),'population.json':JSON.stringify(pop)},sql:worldSQL,
   expected:[...groups.values()].sort((a,b)=>b[2]-a[2]||a[0].localeCompare(b[0])),cities:pop.length,states:economies.length}
 }
 function lesson(mode){
  if(mode==='lab')return {title:t('Laboratório livre','SQL playground'),task:t('Escreva sua consulta ou traga um arquivo. Crie uma tabela na sessão A e consulte-a na B. O banco mantém as mudanças até você sair deste laboratório, interromper a execução ou reiniciar a base.','Write a query or bring a file. Create a table in session A and read it from B. Changes last until you leave this lab, stop a query or reset the database.'),sql:base}
  if(mode==='world')return {title:t('Quantas vezes o mundo entrou na soma?','How many times did we count the world?'),
   task:t('O Banco Mundial entrega a população de 2023 por economia e também por grupos. Execute a consulta. Onde aparece a linha <b>Aggregates</b>? Tente retirar os grupos sem excluir nenhuma região geográfica.','The World Bank returns 2023 population figures for individual economies and for groups. Run the query. Find <b>Aggregates</b> in the results. How can you remove the groups while keeping every geographic region?'),
   sql:worldAnswer.replace("WHERE e.region_id <> 'NA'\n",''),answer:worldAnswer,loader:fetchWorld,loadSQL:worldSQL,
   tip:t('Antes de GROUP BY, filtre region_id. O código NA identifica os agregados neste cadastro. Use aspas simples.','Filter region_id before GROUP BY. The code NA marks aggregates in this dataset. Use single quotes.'),
   why:t('O código de duas posições une as fontes. Em <code>economies</code>, procure a linha World e confira <code>region_id</code>. Um mesmo país participa do total mundial e de vários grupos. Conte observações com valor e some apenas as economias individuais.','The two-character code links both sources. Find World in <code>economies</code> and inspect <code>region_id</code>. A country can appear in the world total and in several groups. Count observations with a value and add up individual economies only.'),
   inspect:"SELECT code, name, region_id, region FROM economies\nWHERE name IN ('World', 'Brazil', 'Canada') ORDER BY name;",
   link:'https://data.worldbank.org/indicator/SP.POP.TOTL',credit:'World Bank · World Development Indicators · SP.POP.TOTL · 2023'}
  const en=!!lang
  return {title:t('Por que o Brasil ganhou tantas UFs?','How did Brazil get so many states?'),
   task:t('O IBGE publica uma lista de unidades da Federação (UFs) e outra de municípios. O relatório precisa mostrar, por região, quantas UFs e quantos registros municipais vieram da API. Rode a consulta. Como duas contagens diferentes ficaram iguais?', 'IBGE, Brazil’s statistics agency, publishes lists of federal units (states and the Federal District) and municipalities. Count both by region. Run the query. Why did two different counts come out the same?'),
   sql:starter,answer:aggregate,loader:(signal,local)=>fetchIBGE(signal,en,local),loadSQL:ibgeSQL(en),
   tip:t('Em COUNT(u.uf_id), conte cada código uma única vez com DISTINCT.','Count each code once using DISTINCT inside COUNT(u.uf_id).'),
   why:t('Uma UF aparece em várias linhas depois do JOIN. Use o código, pois o nome de uma localidade pode se repetir em outra UF. Confira as duas somas com os tamanhos das listas que você recebeu.','A federal unit appears on several rows after the join. Use its code since locality names can repeat across states. Reconcile both totals with the source counts.'),
   inspect:"SELECT u.uf, u.uf_id, m.name FROM uf u\nJOIN municipalities m ON u.uf_id = m.uf_id\nWHERE u.uf = 'CE' ORDER BY m.name LIMIT 5;",
   link:'https://servicodados.ibge.gov.br/api/docs/localidades',credit:t('IBGE · API de Localidades · v1','IBGE · Locations API · v1')}
 }
 function series(mode){
  const main=lesson(mode),world=mode==='world'
  const shared={link:main.link,loader:main.loader,loadSQL:main.loadSQL,credit:main.credit}
  const counts=world?`SELECT
  (SELECT COUNT(*) FROM economies) AS directory,
  (SELECT COUNT(*) FROM population) AS observations;`:`SELECT
  (SELECT COUNT(*) FROM uf) AS states,
  (SELECT COUNT(*) FROM municipalities) AS localities;`
  const keys=world?`SELECT COUNT(*) AS rows_after_join,
       COUNT(e.code) AS matched
FROM population p
LEFT JOIN economies e ON p.code = e.code;`:`SELECT COUNT(*) AS rows_after_join,
       COUNT(u.uf_id) AS matched
FROM municipalities m
LEFT JOIN uf u ON m.uf_id = u.uf_id;`
  const audit=world?`WITH totals AS (
  SELECT SUM(p.people) FILTER (WHERE e.region_id <> 'NA') AS parts,
         MAX(p.people) FILTER (WHERE e.name = 'World') AS published
  FROM population p JOIN economies e ON p.code = e.code
)
SELECT parts, published, published - parts AS gap
FROM totals;`:`SELECT u.uf, COUNT(m.city_id) AS localities
FROM uf u LEFT JOIN municipalities m ON m.uf_id = u.uf_id
GROUP BY u.uf
ORDER BY localities DESC, u.uf
LIMIT 3;`
  return [
   {...shared,label:t('Fontes','Sources'),title:world?t('Quantos lugares têm uma observação em 2023?','How many places have a record for 2023?'):t('Quantas linhas chegaram do IBGE?','How many rows did IBGE send?'),
    task:world?t('Você vai preparar uma tabela de população por região. Primeiro, compare o tamanho do cadastro do Banco Mundial com o número de registros da série de 2023. Execute as duas contagens e anote a diferença.','You need a population table by region. First compare the size of the World Bank directory with the number of records in its 2023 series. Run the counts and note the difference.'):t('Uma equipe quer planejar entregas por região. Vamos usar as listas do IBGE de unidades da Federação (UFs) e municípios. Execute a consulta para contar quantas linhas há em cada lista.','A team is planning deliveries across Brazil. Use two lists from IBGE, Brazil’s statistics agency. Count the federal units (states and the Federal District) and the municipal records separately.'),
    sql:counts,tip:t('Cada SELECT entre parênteses devolve um só número. Compare os dois números com o cabeçalho da fonte.','Each SELECT in parentheses returns one number. Compare both numbers with the source header.'),
    why:world?t('O cadastro inclui grupos de economias. Uma linha da série pode ser um país ou um grupo inteiro. Uma diferença entre as contagens ainda não prova que houve perda de dados.','The directory includes groups of economies. One observation can represent a country or an entire group. Different counts alone do not prove that data is missing.'):t('Uma UF pode reunir centenas de municípios. Aqui estamos contando os registros da API. Antes de usar o resultado em um relatório oficial, confira como a fonte classifica cada localidade.','A federal unit can contain hundreds of municipalities. Here we count API records. Check how the source classifies each locality before using the count in an official report.')},
   {...shared,label:t('Chaves','Keys'),title:t('Algum registro ficou sem par?','Did any records go unmatched?'),
    task:world?t('Preserve todas as observações. Conte as linhas após o JOIN e quantas encontraram o código no cadastro. Compare com o segundo número da etapa anterior.','Keep all observations. Count rows after the join and how many found a directory code. Compare both with the second number from step one.'):t('Mantenha todos os municípios à esquerda. Conte quantas linhas sobraram depois do JOIN e quantas encontraram uma UF. Confira se o total de municípios mudou.','Keep all municipalities on the left. Count rows after the join and how many matched a federal unit. Check whether the municipal count changed.'),
    sql:keys,tip:t('COUNT(*) inclui linhas sem par. COUNT da chave à direita só conta as correspondências.','COUNT(*) includes unmatched rows. Counting the right-hand key counts matches only.'),
    why:world?t('Usamos o código de duas posições. Alguns grupos não têm o código de três letras preenchido. Confira se toda observação encontra um único registro antes de somar.','We use the two-character code. Some groups have no three-letter code. Check that each observation finds a single record before adding anything.'):t('Se o JOIN aumentar o total, procure chaves repetidas à direita. Se a contagem de pares for menor, filtre WHERE u.uf_id IS NULL para investigar.','If the join increases the count, check for duplicate keys on the right. If there are fewer matches, try WHERE u.uf_id IS NULL to investigate.')},
   {...main,label:t('Relatório','Report')},
   {...shared,label:t('Revisão','Review'),title:world?t('A soma bate com a linha World?','Does the sum agree with the World row?'):t('Onde estão as maiores listas?','Which states have the most records?'),
    task:world?t('Compare a soma das economias individuais com o total mundial publicado. Mostre os dois valores e, na terceira coluna, o publicado menos a soma.','Compare the sum for individual economies to the published world total. Return both figures followed by the published figure minus the sum.'):t('Mostre a sigla e a quantidade de registros municipais das três UFs com mais registros. Em caso de empate, use a sigla em ordem alfabética.','Return the code and municipal count for the three federal units with the most records. Break ties alphabetically by code.'),
    sql:world?audit.replace(', published - parts AS gap',''):audit.replace('ORDER BY localities DESC, u.uf\nLIMIT 3','ORDER BY u.uf'),answer:audit,
    tip:world?t('Use os nomes da CTE na última linha de SELECT para subtrair parts de published.','Use the CTE column names in the final SELECT to subtract parts from published.'):t('Ordene por localities DESC, u.uf e limite o resultado a três linhas.','Sort by localities DESC, u.uf and limit the result to three rows.'),
    why:world?t('Uma diferença pode persistir mesmo com as chaves corretas. Antes de publicar, confira a cobertura e a metodologia do indicador. Registre o ano, a data da coleta e qual definição usou.','A gap may remain even when every key matches. Check coverage and indicator methodology before publication. Record the year, retrieval date and definition used.'):t('Uma lista mais longa não mede a demanda por entregas. Que dados sobre clientes e pedidos você procuraria antes de recomendar um novo centro de distribuição?','A longer list does not measure demand for deliveries. What customer and order data would you want before recommending a distribution center?'),memo:mode+'-brief'}
  ]
 }
 return {lesson,fileData,series}
})()
