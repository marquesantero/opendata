// Cada execução recebe um interpretador e um sistema de arquivos novos.
const jsURL = source => URL.createObjectURL(new Blob([source], { type:'text/javascript' }))
const bytes = base64 => Uint8Array.from(atob(base64), x=>x.charCodeAt(0))
self.onmessage = async ({data:{runtime}})=>{
  const task=new Promise(resolve=>{self.onmessage=e=>{self.onmessage=null;resolve(e.data)}})
  try {
    const [{loadPyodide},{default:createPyodideModule}]=await Promise.all([
      import(jsURL(runtime.loader)),import(jsURL(runtime.asm))
    ])
    const local='https://python.invalid/'
    // O carregador pede só os dois binários locais, inclusive em file://.
    self.fetch=async url=>{
      const path=String(url.url||url)
      if(path===local+'pyodide.asm.wasm')return new Response(bytes(runtime.wasm),{headers:{'Content-Type':'application/wasm'}})
      if(path===local+'python_stdlib.zip')return new Response(bytes(runtime.stdlib))
      throw Error('Offline')
    }
    const py=await loadPyodide({indexURL:local,createPyodideModule,lockFileContents:runtime.lock,stdin:()=>null})
    const {files,source,checks,args,cwd}=await task
    const fs=py.FS
    fs.mkdirTree('/farol/entrada')
    fs.chdir('/farol')
    for(const [name,text] of Object.entries(files)){
      fs.writeFile(name,text)
      fs.writeFile('entrada/'+name,text)
    }
    fs.writeFile('programa.py',source)
    fs.chdir(cwd||'/farol')
    py.globals.set('_args',JSON.stringify(args))
    py.globals.set('_checks',checks)
    postMessage({kind:'ready'})
    const result=JSON.parse(py.runPython(`
import sys, io, contextlib, traceback, json, linecache
from pathlib import Path
class Console(io.StringIO):
    def write(self,s):
        if self.tell()+len(s)>16000:
            raise OverflowError('output limit')
        return super().write(s)
def evaluate():
    buf = Console()
    sys.argv = ['programa.py', *json.loads(_args)]
    scope = {'__name__':'__main__','__file__':'/farol/programa.py'}
    src = Path('/farol/programa.py').read_text(encoding='utf-8')
    linecache.cache['programa.py']=(len(src),None,src.splitlines(True),'programa.py')
    report = {}
    with contextlib.redirect_stdout(buf),contextlib.redirect_stderr(buf):
        try:
            exec(compile(src,'programa.py','exec'),scope)
        except BaseException as ex:
            if not isinstance(ex,SystemExit) or ex.code not in (None,0):
                lines = [x.lineno for x in traceback.extract_tb(ex.__traceback__) if x.filename=='programa.py']
                report.update(error=type(ex).__name__,line=getattr(ex,'lineno',None) or (lines[-1] if lines else None),detail=str(ex)[:450])
        report['out']=buf.getvalue()
        if _checks and not report.get('error'):
            try:
                exec(compile(_checks,'check.py','exec'),dict(scope,_out=report['out']))
                report['pass']=True
            except BaseException as ex:
                report.update({'pass':False,'hint':str(ex)[:350] or type(ex).__name__})
    return json.dumps(report)
evaluate()
`))
    result.files={}
    for (const name of ['aceitos.json','erros.json','pedidos.json']){
      const path='/farol/'+name
      if(fs.analyzePath(path).exists&&fs.stat(path).size<=100000)result.files[name]=fs.readFile(path,{encoding:'utf8'})
    }
    postMessage({kind:'done',result})
  }catch(e){postMessage({kind:'failed',detail:String(e).slice(-450)})}
}

