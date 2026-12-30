import {el,button,status,feedback} from '../dom.mjs'
import {download} from './lab.mjs'

const script='from pathlib import Path\nimport sys\n\nfile = Path(sys.argv[1])\nif file.is_file():\n    print(file.resolve())\nelse:\n    print("Error")\n'
const original='print("Error")',edited='print("Error", file)'

export function mount(b,{t,state,report}){
  const file=t('programa.py','program.py'),feature=t('mensagem','missing-path')
  const folder=t('saida','output'),errors=t('erros.json','errors.json')
  const ignore='.venv/\n.env\n'+t('entrada','input')+'/\n'+folder+'/\n__pycache__/\n'
  const {phase,frames}=b
  const step=['select','commit','branch','revert'].indexOf(phase)
  const box=el('section','bench gitBench')
  const view=el('div','benchView'),out=status()
  const reset=button(t('Recomeçar','Restart'),()=>{
    state.index=0
    state.files=[]
    state.checked=false
    report(false)
    render()
    reset.focus()
  },'benchReset')
  box.append(el('div','benchHeading',el('h3','',t('Simulação de Git','Git simulation')),reset),view,out,
    el('details','reveal',el('summary','',t('Dica','Hint')),el('p','',b.hint)))
  const guide=el('details','reveal',el('summary','',t('Repetir no Git do computador','Try this in local Git')),
    el('p','',t('Use uma pasta de exercício vazia, com o Git instalado e seu nome e e-mail de commit já configurados. Baixe os dois arquivos na etapa 1. Execute os quatro blocos em ordem na mesma pasta. Nada precisa ser enviado ao GitHub.',
      'Use a fresh practice folder, with Git installed and your commit name and email configured. Download both files at step 1. Run the four blocks in order from that folder. No GitHub upload is needed.')),
    el('div','options',download(file,script),download('.gitignore',ignore)),
    el('p','',t('Confira o nome do arquivo de regras. Se o navegador salvou gitignore sem o ponto inicial, renomeie para .gitignore antes de executar os comandos.',
      'Check the rules file. If your browser saved it as gitignore without the leading dot, rename it to .gitignore before running the commands.')),
    el('p','',t('Na etapa 3, altere ','In step 3 change '),el('code','',original),t(' para ',' to '),el('code','',edited),
      t('. As letras A, B e C representam os identificadores que o Git gera. Na simulação cada etapa começa com o estado necessário para a tarefa.',
        '. A, B and C stand in for actual commit IDs. Each simulation starts in the state needed for that task.')))
  const commands=['git init -b main\ngit status --short',
    'git add '+file+' .gitignore\ngit commit -m "Read order file"\ngit log --oneline',
    'git switch -c '+feature+'\n# '+t('Edite programa.py e salve antes de continuar','Edit program.py and save before continuing')+'\ngit diff\ngit add '+file+'\ngit commit -m "Show missing path"\ngit switch main',
    'git merge --ff-only '+feature+'\ngit revert --no-edit HEAD\ngit log --oneline']
  commands.forEach((cmd,j)=>guide.append(el('pre','tree'+(step===j?' chosen':''),'# '+t('Etapa ','Step ')+(j+1)+'\n'+cmd)))
  box.append(guide)
  state.index??=0
  state.files??=[]
  function selection(){
    const names=['.env',file,folder+'/'+errors,'.gitignore','.venv/']
    const list=el('div','gitFiles')
    names.forEach((name,i)=>{
      const input=el('input')
      Object.assign(input,{type:'checkbox',checked:state.files.includes(i)})
      input.onchange=()=>{
        state.files=input.checked?[...state.files,i]:state.files.filter(n=>n!==i)
        state.checked=false
        out.replaceChildren()
      }
      list.append(el('label','',input,el('code','',name)))
    })
    const show=()=>{
      const ok=state.files.length===2&&state.files.includes(1)&&state.files.includes(3)
      feedback(out,ok,ok?t('Guarde o programa e as regras. Os outros três arquivos ou caminhos dependem do ambiente de cada pessoa.',
        'Keep the script and the rules. The other three paths are specific to each environment.'):
        state.files.includes(0)?t('.env pode conter credenciais. Retire esse arquivo antes de continuar.','.env can contain credentials. Remove it before proceeding.'):
          t('Revise o que outra pessoa precisa para recriar o projeto. O ambiente e os resultados podem ser gerados novamente.','Think about what a teammate needs to recreate the project. Dependencies and results can be generated again.'),t)
      return ok
    }
    view.append(list,button(t('Conferir seleção','Check selection'),()=>{state.checked=true;report(show())},'btn'))
    if(state.checked)show()
  }
  function render(){
    out.replaceChildren()
    view.replaceChildren()
    if(!step)return selection()
    const i=state.index,frame=frames[i]
    const branch=step===2&&i>0&&i<5
    const hasB=step===3||step===2&&i>=4,hasC=step===3&&i>=2
    const changed=step===1?i>=3:step===2?i>=2&&i<5:i===1
    const head=hasC?'C':branch&&hasB||step===3&&i===1?'B':'A'
    const graph=el('div','gitHistory')
    if(step===1&&i<2)graph.append(t('Sem commits','No commits'))
    else for(const name of ['A',...(hasB?['B']:[]),...(hasC?['C']:[])]){
      const label=el('span','',name)
      if(name===head)label.setAttribute('aria-current','true')
      graph.append(label)
    }
    graph.append(el('b','',branch?feature:'main'))
    const code=el('pre','tree')
    if(step===1&&i===4)code.append(el('del','','− '+original),'\n',el('ins','','+ '+edited))
    else code.textContent=step===3&&i===3?'C  Revert "Show missing path"\nB  Show missing path\nA  Read order file':file+'\n\n    '+(changed?edited:original)
    view.append(graph,code,el('p','benchGuide',frame.message))
    if(frame.action)view.append(button(frame.action,()=>{
      state.index++
      render()
      report(!frames[state.index].action)
      ;(view.querySelector('button')??reset).focus({preventScroll:true})
    },'btn'))
  }
  view.setAttribute('aria-live','polite')
  render()
  return box
}
