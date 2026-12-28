import {el,button,status,feedback} from '../dom.mjs'
export function mount(b,{t,state,report}){
  const out=status(),group=el('fieldset','problem',el('legend','',b.title))
  function show(pass,body){
    feedback(out,pass,body,t)
    report(pass)
  }
  const check=t('Conferir','Check')
  if(b.type==='choice'){
    const options=el('div','options')
    function choose(i){
      state.selected=i
      Array.from(options.children).forEach((child,j)=>child.setAttribute('aria-pressed',String(i===j)))
      show(i===b.correct,b.options[i].feedback)
    }
    b.options.forEach(({label},i)=>options.append(button(label,()=>choose(i))))
    if(state.selected!==undefined)choose(state.selected)
    group.append(options)
  }else if(b.type==='number'){
    const input=el('input'),form=el('form','options')
    input.inputMode='decimal'
    input.setAttribute('aria-label',t('Sua resposta','Your answer'))
    input.value=state.value??''
    input.oninput=()=>{state.value=input.value;out.replaceChildren();report(false)}
    const verify=()=>{
      const v=input.value.trim().replace(',','.')
      const pass=/^-?\d+(\.\d+)?$/.test(v)&&Number(v)===b.expected
      show(pass,pass?b.feedback:b.hint)
    }
    form.onsubmit=e=>{e.preventDefault();verify()}
    form.append(input,button(check,verify,'btn'))
    if(state.passed)verify()
    group.append(form)
  }else{
    const order=state.order??=b.items.map((_,i)=>(i+1)%b.items.length)
    const list=el('ol','moves')
    function draw(){
      list.replaceChildren()
      order.forEach((index,i)=>{
        const row=el('li','',el('span','',b.items[index]))
        for(const d of [-1,1]){
          const target=i+d
          const move=button(d<0?'↑':'↓',()=>{
            order[i]=order[target]
            order[target]=index
            out.replaceChildren()
            report(false)
            draw()
            const buttons=list.children[target].querySelectorAll('button')
            Array.from(buttons).find(b=>!b.disabled).focus()
            out.textContent=t('Posição ','Position ')+(target+1)+' · '+b.items[index]
          })
          move.disabled=target<0||target>=order.length
          move.setAttribute('aria-label',(d<0?t('Subir ','Move up '):t('Descer ','Move down '))+b.items[index])
          row.append(move)
        }
        list.append(row)
      })
    }
    draw()
    const verify=()=>{
      const pass=order.every((v,i)=>v===i)
      show(pass,pass?b.feedback:b.hint)
    }
    if(state.passed)verify()
    group.append(list,button(check,verify,'btn'))
  }
  group.append(out)
  return group
}
