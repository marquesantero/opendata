"""Gera o índice e o mapa de módulos a partir de dois clones locais."""
import argparse
import json
from pathlib import Path
import re
from subprocess import check_output

files = {
 'sql': ('databricks-sql/Curso_Databricks_SQL.ipynb','databricks-sql/Advanced_Databricks_SQL.ipynb'),
 'model': ('modelagem-databricks/Curso_Modelagem_Dados_Metricas_Databricks.ipynb','data-modeling/Data_Modeling_and_Metrics.ipynb'),
 'ingest': ('ingestao-databricks/Curso_Ingestao_Databricks_SQL.ipynb','data-ingestion/Data_Ingestion_with_Databricks.ipynb'),
 'quality': ('qualidade-dados-databricks/Curso_Qualidade_de_Dados_Databricks.ipynb','data-quality/Data_Quality_in_Practice.ipynb')
}
# Tags de descoberta. Não são pré-requisitos para os módulos do notebook.
mapping={
 'sql': 'db files start files files start files events events events events systems reliability files architecture start',
 'model':'db start start events start reliability events start start',
 'ingest':'db architecture files files events events files events events events files events events architecture events events architecture reliability architecture reliability events',
 'quality':'reliability reliability files events reliability reliability reliability architecture reliability events reliability reliability systems reliability reliability'
}
names=dict(zip('db files start events systems reliability architecture'.split(),['Ambiente Databricks','Do arquivo à primeira consulta','Da linha ao indicador','Eventos e reprocessamento','Desempenho de sistemas distribuídos','Qualidade e operação','Decisões de arquitetura']))
def read(root,commit,path):
    source=check_output(['git','-C',root,'show',f'{commit}:{path}'])
    lines=[line for c in json.loads(source)['cells'] if c['cell_type']=='markdown' for line in ''.join(c['source']).splitlines()]
    heads=[m.groups() for line in lines if (m:=re.match(r'^## (?:Módulo|Module) (\d+) [·—] (.+)$',line))]
    if [int(x[0]) for x in heads]!=list(range(len(heads))):
        raise ValueError(f'Numeração inesperada em {path}')
    return heads

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('cursos',type=Path)
    parser.add_argument('datacourses',type=Path)
    args=parser.parse_args()
    roots=[args.cursos,args.datacourses]
    refs=[check_output(['git','-C',root,'rev-parse','HEAD'],text=True).strip() for root in roots]
    result={}
    docs=Path(__file__).resolve().parents[1]/'docs'
    text=['# Módulos dos cursos já publicados','','Recorte do acervo. Cada módulo permanece no curso de origem. O tema é uma entrada adicional na busca e pode indicar afinidade parcial. O índice não certifica que o módulo ensina toda a competência. Para atualizar, execute `python3 tools/indexar_modulos.py CAMINHO_CURSOS CAMINHO_DATACOURSES` a partir da raiz do projeto. Revise as associações antes de publicar.','']
    for key,paths in files.items():
        pt,en=[read(root,ref,path) for root,ref,path in zip(roots,refs,paths)]
        tags=mapping[key].split()
        if len(tags)!=len(pt) or len(pt)!=len(en): raise ValueError(f'Revisar o mapa de {key}')
        result[key]={'source':list(paths),'modules':[]}
        links=[f'[{r}](https://github.com/marquesantero/{r}/blob/{ref}/{path})' for r,ref,path in zip(('Cursos','DataCourses'),refs,paths)]
        text.extend(['## '+paths[0].split('/')[0],'',' · '.join(links),''])
        for (n,a),(m,b),tag in zip(pt,en,tags):
            if n!=m: raise ValueError(n)
            result[key]['modules'].append([n,a,b,tag])
            text.append(f'- **{n} · {a}** — {b} → {names[tag]}')
        text.append('')
    (docs/'modulos.js').write_text('// Gerado por tools/indexar_modulos.py\nconst modulesByCourse = '+json.dumps(result,ensure_ascii=False,indent=2)+'\n')
    (docs/'modulos.md').write_text('\n'.join(text))
    print(sum(len(d['modules']) for d in result.values()), 'módulos em dois idiomas')
if __name__=='__main__':main()
