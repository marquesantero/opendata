import {el,button} from '../dom.mjs'

// The file is the same UTF-8 input written by the Python fixture.
export function fileView(t){
  const pane=el('div','fileView'),tabs=el('div','options'),raw=el('pre','programData'),caption=el('small')
  let mode=0,text=''
  caption.setAttribute('role','status')
  const labels=[t('Texto','Text'),t('Quebras de linha','Line endings'),t('Bytes em UTF-8','UTF-8 bytes')]
  function render(){
    const bytes=new TextEncoder().encode(text)
    const endings=text.replace(/\r\n|\n|\r/g,m=>'  ⟨'+(m==='\r\n'?'CRLF':m==='\n'?'LF':'CR')+'⟩\n')
    raw.textContent=text?[text,endings,bytes.join(' ')][mode]:t('Arquivo vazio','Empty file')
    caption.textContent=[...text].length+t(' pontos de código · ',' code points · ')+bytes.length+' bytes'
    Array.from(tabs.children,(tab,i)=>tab.setAttribute('aria-pressed',String(mode===i)))
  }
  labels.forEach((label,i)=>tabs.append(button(label,()=>{mode=i;render()})))
  pane.append(tabs,raw,caption)
  return {pane,show(value){text=value;render()}}
}

export function readingLog(t,values,limit,row){
  const box=el('div','readingLog'),strip=el('div','readStrip')
  const current=el('strong'),note=el('span'),slider=el('input')
  slider.type='range'
  slider.min=0
  slider.max=row.reads
  slider.disabled=!row.reads
  slider.setAttribute('aria-label',t('Rever registros lidos','Replay records read'))
  function draw(n){
    const accepted=values.slice(0,n).filter(x=>x>0)
    strip.replaceChildren()
    values.forEach((value,i)=>{
      const mark=i>=n?'·':value>0?'✓':'×'
      strip.append(el('span',i>=n?'pending':value>0?'taken':'',mark+' '+value))
    })
    current.textContent=t('Lidos','Read')+' '+n+' / '+values.length+'  ·  '+t('Vendas','Sales')+' '+accepted.length+' / '+limit
    slider.value=n
    slider.setAttribute('aria-valuetext',current.textContent)
    note.textContent=t('✓ venda   × ignorado   · ainda sem leitura','✓ sale   × skipped   · unread')
  }
  slider.oninput=()=>draw(+slider.value)
  draw(row.reads)
  box.append(current,strip,slider,note)
  if(row.error==='ReadAhead')box.append(el('strong','',t('Pedido extra de leitura na posição ','Extra read requested at position ')+(row.reads+1)))
  return box
}
