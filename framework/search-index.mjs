// Shared by the static publisher and browser so accents and partial words match identically.
export const normalize=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'')
export const kinds=t=>({course:t('Curso','Course'),lesson:t('Aula','Lesson'),project:t('Projeto','Project'),lab:t('Laboratório','Lab'),practice:t('Prática extra','Extra practice')})
export const toolNames=t=>({sql:'SQL',python:'Python',logic:t('Lógica','Logic'),algorithm:t('Algoritmos','Algorithms'),collection:t('Coleções','Collections'),desk:t('Conferência','Reconciliation')})
export const terms=(item,course,labels,tools)=>normalize([labels[item.type],item.title,item.body,item.unit,course.title,course.edition,tools[item.tool]].join(' '))
export const bucket=key=>[...key].reduce((n,c)=>(n*31+c.charCodeAt(0))%32,0)
