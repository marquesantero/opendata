// Only for reviewed simulator templates. The course files cannot supply markup.
// Values from editors and uploaded files must enter as text nodes.
export function template(markup){
  const doc=new DOMParser().parseFromString(markup,'text/html')
  if(doc.querySelector('script,object,embed,iframe,base,link,style,meta,form,foreignObject'))throw Error('Unexpected simulator element')
  for(const node of doc.body.querySelectorAll('*')){
    for(const {name,value} of node.attributes){
      if(/^on|^(src|srcdoc|action|formaction|srcset|xlink:href)$/i.test(name))throw Error('Unexpected simulator attribute')
      if(name==='href'&&!['http:','https:'].includes(new URL(value,location.href).protocol))throw Error('Unexpected simulator link')
    }
  }
  const fragment=document.createDocumentFragment()
  fragment.append(...doc.body.childNodes)
  return fragment
}
