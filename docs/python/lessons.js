// Exemplos em Python padrão. O texto pode mudar de idioma sem mudar o exercício.
const Oficina=[0,1].map(lang=>{
 const names=lang?{
  invalid:'invalid.csv',corrected:'corrected.csv',batch:'batch.csv',accepted:'accepted.json',
  errors:'errors.json',ordersFile:'orders.json',script:'program.py',test:'test.py',
  branch:'missing-path',input:'input',late:'late',onTime:'on_time',open:'open',canceled:'canceled'
 }:{
  invalid:'falhas.csv',corrected:'corrigido.csv',batch:'lote.csv',accepted:'aceitos.json',
  errors:'erros.json',ordersFile:'pedidos.json',script:'programa.py',test:'teste.py',
  branch:'mensagem',input:'entrada',late:'atrasado',onTime:'pontual',open:'aberto',canceled:'cancelado'
 }
 const {invalid,corrected,batch,accepted,errors,ordersFile,script,input,late,onTime,open,canceled}=names
 const {orders,items}=farolData
 const asCSV=rows=>[Object.keys(rows[0]).join(','),...rows.map(row=>Object.values(row).join(','))].join('\n')+'\n'
 const damaged=orders.map((o,i)=>({...o,...(i===1?{ordered_on:'2026-02-30'}:i===4?{amount:'?'}:{})}))
 const lot=[...orders,orders[0],{...orders[0],order_id:'1009',amount:'?'}]
 const files={
  'orders.csv':asCSV(orders),'items.csv':asCSV(items),[invalid]:asCSV(damaged),
  [batch]:asCSV(lot),[corrected]:asCSV(lot.map(o=>o.order_id==='1004'?{...o,amount:'155.00'}:o))
 }
 const classify=`def status(cancel, due, delivered):
    if cancel == "1":
        return "${canceled}"
    if not delivered:
        return "${open}"
    if delivered <= due:
        return "${onTime}"
    return "${late}"`
 const reader=`import csv

with open("orders.csv", encoding="utf-8", newline="") as f:
    orders = list(csv.DictReader(f))`
 const money=`from decimal import Decimal
import re

def cents(text):
    if not re.fullmatch(r"[0-9]{1,12}(?:[.][0-9]{1,2})?", text):
        raise ValueError("amount")
    return int(Decimal(text) * 100)`
 const validate=`import csv
import json
import sys
from datetime import date
from pathlib import Path
${money}

def parse(row):
    if not row.get("order_id") or not row.get("store_id"):
        raise ValueError("id")
    try:
        date.fromisoformat(row["ordered_on"])
    except (TypeError, ValueError):
        raise ValueError("ordered_on")
    return {"id": row["order_id"], "store": row["store_id"],
            "cents": cents(row.get("amount") or "")}

def validate(path):
    accepted, errors = [], []
    seen = set()
    with open(path, encoding="utf-8", newline="") as f:
        rows = csv.DictReader(f)
        required = {"order_id", "store_id", "ordered_on", "amount"}
        if not required.issubset(rows.fieldnames or []):
            raise ValueError("header")
        for row in rows:
            try:
                item = parse(row)
                if item["id"] in seen:
                    raise ValueError("duplicate")
                seen.add(item["id"])
                accepted.append(item)
            except ValueError as err:
                errors.append({"line": rows.line_num, "reason": str(err)})
    return accepted, errors

def main(path):
    accepted, errors = validate(path)
    for name, data in [("${accepted}", accepted), ("${errors}", errors)]:
        Path(name).write_text(json.dumps(data, indent=2), encoding="utf-8")
    print(len(accepted), len(errors))

if __name__ == "__main__":
    if len(sys.argv) != 2:
        raise SystemExit("python ${script} ${batch}")
    main(sys.argv[1])`
 const classifyCheck=`for args, expected in [
    (("1","2026-02-02",""),"${canceled}"),
    (("0","2026-02-06",""),"${open}"),
    (("0","2026-02-02","2026-02-02"),"${onTime}"),
    (("0","2026-02-04","2026-02-05"),"${late}"),
    (("0","2026-03-01","2026-02-28"),"${onTime}")]:
    assert status(*args)==expected, f"status{args} → {expected}"`
 const checkLot=`import json, pathlib, tempfile
a, e = validate("${batch}")
assert len(a)==8 and len(e)==2, "${batch} → 8 + 2"
assert [x["id"] for x in a]==[str(i) for i in range(1001,1009)], "1001 … 1008"
assert [x["store"] for x in a[:2]]==["007","7"], "007 ≠ 7"
assert [x["cents"] for x in a]==[12000,8000,5000,15000,9000,4000,6000,11000], "cents"
assert e==[{"line":10,"reason":"duplicate"},{"line":11,"reason":"amount"}], "10 → duplicate, 11 → amount"
with tempfile.TemporaryDirectory() as tmp:
    probe=pathlib.Path(tmp)/"probe.csv"
    lines=pathlib.Path("${batch}").read_text().splitlines()
    probe.write_text("\\n".join([lines[0],lines[1].replace("120.00","?"),lines[1],lines[1].replace("120.00","1.00")]))
    ok,bad=validate(probe)
    assert ok==a[:1] and len(bad)==2, "?, 120.00, 1.00 → 12000"
    for price in ["1e2", "12,50", "1234567890123"]:
        row = lines[1].replace("120.00", '"' + price + '"')
        probe.write_text("\\n".join([lines[0], row, lines[1]]))
        ok,bad = validate(probe)
        assert ok==a[:1] and bad==[{"line":2,"reason":"amount"}], price
assert [len(group) for group in validate("${invalid}")]==[6,2], "${invalid} → 6 + 2"`
 const checkFiles=`
expected_files=validate(sys.argv[1])
for name,group in zip(["${accepted}","${errors}"],expected_files):
    assert json.loads(pathlib.Path(name).read_text())==group, name`
 function lessons(){
 const L=s=>s.split('|')[lang]??s
 const step=(label,title,body,code,check,tip,opts={})=>({label:L(label),title:L(title),body:L(body),code,check,tip:L(tip),...opts})
 const dueTest=L('O dia combinado também vale. Confira se usou <=.|Delivery on the due date counts. Check for <=.')
 const first=`book = 70
pencil_case = 50
backpack = 80

total = book + pencil_case + backpack
print(total)`
 const paths=`from pathlib import Path
import sys

path = Path(sys.argv[1])
print(Path.cwd())
print(path.resolve())
if path.is_file():
    print(path.read_text(encoding="utf-8").splitlines()[1])
else:
    print("${L('Arquivo ausente|Missing file')}", path)`
 const scan=`def scan(ids, targets):
    comparisons = 0
    for target in targets:
        for key in ids:
            comparisons += 1
            if key == target:
                break
    return comparisons

ids = [1001, 1002, 1003]
print(scan(ids, [1003, 1001]))`
 const indexed=`def index_by_id(rows):
    index = {}
    for key, store in rows:
        if key in index:
            raise ValueError(key)
        index[key] = store
    return index

print(index_by_id([(1001,"007"), (1002,"7")]))`
 const parseCSV=`import csv
import json
from datetime import date
from pathlib import Path
${money}

valid, errors = [], []
with open("${invalid}", encoding="utf-8", newline="") as f:
    rows = csv.DictReader(f)
    for row in rows:
        field = "ordered_on"
        try:
            date.fromisoformat(row[field])
            field = "amount"
            value = cents(row[field])
        except ValueError:
            errors.append({"line": rows.line_num, "field": field})
            continue
        valid.append({"id": row["order_id"], "cents": value})

Path("${ordersFile}").write_text(json.dumps(valid), encoding="utf-8")
print(len(valid), errors)`
 const storeTest=`def store_code(raw):
    return raw

assert store_code("007") == "007", "007"
assert store_code("7") == "7", "7"
print("OK")`
 
 return [
 [
 step('Caixa|Register','O caixa fechou em R$ 200?|Did the register total $200?',
 'A Ana comprou um livro e um estojo, e o Pedro levou uma mochila. O caixa fechou em R$ 200. Execute o programa para conferir. Se a mochila passasse <b>de R$ 80 para R$ 95</b>, quanto você esperaria ver? Mude o preço e rode de novo.|Ana bought a book and a pencil case. Pedro took home a backpack. Run the program to check the $200 till total. What would you expect if the backpack price went <b>from $80 to $95</b>? Change the price and run it again.',
 first,'assert backpack == 95 and total == 215 and _out.strip()=="215", "95 → 215"',
 'Na linha 3, substitua 80 por 95. O Python lê de cima para baixo e recalcula o total quando você executa.|Replace 80 with 95 on line 3. Python reads from top to bottom and recalculates the total when you run it.',
 {explain:L('O sinal <code>=</code> guarda um valor sob um nome. Chamamos esse nome de <b>variável</b>. Aqui, <code>book</code> é livro, <code>pencil_case</code> é estojo e <code>backpack</code> é mochila. A função <code>print</code> mostra o resultado.|The <code>=</code> sign assigns a value to a name. We call the name a <b>variable</b>. The <code>print</code> function shows the result.'),solution:first.replace('= 80','= 95'),visual:'basket',baseline:'200',baselineText:L('R$ 200, como no caixa. Agora faça a segunda parte. Quanto vai dar com a mochila a R$ 95?|$200, just like the register. Now try the second part. What happens if the backpack costs $95?')}),
 step('Pastas|Folders','Onde o programa procura o arquivo?|Where does Python look for the file?',
 'Pense numa pasta com gavetas. Dentro de <code>farol</code>, a gaveta <code>entrada</code> guarda os pedidos. Descubra a pasta atual com <code>cwd()</code>. Depois troque <code>orders.csv</code> por <code>items.csv</code>.|Think of the project as a filing cabinet. Inside <code>farol</code>, the <code>input</code> folder holds incoming files. Find your working directory with <code>cwd()</code>. Then change <code>orders.csv</code> to <code>items.csv</code>.',
 `from pathlib import Path

print(Path.cwd())
file = Path("${input}") / "orders.csv"
print(file.resolve())
print(file.is_file())`,
 'assert file.name == "items.csv" and file.is_file(), "items.csv"',
 'Mude apenas o nome entre aspas. Em um caminho, a barra liga uma pasta ao nome do arquivo.|Change only the quoted filename. Here the slash joins a folder to a filename.',
 {visual:'folders',explain:L('<code>from … import …</code> traz uma ferramenta pronta. <code>Path</code> representa um caminho. <code>resolve()</code> mostra o endereço completo e <code>is_file()</code> responde com True ou False. As pastas são temporárias.|<code>from … import …</code> brings in a tool. <code>Path</code> represents a path. <code>resolve()</code> shows the full address and <code>is_file()</code> returns True or False. These folders are temporary.')}),
 step('Caminhos|Paths','O mesmo comando funciona em outra pasta?|Will the same command work in another folder?',
 'Um <b>terminal</b> é a janela onde você digita comandos. Em <code>python programa.py entrada/orders.csv</code>, o último trecho é o endereço passado ao programa. Aqui você pode escolher a pasta de partida e esse endereço.|A <b>terminal</b> is a window for typing commands. In <code>python program.py input/orders.csv</code>, the last part tells the program where to look. Try different working folders and paths.',
 paths,'assert path.is_file() and "1001" in _out, str(path)',
 'Se você já está em entrada, pedir entrada/orders.csv faz o programa procurar uma segunda pasta entrada. Tente só orders.csv.|If you are already inside input, asking for input/orders.csv looks for a second input folder. Try orders.csv.',
 {choices:[['/farol',`${input}/orders.csv`],[`/farol/${input}`,`${input}/orders.csv`],[`/farol/${input}`,'orders.csv'],['/farol','missing.csv']],explain:L('<code>sys.argv[1]</code> recebe o primeiro argumento após o nome do programa. <code>if</code> escolhe o caminho a seguir. <code>else</code> cuida do outro caso. No arquivo, <code>splitlines()</code> separa as linhas. A posição 0 é o cabeçalho. A 1 traz o primeiro pedido.|<code>sys.argv[1]</code> gets the first argument after the script name. <code>if</code> chooses one path and <code>else</code> handles the alternative. In the file, <code>splitlines()</code> separates lines. Position 0 is the header. Position 1 is the first order.')}),
 step('Terminal|Terminal','Ajude quem vai rodar o programa amanhã|Help tomorrow’s operator',
 'A mensagem “Erro” não ajuda a localizar o problema. Faça o programa mostrar também o caminho que faltou. Teste com o nome errado e com o arquivo que existe.|“Error” gives the operator little to go on. Include the missing path in the message. Try the wrong filename and then the real one.',
 paths.replace(/print\("[^"]+", path\)/,'print("Error")').replace('print(path.resolve())\n',''),
 `assert ("1001" in _out if path.is_file() else str(path) in _out), path.name`,
 'Passe o texto e a variável path à função print, separados por vírgula.|Pass the message and path to print, separated by a comma.',
 {solution:paths.replace('print(path.resolve())\n',''),choices:[['/farol','missing.csv'],['/farol',`${input}/orders.csv`]],local:true,explain:L('Para levar o programa ao computador, baixe o arquivo .py e abra o roteiro abaixo. Um ambiente virtual mantém as bibliotecas de cada projeto separadas. Os exemplos usam a biblioteca padrão.|To run this on your computer, download the .py file and open the guide below. A virtual environment keeps project libraries separate. These examples use the standard library.')})
 ],


 [
 step('Seleção|Stage','O que vale guardar no histórico?|What belongs in the history?',
 'Uma colega vai ler os mesmos pedidos em outro computador. Que arquivos ela precisa encontrar no histórico para repetir seu trabalho? Inclua o programa e as regras de exclusão. Deixe de fora as credenciais, os resultados da execução e a pasta do ambiente virtual.|A colleague wants to read the same orders on another computer. What will she need from the repository? Include the program and the rules for ignoring files. Leave credentials, generated output and the virtual environment folder out of version control.',
 null,null,'O que sua colega precisa receber para rodar o programa? Confira se a regra de exclusão vai junto. Ignorar um arquivo já rastreado mantém as versões anteriores no histórico.|What does your teammate need to run the program? Check that the ignore rules travel with it. Ignoring a file Git already tracks leaves earlier versions in the history.',
 {explain:L('O Git guarda versões de um projeto. Primeiro você escolhe as alterações com <code>git add</code>. Essa seleção é o <b>stage</b>. As regras em <code>.gitignore</code> ajudam a evitar inclusões acidentais.|Git records versions of a project. Choose changes with <code>git add</code>. That selection is the <b>staging area</b>. Rules in <code>.gitignore</code> help prevent accidental additions.')}),
 step('Versão|Commit','Como voltar a uma versão que funcionava?|How can you return to working code?',
 'Um <b>commit</b> dá um identificador à versão que você preparou. Faça um commit e depois edite o arquivo. Compare o conteúdo salvo com o que está aberto.|A <b>commit</b> gives the staged version an ID. Commit the selection, then edit the file. Compare the saved content with the working copy.',
 null,null,'Faça primeiro o registro da versão que funciona. Depois altere a mensagem.|Record the working version first. Then change the message.',
 {explain:L('Salvar um arquivo no editor muda a cópia de trabalho. O Git só registra uma nova versão quando você faz outro commit. <code>git diff</code> mostra o que mudou desde a última seleção.|Saving in the editor changes the working copy. Git records another version when you commit. <code>git diff</code> compares your working copy with the staged version.')}),
 step('Branch|Branch','E se outra pessoa estiver usando a versão atual?|What if someone still needs the current version?',
 'Uma <b>branch</b> dá um nome a uma linha de trabalho. Abra uma chamada mensagem, melhore o aviso e registre a mudança. Depois volte para main e veja qual texto aparece.|A <b>branch</b> gives a line of work a name. Create one called missing-path, improve the warning and commit it. Then switch to main and inspect the text.',
 null,null,'Antes de integrar, main ainda aponta para a versão A. A mensagem nova está em B.|Before merging, main still points to A. The new message lives in B.',
 {explain:L('A branch aponta para um commit. <code>git switch</code> muda a branch em uso e atualiza os arquivos. Neste exemplo, a cópia está limpa antes de voltar para main.|A branch points at a commit. <code>git switch</code> changes the current branch and updates the files. Our working copy is clean before switching back to main.')}),
 step('Reversão|Revert','A mudança chegou à equipe. E agora?|The change shipped. Now what?',
 'Integre a melhoria em main. Imagine que outro programa procura exatamente a mensagem antiga. Desfaça a alteração preservando o registro do que aconteceu.|Merge the improvement into main. Now imagine a downstream program looks for the exact old message. Undo the change without losing the history.',
 null,null,'Com main em A, o merge avança até B. O revert cria C com o texto de A.|With main at A, merging moves it to B. Reverting creates C with the text of A.',
 {explain:L('<code>merge --ff-only</code> só avança se a sequência for direta. Se main também mudou, pare e compare os históricos. <code>git revert</code> cria um novo commit que desfaz outro. O commit anterior continua disponível.|<code>merge --ff-only</code> requires a straight path. If main has moved independently, inspect both histories first. <code>git revert</code> adds a commit that undoes an earlier change while keeping it in history.')})
 ],
 [
 step('Regra|Rule','O pacote chegou no último dia|The package arrived on its due date',
 'O cliente recebeu o pedido 1001 em 2 de fevereiro, exatamente no último dia do prazo. Qual mensagem ele vai ver se a regra só aceitar entregas anteriores a essa data? Execute o exemplo e ajuste a comparação para incluir o dia combinado.|Order 1001 arrived on February 2, the day it was due. Would a rule that accepts only earlier deliveries mark this order as on time? Run the example and adjust the comparison to include the due date.',
 `due = "2026-02-02"
delivered = "2026-02-02"

if delivered < due:
    print("${onTime}")
else:
    print("${late}")`,
 `assert _out.strip()=="${onTime}", "2026-02-02 = 2026-02-02"`,dueTest,
 {explain:L('Depois de <code>if</code>, o Python avalia uma condição. Os dois pontos abrem o bloco. Os quatro espaços indicam o que pertence a ele. Datas válidas em AAAA-MM-DD têm a mesma ordem no calendário e como texto.|After <code>if</code>, Python evaluates a condition. The colon starts a block. Four spaces show which instructions belong to it. Valid YYYY-MM-DD dates sort the same way as text and calendar dates.')}),
 step('Função|Function','Uma regra que você pode usar oito vezes|One rule you can use eight times',
 'O 1003 não tem data de entrega porque foi cancelado. O 1007 também não tem data, mas continua em aberto. Troque a ordem das duas primeiras verificações para que o cancelamento tenha prioridade.|1003 has no delivery date because it was canceled. 1007 also lacks a date but is open. Swap the first two checks so cancellation takes priority.',
 classify.replace(`    if cancel == "1":\n        return "${canceled}"\n    if not delivered:\n        return "${open}"`,`    if not delivered:\n        return "${open}"\n    if cancel == "1":\n        return "${canceled}"`)+`\n\nprint(status("1", "2026-02-02", ""))`,
 classifyCheck,'return encerra a função. Se o primeiro teste já devolve aberto, o cancelamento nunca é verificado.|return ends the function. If the first check returns open, cancellation is never checked.',
 {solution:classify+'\n\nprint(status("1", "2026-02-02", ""))',explain:L('<code>def</code> dá nome à função. Os nomes entre parênteses recebem os dados de cada pedido. <code>==</code> compara valores. <code>not delivered</code> aqui detecta texto vazio. Os rótulos da Farol são fixos.|<code>def</code> names the function. Parameters receive each order’s data. <code>==</code> compares values. Here <code>not delivered</code> detects an empty string. The four possible results are <code>canceled</code>, <code>open</code>, <code>on_time</code> and <code>late</code>.')}),
 step('Laço|Loop','Como percorrer uma lista de pedidos?|How do you go through a list of orders?',
 'Cada grupo entre parênteses guarda três campos de um pedido. Acrescente o pedido 1004, sem cancelamento, com prazo em 4 de fevereiro e entrega em 5 de fevereiro de 2026.|Each group in parentheses holds three fields from an order. Add 1004, not canceled, due February 4 and delivered February 5, 2026.',
 `${classify}

cases = [
    ("0", "2026-02-02", "2026-02-02"),
    ("1", "2026-02-02", ""),
]
for cancel, due, delivered in cases:
    print(status(cancel, due, delivered))`,
 `assert ("0","2026-02-04","2026-02-05") in cases and "${late}" in _out, "1004 → ${late}"`,
 'Insira ("0", "2026-02-04", "2026-02-05"), antes do colchete de fechamento.|Insert ("0", "2026-02-04", "2026-02-05"), before the closing bracket.',
 {explain:L('Uma <b>lista</b> usa colchetes. O laço <code>for</code> pega um grupo por vez, distribui os três valores entre os nomes e executa o trecho recuado.|A <b>list</b> uses square brackets. A <code>for</code> loop takes one group at a time, assigns its three values to the names and runs the indented block.')}),
 step('Desafio|Challenge','Dá para reproduzir os quatro resultados da Farol?|Can you reproduce Farol’s four outcomes?',
 'Escreva a função <code>status</code> sem consultar o exemplo. A equipe usa os textos cancelado, aberto, pontual e atrasado. A leitura dos oito pedidos já está pronta.|Write <code>status</code> from scratch. Return exactly one of these strings for each order — <code>canceled</code>, <code>open</code>, <code>on_time</code> or <code>late</code>. We supplied the eight-order reader.',
 `def status(cancel, due, delivered):
    pass

${reader}
for row in orders:
    print(row["order_id"], status(row["canceled"],
          row["due_on"], row["delivered_on"]))`,
 classifyCheck,'Siga um pedido cancelado e outro em aberto. Os dois estão sem data de entrega. Qual campo a função precisa consultar para distingui-los antes de comparar as datas?|Trace one canceled order and one open order. Neither has a delivery date. Which field tells them apart before the function compares dates?',
 {solution:classify+`

${reader}
for row in orders:
    print(row["order_id"], status(row["canceled"],
          row["due_on"], row["delivered_on"]))`,explain:L('O trecho pronto transforma cada linha em pares de nome e valor. Confira um cancelado, dois abertos, quatro pontuais e um atrasado. Na próxima aula você vai aprender a procurar um pedido pelo código.|The supplied reader turns rows into name/value pairs. Look for one canceled, two open, four on time and one late. Next you’ll find an order by ID.')})
 ],
 [
 step('Coleções|Collections','Três produtos, quantos pedidos?|Three products, how many orders?',
 'O livro e o estojo passaram juntos pelo caixa. Ao comparar as três formas de guardar os dados, procure onde o código dessa compra se repete. Quando chegar mais um pedido, como a lista vai mudar? Acrescente o código 1003 para conferir.|The book and pencil case were bought together. Compare the three ways to store the data and find where that order ID appears twice. What changes when another order comes in? Add 1003 to the list to check.',
 `ids = [1001, 1001, 1002]
unique = set(ids)
stores = {1001: "007", 1002: "7"}

print(ids)
print(len(unique))
print(stores[1001])`,
 'assert len(ids)==4 and unique=={1001,1002,1003}, "4 → 3"',
 'Na primeira linha, acrescente uma vírgula e 1003 antes de ].|On the first line, add a comma and 1003 before ].',
 {explain:L('A lista mantém a ordem e as repetições. O <b>conjunto</b> criado por set guarda uma ocorrência de cada código. <code>len</code> conta elementos. No <b>dicionário</b>, cada chave aponta para um valor. Aqui 1001 aponta para a loja 007.|The list keeps order and duplicates. A <b>set</b> keeps one copy of each ID. <code>len</code> counts elements. In a <b>dictionary</b>, each key maps to a value. Here 1001 maps to store 007.')}),
 step('Busca|Scan','Quanto trabalho dá procurar um pedido?|How much work does one lookup take?',
 'Para encontrar 1003, olhamos três posições. Para achar 1001, basta uma. Rode e depois procure também o código 9999, que não existe.|Finding 1003 takes three comparisons. Finding 1001 takes one. Run the code, then search for 9999 as well. It does not exist.',
 scan,'assert _out.strip()=="7", "3 + 1 + 3"',
 'Acrescente 9999 ao fim da segunda lista na chamada de scan. Uma busca sem sucesso percorre a lista toda.|Add 9999 to the second list in the call to scan. An unsuccessful search visits every entry.',
 {explain:L('O <code>for</code> de fora escolhe o código procurado. O de dentro percorre os pedidos. <code>+= 1</code> soma uma comparação. <code>break</code> interrompe apenas o laço de dentro quando o código aparece.|The outer <code>for</code> picks a target. The inner loop goes through the orders. <code>+= 1</code> counts a comparison. <code>break</code> stops only the inner loop on a match.')}),
 step('Índice|Index','Vale a pena montar um índice?|Is an index worth building?',
 'Imagine procurar cada pedido uma vez. Compare 10, 100 e 1.000 pedidos, alterando <code>n</code>. Observe separadamente a construção do índice e as consultas.|Look up every order once. Compare 10, 100 and 1,000 orders by changing <code>n</code>. Keep index construction separate from lookups.',
 `${scan.split('\n\nids')[0]}

n = 10
ids = list(range(n))
index = {key: key for key in ids}
print(scan(ids, ids))
print(len(index), sum(key in index for key in ids))`,
 'assert n == 1000 and len(index)==1000 and "500500" in _out, "n = 1000"',
 'Com três pedidos em sequência, a primeira busca examina uma posição, a segunda examina duas e a terceira, três. Repita a conta com <code>n = 1000</code>. Quanto trabalho você faz uma vez só ao montar o índice?|With three orders in sequence, the first lookup checks one position, the second checks two and the third checks three. Try <code>n = 1000</code>. Which part of the work happens just once when you build the index?',
 {explain:L('<code>range(n)</code> produz os números de 0 até n − 1. O dicionário ocupa memória e leva tempo para montar. Uma consulta por chave custa, em média, tempo constante. Contamos operações de alto nível. O tempo em segundos depende da máquina.|<code>range(n)</code> gives numbers from 0 to n − 1. The dictionary takes time and memory to build. A key lookup takes constant time on average. We count high-level operations. Wall time depends on the machine.')}),
 step('Conflito|Conflict','Duas lojas com o mesmo pedido?|Two stores claim the same order?',
 'Em um dicionário, atribuir outro valor à mesma chave apaga o anterior. Faça <code>index_by_id</code> recusar o segundo registro com <code>raise ValueError(key)</code>. O teste já envia um conflito.|Assigning a second value to a dictionary key replaces the first. Make <code>index_by_id</code> reject a duplicate with <code>raise ValueError(key)</code>. The check supplies a conflict.',
 indexed.replace('        if key in index:\n            raise ValueError(key)\n',''),
 `assert index_by_id([(1,"007"),(2,"7")])=={1:"007",2:"7"}
try:
    index_by_id([(1,"007"),(1,"7")])
except ValueError:
    pass
else:
    raise AssertionError("1 → 007, 1 → 7")`,
 'Dentro do for, antes da atribuição, verifique se key já está em index.|Inside the loop, check whether key is already in index before assigning.',
 {solution:indexed,explain:L('<code>raise</code> avisa quem chamou a função que a entrada viola a regra. Na próxima aula vamos registrar o problema e continuar com a linha seguinte.|<code>raise</code> tells the caller the input violates a rule. Next we’ll record the problem and continue with the next row.')})
 ],


 [
 step('Leitura|Read','Por que 007 ainda precisa de aspas?|Why does 007 still need quotes?',
 'O relatório precisa mostrar quanto cada loja vendeu sem confundir 007 com 7. Rode o leitor e compare o resultado com os nomes das colunas na primeira linha do CSV. Acrescente <code>amount</code> à linha que já mostra o pedido e a loja.|The sales report needs to keep 007 and 7 separate. Run the reader and match its output to the column names on the first line of the CSV. Add <code>amount</code> alongside the order ID and store code.',
 `import csv

with open("orders.csv", encoding="utf-8", newline="") as f:
    rows = csv.DictReader(f)
    print(rows.fieldnames)
    for row in rows:
        print(row["order_id"], row["store_id"])`,
 `assert "1001 007 120.00" in _out and "1002 7 80.00" in _out, "1001 007 120.00"`,
 'No último <code>print</code>, confira qual campo fornece o código da loja. Que outro campo da mesma linha guarda o valor da venda?|In the last <code>print</code>, find the field that supplies the store code. Which other field in the same row holds the sale amount?',
 {explain:L('<code>with</code> fecha o arquivo ao fim do bloco. A codificação UTF-8 cuida dos acentos. <code>newline=""</code> deixa o leitor de CSV tratar as quebras de linha. <code>DictReader</code> entrega um dicionário por vez e preserva os valores como texto.|<code>with</code> closes the file after its block. UTF-8 handles accented text. <code>newline=""</code> lets the CSV reader handle line endings. <code>DictReader</code> yields one dictionary at a time and keeps values as strings.')}),
 step('Dinheiro|Money','Para onde foi o último centavo?|Where did the last cent go?',
 'Um real tem 100 centavos. Veja o que acontece com 0,29 ao converter para um número binário com <code>float</code>. Compare com a conta feita a partir do texto original.|One dollar is 100 cents. Convert 0.29 to a binary floating-point number using <code>float</code>. Compare it with a calculation starting from the original text.',
 `from decimal import Decimal

text = "0.29"
print(float(text) * 100)
print(int(float(text) * 100))
print(int(Decimal(text) * 100))`,
 'assert _out.splitlines()[-1]==str(int(Decimal(text)*100)), text',
 'int remove a parte fracionária. Decimal("0.29") preserva o valor decimal exato.|int drops the fractional part. Decimal("0.29") preserves the exact decimal value.',
 {explain:L('Para estes preços, combinamos aceitar apenas valores não negativos com até duas casas. Teste também 12.50. Para rejeitar 12.505 antes de converter, vamos verificar a escrita do preço.|Our rule accepts nonnegative prices with up to two decimal places. Try 12.50 too. We’ll check the format before converting so 12.505 is rejected.')}),
 step('Erros|Errors','Qual preço precisa voltar para a loja?|Which prices need correction?',
 'O caixa só aceita de 1 a 12 dígitos inteiros e, se houver ponto, uma ou duas casas. Experimente um preço negativo e uma vírgula. O que acontece depois da primeira falha?|The register allows 1 to 12 whole digits and an optional decimal point followed by one or two digits. Try a negative price and a comma. What happens after the first error?',
 `${money}

for price in ["12.50", "?", "12.505", "0"]:
    try:
        print(price, cents(price))
    except ValueError as err:
        print(price, err)`,
 `assert cents("0.29")==29 and cents("0")==0
assert cents("12.5")==1250 and cents("999999999999.99")==99999999999999
for bad in ["?", "-1", "NaN", "1.001", "1e2", "12,50", "1234567890123"]:
    try: cents(bad)
    except ValueError: continue
    raise AssertionError(bad)`,
 'Rode o exemplo original. Verifique se os valores com três casas e caracteres inválidos são recusados.|Run the original example. Check that excess precision and invalid characters are rejected.',
 {explain:L('<code>re.fullmatch</code> testa o texto inteiro. <code>[0-9]</code> aceita um dígito. As chaves definem quantas repetições cabem. O padrão <code>[.]</code> exige um ponto. Sem os colchetes, o ponto também aceitaria a vírgula de <code>12,50</code> ou a letra de <code>1e2</code>. O bloco <code>except</code> captura só o erro previsto. A próxima volta do laço ainda acontece.|<code>re.fullmatch</code> checks the whole string. <code>[0-9]</code> matches one digit. Braces specify a repeat count. The pattern <code>[.]</code> matches a literal period. A bare dot would also match the comma in <code>12,50</code> or the letter in <code>1e2</code>. <code>except</code> catches the expected error so the loop continues.')}),
 step('Saída|Output','Duas linhas com defeito. E as outras seis?|Two bad rows. What about the other six?',
 'Abra a prévia de <code>falhas.csv</code>. Há uma data impossível e um preço inválido. Antes de rodar, localize os dois problemas. Depois abra o JSON produzido e verifique os pedidos preservados.|Preview <code>invalid.csv</code>. Find an impossible date and an invalid amount before running. Then open the generated JSON to inspect the surviving orders.',
 parseCSV,
 `assert [r["line"] for r in errors]==[3,6], "3, 6"
assert [r["field"] for r in errors]==["ordered_on","amount"]
assert len(json.loads(Path("${ordersFile}").read_text()))==6, "6"`,
 'A linha 1 é o cabeçalho. A data 30/02 está na linha 3 e o preço inválido na 6.|Line 1 is the header. February 30 is on line 3 and the bad price on line 6.',
 {file:invalid,explain:L('<code>fromisoformat</code> valida a data no calendário. <code>continue</code> pula para o próximo pedido. Com uma linha física por pedido, <code>line_num</code> localiza a falha. <code>json.dumps</code> transforma a lista em texto JSON. Só gravamos o campo e a linha do erro.|<code>fromisoformat</code> checks the calendar. <code>continue</code> skips to the next order. With one physical line per order, <code>line_num</code> identifies the bad line. <code>json.dumps</code> turns a list into JSON text. Error reports contain only field and line.')})
 ],
 [
 step('Falha|Failure','Como descobrir que a loja mudou de código?|How do you catch a changed store code?',
 'O código da loja passou de texto para número e depois voltou a ser texto. Será que voltou com todos os dígitos? Rode o teste e compare o código recebido com o esperado na linha indicada. Corrija a função e mantenha os testes.|A store code went from text to a number and back to text. Did all its digits survive? Run the test and compare the actual code with the expected one on the indicated line. Fix the function and keep the tests intact.',
 storeTest.replace('return raw','return str(int(raw))'),
 'assert store_code("007")=="007" and store_code("0008")=="0008", "007"',
 'Devolva o texto original. Converter para inteiro apaga os zeros à esquerda.|Return the original string. Integer conversion drops leading zeros.',
 {solution:storeTest,explain:L('<code>assert</code> interrompe este teste se a condição for falsa. Uma falha que volta depois de uma mudança é uma <b>regressão</b>. Use validações explícitas nos dados de produção, pois o Python pode desativar assert em modo otimizado.|<code>assert</code> stops a test if a condition is false. A failure reintroduced by a change is a <b>regression</b>. Use explicit production validation because Python can disable assertions in optimized mode.')}),
 step('Unidade|Unit','Quem testa o último dia do prazo?|Who tests the due date?',
 'Um teste unitário chama uma função com entradas conhecidas. Acrescente um teste em que a entrega cai no dia exato. Depois troque <= por < na função, observe a falha e restaure a regra.|A unit test calls a function with known inputs. Add a test for delivery on the due date. Then change <= to < in the function, see the failure and restore the rule.',
 `${classify}

assert status("1","2026-02-02","") == "${canceled}"
assert status("0","2026-02-02","") == "${open}"
print("OK")`,
 classifyCheck+`
import ast
tree=ast.parse(open('${script}').read())
assert any(isinstance(x,ast.Assert) and any(isinstance(v,ast.Call) and len(v.args)==3 and all(isinstance(y,ast.Constant) for y in v.args) and v.args[1].value==v.args[2].value and v.args[2].value for v in ast.walk(x)) for x in ast.walk(tree)), "assert status(…)"`,
 'Use a mesma data para o prazo e para a entrega. Pela regra da loja, esse pedido chegou a tempo? Escreva sua previsão em um <code>assert</code> antes do <code>print</code>.|Use the same date for the deadline and delivery. Under the store’s policy, is that on time? Put your prediction in an <code>assert</code> before the <code>print</code>.',
 {explain:L('Se o teste continuar verde mesmo com a comparação errada, investigue o caso que ficou de fora. A atividade procura um assert que chame status com três valores literais, incluindo as duas datas iguais.|If a broken comparison still passes, look for a missing case. This exercise looks for an assert calling status with three literal arguments, including two identical dates.')}),
 step('Integração|Together','O leitor conserva o código até o fim?|Does the reader preserve the code all the way through?',
 'Agora a verificação passa pelo arquivo, pela leitura e pela saída. Rode duas vezes e veja por que a pasta temporária ajuda a repetir um teste.|Now the check covers file creation, reading and output. Run twice to see how a temporary folder keeps tests repeatable.',
 `import csv, json
from tempfile import TemporaryDirectory
from pathlib import Path

def convert(folder):
    with (folder / "in.csv").open(newline="") as f:
        rows = list(csv.DictReader(f))
    (folder / "out.json").write_text(json.dumps(rows))

with TemporaryDirectory() as tmp:
    folder = Path(tmp)
    (folder / "in.csv").write_text("store_id\\n007\\n7\\n")
    convert(folder)
    result = json.loads((folder / "out.json").read_text())
    assert [r["store_id"] for r in result] == ["007", "7"]
    print(result)
print(folder.exists())`,
 'assert not folder.exists() and result[0]["store_id"]=="007"',
 'O último False mostra que a pasta de teste foi removida ao sair do with.|The final False tells you the temporary folder was removed on leaving the with block.',
 {explain:L('Este é um <b>teste de integração</b>. Se falhar, confira o arquivo de entrada, a transformação e a gravação separadamente. No navegador cada execução também começa em um ambiente novo.|This is an <b>integration test</b>. If it fails, inspect input, transformation and output separately. Each browser run also starts with a fresh environment.')}),
 step('Suíte|Suite','Um comando para rodar os testes|One command to run all tests',
 'As funções iniciadas por <code>test_</code> descrevem casos diferentes. Acrescente um teste para a entrega atrasada. Baixe o programa como programa.py e, se quiser, rode <code>python programa.py</code> no terminal.|Functions starting with <code>test_</code> describe separate cases. Add a late-delivery test. Download program.py and optionally run <code>python program.py</code> in a terminal.',
 `import unittest
${classify}

class DeliveryTest(unittest.TestCase):
    def test_limit(self):
        self.assertEqual(status("0","2026-02-02","2026-02-02"),"${onTime}")

    def test_cancel(self):
        self.assertEqual(status("1","2026-02-02",""),"${canceled}")

suite = unittest.defaultTestLoader.loadTestsFromTestCase(DeliveryTest)
result = unittest.TextTestRunner(verbosity=2).run(suite)`,
 `assert result.testsRun>=3 and result.wasSuccessful(), "3 → OK"
assert "${late}" in open("${script}").read().split("class DeliveryTest")[-1], "${late}"`,
 'Na classe, defina test_late(self) e compare a entrega de 05/02 com o prazo de 04/02. Use o texto atrasado.|In the class, define test_late(self) and compare a Feb 5 delivery with a Feb 4 due date. Use late.',
 {explain:L('A classe agrupa testes. <code>self.assertEqual</code> compara o resultado observado com o esperado. O relatório identifica cada teste pelo nome. Uma suíte verde só cobre os casos escritos.|The class groups tests. <code>self.assertEqual</code> compares actual and expected results. The report names each test. A passing suite only covers the cases you wrote.')})
 ],
 [
 step('Lote|Batch','Posso carregar os dez pedidos?|Can I load all ten orders?',
 'Uma filial reenviou um pedido e informou um preço inválido em outro. Quem atende a filial precisa saber o que corrigir em <code>lote.csv</code>. Examine o arquivo antes de editá-lo. Quais linhas você recusaria? Anote os números e os motivos sem copiar dados pessoais.|A branch resent one order and supplied an invalid price for another. Before editing <code>batch.csv</code>, work out what the branch needs to fix. Which rows would you reject? Record each line number and reason without copying personal data.',
 `import csv

with open("${batch}", encoding="utf-8", newline="") as f:
    for row in csv.DictReader(f):
        print(row["order_id"], row["store_id"], row["amount"])`,
 '', 'Considere o cabeçalho como linha 1. O pedido 1001 aparece de novo e o preço do 1009 é um ponto de interrogação.|Count the header as line 1. Order 1001 repeats and the price of 1009 is a question mark.',
 {file:batch,memo:'review',explain:L('A primeira ocorrência válida de cada pedido fica. Um cancelamento é um estado possível e não invalida o registro. Neste projeto verificamos presença dos IDs, data da compra e preço. O resultado é uma visão reduzida para auditoria.|Keep the first valid occurrence of each order. Cancellation is a legitimate status. This project checks IDs for presence, the order date and the price. The output is a small audit extract.')}),
 step('Validador|Validator','Separe pedidos válidos e erros|Separate valid orders from errors',
 'Complete o bloco marcado em <code>validate</code>. Use um conjunto para guardar os IDs aceitos. Se o ID já apareceu, faça <code>raise ValueError("duplicate")</code>. Grave o ID no conjunto apenas depois de validar os campos.|Complete the marked block in <code>validate</code>. Track accepted IDs in a set. For a repeat, use <code>raise ValueError("duplicate")</code>. Add an ID only after its fields pass validation.',
 validate.replace('                if item["id"] in seen:\n                    raise ValueError("duplicate")\n                seen.add(item["id"])','                # TODO: duplicate'),
 checkLot+checkFiles,'Siga o ID repetido. Em que momento a primeira ocorrência entra em <code>seen</code>? Quando a segunda chegar, ela já deve estar em <code>accepted</code> ou ainda dá tempo de separá-la?|Follow the duplicate ID. When does its first occurrence enter <code>seen</code>? By the time you spot the second one, has it already reached <code>accepted</code>?',
 {solution:validate,choices:[['/farol',batch],['/farol',invalid]],file:batch,shared:true,explain:L('O programa recebe o caminho do arquivo pelo terminal. O bloco <code>if __name__ == &quot;__main__&quot;</code> chama main quando você executa o script. Ao importar validate nos testes, ele fica de fora. O leitor verifica o cabeçalho antes de começar. A saída de erros tem apenas a linha e a regra violada. A conferência também testa uma linha inválida seguida por duas válidas com o mesmo ID.|The program takes a file path. The <code>if __name__ == &quot;__main__&quot;</code> block calls main when you run the file and stays out of the way when tests import validate. The reader checks the header first. Errors contain only the line and failed rule. The checker also tries a bad row followed by two valid rows sharing its ID.')}),
 step('Reenvio|Replay','O que muda se rodar duas vezes?|What changes if you run twice?',
 'O editor trouxe o seu validador da etapa anterior. Desta vez, a conferência chama <code>main</code> duas vezes na mesma pasta e compara os arquivos. Faça o teste com o lote original e depois com a correção.|The editor carries over your previous validator. This check calls <code>main</code> twice in the same directory and compares the files. Try the original batch and then the correction.',
 validate,checkLot+checkFiles+`
import contextlib, io
def outputs():
    return [pathlib.Path(x).read_bytes() for x in ("${accepted}","${errors}")]
before=outputs()
with contextlib.redirect_stdout(io.StringIO()):
    main(sys.argv[1])
assert before==outputs(), "replay"
old=validate("${batch}")[0]
new=validate("${corrected}")[0]
assert [x["id"] for x,y in zip(old,new) if x!=y]==["1004"], "1004"
assert new[3]["cents"]==15500, "15500"`,
 'Se usar append no arquivo, a segunda execução acumula dados. Grave uma nova versão inteira a cada vez.|Appending to the output duplicates data on rerun. Write a complete version each time.',
 {choices:[['/farol',batch],['/farol',corrected]],shared:true,file:batch,explain:L('Essa propriedade é a <b>idempotência</b>. Repetir a mesma entrada produz o mesmo estado final. Com a correção, só o pedido 1004 deve mudar de 15000 para 15500 centavos. Os arquivos desta demonstração são locais e não têm publicação atômica.|This property is <b>idempotence</b>. Repeating an input yields the same final state. With the correction, only order 1004 should change from 15,000 to 15,500 cents. These local demo files are not published atomically.')}),
 step('Entrega|Handoff','Outra pessoa conseguiria rodar seu programa?|Could someone else run your program?',
 'A filial corrigiu só o preço de um pedido e reenviou o arquivo inteiro. Você autorizaria uma nova execução? Escreva a resposta com a evidência, o comando para reproduzir e uma condição que faria você parar.|The branch corrected one price and resent the whole file. Would you approve a rerun? Give the evidence, a reproduction command and one condition that would make you stop.',
 validate,checkLot+checkFiles,'Confira o cabeçalho e os dois arquivos JSON. Registre por que dois registros ficaram de fora e o que mudou para o 1004.|Check the header and both JSON files. Explain the two exclusions and the change to 1004.',
 {shared:true,choices:[['/farol',corrected],['/farol',batch]],memo:'handoff',file:corrected,delivery:true,explain:L('Baixe o programa, os testes e os três CSVs na mesma pasta. Rode <code>python programa.py lote.csv</code> e <code>python teste.py</code>. O teste adicional usa também falhas.csv. A decisão escrita fica para revisão humana.|Save the program, tests and all CSV fixtures together. Run <code>python program.py batch.csv</code> and <code>python test.py</code>. The test also uses invalid.csv. A human reviewer should evaluate your decision.')})
 ]
 ]
 }
 return {lessons,files,names,tests:`from ${lang?'program':'programa'} import validate\n`+checkLot+'\nprint("OK")\n'}
})

