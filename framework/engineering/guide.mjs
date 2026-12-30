export function skillGuide(t,relatedUnit,key,kind){
 const first=['05.01','06.01','07.01','08.01'].includes(key)
 if(!first&&kind!=='python')return ''
 return `<details class="skillGuide"><summary>${t('Antes de começar','Before you start')} · ${kind==='python'?t('Python básico','Basic Python'):t('Python e SQL nos exercícios','Python and SQL for exercises')}</summary>
 <p>${key==='07.01'?t('Comece pelo desenho, mesmo se nunca programou. Os arquivos vêm de','Start with the diagram even if you have never coded. The files come from')+' '+relatedUnit('P05')+'. ':''}${t('Para editar os exemplos, você vai usar variáveis, condições, funções e listas. Se nunca programou, comece por','You will use variables, conditions, functions and lists to edit the examples. New to Python? Start with')} ${relatedUnit('02.01')}.</p>
 <p>${t('Para revisar','For a refresher')} · ${relatedUnit('02.03')} · ${relatedUnit('02.04')} · ${relatedUnit('02.05')} · ${relatedUnit('03.01')}.</p>
 <pre>values = [80, 90]
for value in values:
    print(value)</pre>
 <p>${t('Os colchetes guardam uma lista. A linha com for pega um valor de cada vez. A linha recuada mostra primeiro 80 e depois 90. Nos exercícios, execute o exemplo antes de editá-lo.','Brackets hold a list. The for line takes one value at a time. The indented line prints 80 and then 90. Run the examples before editing them.')}</p>
 <p>${t('Quando aparecer <code>def</code>, você encontrou uma função, um trecho de código que ganha um nome. <code>if</code> testa uma condição e <code>return</code> devolve o resultado. <code>import</code> permite usar código que está em outro arquivo ou biblioteca.','The word <code>def</code> defines a function, a block of code with a name. <code>if</code> checks a condition and <code>return</code> gives back the result. <code>import</code> brings in code from another file or library.')}</p></details>`
}
