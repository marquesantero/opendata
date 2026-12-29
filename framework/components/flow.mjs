import {el,button} from '../dom.mjs'
import {stage,selector} from './learning-ui.mjs'
import {replay} from './learning-model.mjs'

export function mount(b,{t,state}){
  const {node,view,controls,summary}=stage(b,t,reset)
  const next=button('',()=>act('advance'),'btn')
  const stop=button(t('Simular queda','Simulate crash'),()=>act('crash'))
  const back=button(t('Voltar um passo','Step back'),()=>act('undo'))
  const actions=el('div','options',next,stop,back)
  node.insertBefore(actions,summary)
  const guide=el('p','benchGuide')
  node.insertBefore(guide,view)
  function reset(){
    state.atomic=false
    state.log=[]
    init()
  }
  function init(){
    controls.replaceChildren(selector(t('Como salvar','How to save'),[['split',t('Total e cursor separados','Separate total and cursor')],['atomic',t('Total e cursor juntos','Commit both together')]],state.atomic?'atomic':'split',v=>{
      state.atomic=v==='atomic'
      state.log=[]
      draw()
    }))
    draw()
  }
  function act(action){
    if(action==='undo')state.log.pop()
    else state.log.push(action)
    draw()
    if(action==='crash'||document.activeElement?.disabled||!node.contains(document.activeElement))(next.disabled?back:next).focus()
  }
  function draw(){
    const {cursor,phase,crashed,writes,total}=replay(b.pages,state.atomic,state.log)
    const done=cursor===b.pages.length
    const repeat=writes.length-new Set(writes).size
    const pending=phase==='read',written=phase==='written'
    guide.textContent=state.atomic?t('Agora a gravação avança o cursor no mesmo passo. Simule uma queda depois de ler e tente de novo.','Saving also advances the cursor in one step. Crash after reading, then retry.'):
      t('Leia uma página, grave o valor e simule uma queda antes de avançar o cursor. Retome até o fim. Trocar o modo reinicia o teste.','Read a page, save its value and crash before advancing the cursor. Resume to the end. Switching modes restarts the test.')
    const source=el('div','packetStrip')
    b.pages.forEach((n,i)=>source.append(el('span',i===cursor?'currentPacket':i<cursor?'pastPacket':'',el('small','',t('Pág. ','Page ')+i),el('b','',n))))
    const tray=(label,value)=>el('div','flowTray',el('span','',label),el('strong','',String(value)))
    const line=el('div','flowLine',tray('Cursor',cursor),tray(t('Em memória','In memory'),pending?b.pages[cursor]:'—'),tray(t('Total salvo','Saved total'),total))
    const formula=el('code','flowMath',writes.length?writes.map(i=>b.pages[i]).join(' + ')+' = '+total:t('Nenhum valor gravado','No values saved'))
    view.replaceChildren(source,line,formula)
    next.disabled=done
    next.textContent=done?t('Fim da coleta','All pages read'):pending?state.atomic?t('Gravar e avançar','Save and advance'):t('Gravar valor','Save value'):
      written?t('Avançar cursor','Advance cursor'):crashed?t('Retomar leitura','Resume reading'):t('Ler página','Read page')
    stop.disabled=phase==='ready'
    back.disabled=!state.log.length
    const expected=b.pages.reduce((a,n)=>a+n,0)
    const details=pending?t('Valor em memória','Value in memory')+' · '+b.pages[cursor]+'. ':''
    summary.textContent=details+(done?t('Fim da coleta. Total esperado ','Finished. Expected total ')+expected+'. ':
      crashed?t('A memória foi apagada. A próxima leitura volta à página ','Memory cleared. The next read returns to page ')+cursor+'. ':
      pending?'':
      written?t('O valor já foi somado. O cursor ainda aponta para essa página. ','Value saved. The cursor still points to this page. '):
      t('Próxima página ','Next page ')+cursor+'. ')+t('Total salvo','Saved total')+' · '+total+'. '+t('Gravações repetidas','Duplicate writes')+' · '+repeat+'.'
  }
  if(state.log)init()
  else reset()
  return node
}
