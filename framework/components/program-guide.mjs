import {el,link} from '../dom.mjs'

export function guide(base,t){
  const panel=el('details','reveal',el('summary','',t('Como funciona esta aula?','How does this lesson work?')))
  panel.append(el('p','',t('Reveja o projeto ','Review project '),link('P01',base+'P01'),'. ',
    t('O Python roda só no navegador. A primeira execução carrega cerca de 17 MB. Cada tentativa recebe arquivos novos e até 7 segundos de execução após a inicialização. Use print para mostrar o que descobriu.',
      'Python runs entirely in your browser. The first run loads about 17 MB. Each attempt gets fresh files and up to 7 seconds after startup. Use print to display your results.')),
    el('p','',t('Para testar seu próprio código, desmarque “Verificar resposta” quando essa opção estiver disponível. O terminal do computador e o Git são práticas separadas. O editor aceita a biblioteca padrão disponível no Pyodide e não acessa seus arquivos locais. Não cole senhas nem chaves de acesso. Para sair do editor pelo teclado, pressione Esc e depois Tab.',
      'When “Check answer” is available, clear it to run your own code. The local shell and Git exercises are separate. The editor supports the standard library available in Pyodide and has no access to your local files. Don’t paste passwords or API keys. To leave the editor, press Esc then Tab.')))
  for(const file of ['orders.csv','items.csv']){
    const a=link('↓ '+file,'caso/'+file,'portalLink')
    a.download=file
    panel.append(a)
  }
  const notice=link(t('Licenças','Licenses'),'python/NOTICE.txt','portalLink')
  notice.target='_blank'
  notice.rel='noopener'
  panel.append(notice)
  return panel
}
