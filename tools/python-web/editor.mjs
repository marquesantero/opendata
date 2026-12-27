import {EditorView,lineNumbers,highlightActiveLine,highlightActiveLineGutter,keymap,drawSelection} from '@codemirror/view'
import {EditorState} from '@codemirror/state'
import {history,defaultKeymap,historyKeymap,indentWithTab} from '@codemirror/commands'
import {HighlightStyle,syntaxHighlighting,bracketMatching,indentUnit} from '@codemirror/language'
import {python} from '@codemirror/lang-python'
import {tags} from '@lezer/highlight'
const colors=HighlightStyle.define([
  {tag:tags.keyword,color:'var(--keyword)',fontWeight:'bold'},
  {tag:tags.string,color:'var(--string)'},
  {tag:[tags.number,tags.bool,tags.null],color:'var(--num)'},
  {tag:tags.comment,color:'var(--sub)',fontStyle:'italic'},
  {tag:[tags.function(tags.variableName),tags.standard(tags.variableName)],color:'var(--accent)'}
])
window.createPythonEditor=(parent,doc,title,change,run)=>{
 const view=new EditorView({parent,doc,extensions:[
  EditorView.contentAttributes.of({'aria-label':title,spellcheck:'false',autocapitalize:'off',autocorrect:'off'}),
  lineNumbers(),highlightActiveLine(),highlightActiveLineGutter(),drawSelection(),
  history(),python(),syntaxHighlighting(colors),bracketMatching(),indentUnit.of('    '),EditorState.tabSize.of(4),
  keymap.of([{key:'Mod-Enter',run:()=>{run();return true}},indentWithTab,...defaultKeymap,...historyKeymap]),
  EditorView.updateListener.of(u=>{if(u.docChanged)change(u.state.doc.toString())})
 ]})
 return {destroy:()=>view.destroy(),replace:s=>view.dispatch({changes:{from:0,to:view.state.doc.length,insert:s},selection:{anchor:0},scrollIntoView:true}),
  line:n=>{if(n>0&&n<=view.state.doc.lines){view.focus();view.dispatch({selection:{anchor:view.state.doc.line(n).from},scrollIntoView:true})}}}
}

