import {el,link} from './dom.mjs'

const repo='https://github.com/marquesantero/opendata'
const license=repo+'/blob/main/LICENSE'
const github='https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement'

export function legalPage(topic,t,sandbox){
  const page=el('article','legalPage')
  const add=(pt,en)=>page.append(el('p','',t(pt,en)))
  const title=(pt,en)=>page.append(el('h2','',t(pt,en)))
  const refs=(...items)=>{
    const list=el('ul')
    for(const [label,url] of items)list.append(el('li','',link(label,url)))
    page.append(list)
  }
  const heading=topic==='terms'?t('Termos de uso','Terms of use'):topic==='privacy'?t('Privacidade','Privacy'):t('Licenças','Licenses')
  page.append(el('h1','',heading),el('small','',t('Atualizado em 29 de dezembro de 2026','Updated December 29, 2026')))
  if(topic==='terms'){
    add('O Open Data oferece cursos e atividades gratuitas de programação e dados. Você pode estudar como visitante, sem criar uma conta.','Open Data offers free courses and exercises in programming and data. You can study as a guest without creating an account.')
    title('Ao fazer uma atividade','When working on an exercise')
    add('Use os exemplos da aula ou dados fictícios. Evite arquivos com informações pessoais, senhas, chaves de acesso ou dados confidenciais. Guarde uma cópia do seu trabalho antes de sair.','Use the lesson examples or fictional data. Keep personal information, passwords, access keys and confidential records out of exercises. Save a copy of your work before you leave.')
    add('Antes de rodar um exemplo fora do navegador, confira quais arquivos e recursos ele pode criar ou alterar. Use um ambiente de teste. Serviços externos podem ter custos e condições próprias.','Before you run an example outside your browser, check which files and resources it can create or change. Use a test environment. External services may have their own fees and terms.')
    title('Compartilhar e contribuir','Sharing and contributing')
    add('Você pode compartilhar os links das aulas. Para copiar ou adaptar materiais e código, confira as licenças de cada parte.','You can share lesson links. Before copying or adapting materials and code, check which license applies to each part.')
    add('Encontrou um erro? Informe a aula, a etapa e o que aconteceu. Os relatos no GitHub são públicos. Remova dados pessoais e use o canal privado para falhas de segurança.','Found an error? Include the lesson, step and what happened. GitHub issues are public. Remove personal details and use the private channel for security reports.')
    refs([t('Relatar um problema na aula','Report a lesson issue'),repo+'/issues/new?template=report.md'],
      [t('Como contribuir','How to contribute'),repo+'/blob/main/CONTRIBUTING.md'],
      [t('Relatar uma falha de segurança em privado','Report a security issue privately'),repo+'/security/advisories/new'])
  }else if(topic==='privacy'){
    title('O que fica no navegador','What stays in your browser')
    add('No portal público, você estuda sem login. O Open Data não cria um histórico de aulas para visitantes. Rascunhos podem desaparecer quando você recarrega ou fecha a aba. Baixe os arquivos que quiser guardar.','The public site works without sign-in. Open Data keeps no lesson history for guests. Drafts may disappear if you reload or close the tab. Download any files you want to keep.')
    add('O navegador pode guardar o tema escolhido e arquivos que executam Python e SQL. Isso evita novos downloads. Para remover essas cópias, limpe os dados do site nas configurações do navegador. Essa ação também pode apagar outras preferências e rascunhos.','Your browser can remember your theme and cache files that run Python and SQL to avoid repeated downloads. To remove them, clear site data in your browser settings. This may also erase other preferences and drafts.')
    if(sandbox)add('Na prévia local, perfis fictícios salvam progresso e rascunhos neste navegador. Outras pessoas que usam o mesmo navegador podem abrir esses perfis.','In the local preview, test profiles save progress and drafts in this browser. Other people using the same browser can open those profiles.')
    title('Quando há uma conexão externa','When your browser connects to other services')
    add('Os exercícios processam os arquivos que você escolhe no navegador. Se você consultar o IBGE ou o Banco Mundial, o serviço recebe seu endereço IP e a consulta. Para praticar sem chamar essas APIs, use as amostras fornecidas.','Exercises process the files you select in your browser. If you query IBGE or the World Bank, the service receives your IP address and query. Use the provided samples to practice without contacting those APIs.')
    add('A hospedagem recebe dados técnicos da conexão, como o endereço IP. O domínio da Intentus usa Firebase Hosting. A versão em github.io usa GitHub Pages. Ao abrir um link externo, você passa a navegar sob as regras daquele serviço.','The hosting provider receives connection details such as your IP address. The Intentus domain uses Firebase Hosting. The github.io version uses GitHub Pages. When you follow an external link, that service’s privacy rules apply.')
    refs([t('Privacidade no Firebase','Firebase privacy'), 'https://firebase.google.com/support/privacy'],
      [t('Privacidade no GitHub','GitHub privacy'),github])
  }else{
    title('Aulas e materiais','Lessons and materials')
    add('Os textos, exercícios, ilustrações, dados sintéticos e guias originais usam a licença CC BY-NC-SA 4.0. Você pode compartilhar e adaptar esse conteúdo para fins não comerciais. Dê crédito aos colaboradores do Open Data, inclua links para a fonte e a licença, indique as mudanças e distribua as adaptações sob a mesma licença.','Original lessons, exercises, illustrations, synthetic data and guides use CC BY-NC-SA 4.0. You may share and adapt these materials for noncommercial purposes. Credit the Open Data contributors, link to the source and license, describe your changes and share adaptations under the same license.')
    refs([t('Conheça a licença CC BY-NC-SA 4.0','Read about CC BY-NC-SA 4.0'),'https://creativecommons.org/licenses/by-nc-sa/4.0/'+t('deed.pt-br','')])
    title('Código e exemplos','Software and code examples')
    add('O software original e os exemplos de código usam a licença MIT, que permite uso comercial. Mantenha o aviso de direitos autorais e o texto da licença nas cópias e nas partes substanciais do software.','The original software and code examples use the MIT license, which permits commercial use. Include the copyright and permission notices in copies and substantial portions of the software.')
    refs([t('Licenças do projeto e texto da MIT','Project licenses and full MIT text'),license])
    title('Materiais de terceiros','Third-party materials')
    add('Fontes, bibliotecas, cursos externos e dados de APIs seguem os termos de seus respectivos autores e fornecedores.','Fonts, software libraries, external courses and API data follow their authors’ and providers’ terms.')
    refs(...[['DM Sans','docs/assets/dm-sans-LICENSE.txt'],['Space Grotesk','docs/assets/space-grotesk-LICENSE.txt'],['DuckDB','tools/sql-web/duckdb-LICENSE.txt'],['DuckDB-Wasm','tools/sql-web/duckdb-wasm-LICENSE.txt'],['CPython','tools/python-web/licenses/cpython.txt'],['Pyodide','tools/python-web/licenses/pyodide.txt']].map(([name,path])=>[name,repo+'/blob/main/'+path]))
  }
  return page
}
