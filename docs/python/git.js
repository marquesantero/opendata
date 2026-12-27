// Comandos ilustrados. Os estados explicam Git sem acesso ao computador do aluno.
const GitLab=Oficina.map(({names},lang)=>{
 const {script:filename,input,errors,branch:feature}=names
 const output=lang?'output':'saida'
 const script=`from pathlib import Path
import sys

file = Path(sys.argv[1])
if file.is_file():
    print(file.resolve())
else:
    print("Error")
`
 const ignore=`.venv/\n.env\n${input}/\n${output}/\n__pycache__/\n`
 function panel(i,state){
 const L=(a,b)=>t(a,b), active=state['git'+i]||0
 const files=['.env',filename,`${output}/${errors}`,'.gitignore','.venv/']
 const ops=[
 [],
 [`git add ${filename} .gitignore`,'git commit -m "Read order file"',L('Editar programa.py','Edit program.py'),'git diff'],
 [`git switch -c ${feature}`,L('Editar programa.py','Edit program.py'),`git add ${filename}`,'git commit -m "Show missing path"','git switch main'],
 [`git merge --ff-only ${feature}`,'git revert --no-edit HEAD','git log --oneline']
 ][i]
 const desc=[
 [],
 [L('A pasta ainda não tem commits. Selecione os dois arquivos que formam a primeira versão.','There are no commits yet. Stage both files for the first version.'),L('O stage agora tem dois arquivos. Se você editar o programa, será preciso adicioná-lo de novo para incluir a edição.','Two files are staged. If you edit the program, stage it again to include that edit.'),L('A versão A ficou salva. Faça uma mudança no editor simulado.','Version A is saved. Make a change in the simulated editor.'),L('Você alterou a cópia de trabalho. O que o Git vai mostrar como diferença?','You changed your working copy. What will Git show?'),L('O sinal − indica o que saiu. O + mostra o que entrou. A versão A ainda contém o texto antigo.','The − line was removed and the + line was added. A still contains the old text.')],
 [L('Começamos novamente com A, sem alterações pendentes.','Start again at A with a clean working copy.'),L('As duas branches ainda apontam para A. Você está em mensagem.','Both branches point to A. You’re on missing-path.'),L('A alteração só existe na cópia de trabalho.','The change only exists in your working copy.'),L('A seleção contém a correção. Falta gravá-la no histórico.','The correction is staged. It is not in history yet.'),L('O commit B está em mensagem. main ainda aponta para A.','B is on missing-path. main still points to A.'),L('A mensagem antiga voltou. B continua acessível em mensagem.','The old warning is back. You can still find B on the missing-path branch.')],
 [L('main está em A. A correção está em B.','main points to A. B holds the fix.'),L('Agora main e mensagem apontam para B. HEAD é o commit atual.','Both branches now point to B. HEAD is the current commit.'),L('O texto voltou ao de A. Confira o histórico.','The text matches A again. Inspect the history.'),L('C desfez B. As três versões continuam no histórico de main.','C undid B. All three versions remain in the history of main.')]
 ][i]
 const changed=i===1?active>=3:i===2?active>=2&&active<5:active===1
 const hasB=i===3||i===2&&active>=4,hasC=i===3&&active>=2,branch=i===2&&active>0&&active<5
 const current=hasC?'C':branch&&hasB||i===3&&active===1?'B':'A'
 const done=active===ops.length
 const right=state.pick1&&state.pick3&&!state.pick0&&!state.pick2&&!state.pick4
 const graph=i===1&&active<2?L('Sem commits','No commits'):['A',...(hasB?['B']:[]),...(hasC?['C']:[])].map(x=>`<span class="${x===current?'here':''}">${x}</span>`).join('<i></i>')
 const start=`<div class="gitlab"><div class="gitHead">${L('Simulação de Git','Git simulation')} <button data-tool="gitReset">${L('Recomeçar','Restart')}</button></div>`
 if(i===0)return start+`<div class="gitFiles">${files.map((name,j)=>`<label><input type="checkbox" data-git-file="${j}" ${state['pick'+j]?'checked':''}>${name}</label>`).join('')}</div>
 <button class="action" data-tool="gitStep">${L('Conferir seleção','Check selection')}</button>
 ${active?`<p class="reason ${right?'yes':'retry'}" role="status">${right?L('É isso. Guarde o programa e as regras. Os outros três arquivos ou caminhos dependem do ambiente de cada pessoa.','Right. Keep the script and the rules. The other three paths are specific to each environment.'):state.pick0?L('.env pode conter credenciais. Retire esse arquivo antes de continuar.','.env can contain credentials. Remove it before proceeding.'):L('Revise o que outra pessoa precisa para recriar o projeto. O ambiente e os resultados podem ser gerados novamente.','Think about what a teammate needs to recreate the project. Dependencies and results can be generated again.')}</p>`:''}</div>`
 return start+`<div class="gitGraph">${graph}<b>${branch?feature:'main'}</b></div>
 <pre class="gitCode">${i===1&&active===4?'<del>− print("Error")</del>\n<ins>+ print("Error", file)</ins>':i===3&&active===3?'C  Revert "Show missing path"\nB  Show missing path\nA  Read order file':filename+'\n\n    '+(changed?'print("Error", file)':'print("Error")')}</pre>
 <p role="status">${desc[active]}</p>
 ${done?'':`<button class="action" data-tool="gitStep">▷ &nbsp;${ops[active]}</button>`}
 </div>`
 }
 function local(i){
 const commands=[
 'git init -b main\ngit status --short',
 `git add ${filename} .gitignore\ngit commit -m "Read order file"\ngit log --oneline`,
 `git switch -c ${feature}\n# `+t('Edite programa.py e salve antes de continuar','Edit program.py and save before continuing')+`\ngit diff\ngit add ${filename}\ngit commit -m "Show missing path"\ngit switch main`,
 `git merge --ff-only ${feature}\ngit revert --no-edit HEAD\ngit log --oneline`
 ]
 return `<details class="deeper"><summary>${t('Repetir no Git do computador','Try this in local Git')}</summary>
 <p>${t('Use uma pasta de exercício vazia, com o Git instalado e seu nome e e-mail de commit já configurados. Baixe os dois arquivos na etapa 1. Execute os quatro blocos em ordem na mesma pasta. Nada precisa ser enviado ao GitHub.','Use a fresh practice folder, with Git installed and your commit name and email configured. Download both files at step 1. Run the four blocks in order from that folder. No GitHub upload is needed.')}</p>
 <div class="downloads"><button data-file="git">↓ ${filename}</button><button data-file="ignore">↓ .gitignore</button></div>
 <p>${t('Na etapa 3, altere','In step 3 change')} <code>print("Error")</code> ${t('para','to')} <code>print("Error", file)</code>. ${t('As letras A, B e C representam os identificadores que o Git gera. Na simulação cada etapa começa com o estado necessário para a tarefa.','A, B and C stand in for actual commit IDs. Each simulation starts in the state needed for that task.')}</p>
 ${commands.map((cmd,j)=>`<pre class="${i===j?'chosen':''}"># ${t("Etapa","Step")} ${j+1}\n${cmd}</pre>`).join('')}</details>`
 }
 return {script,ignore,panel,local}
})

