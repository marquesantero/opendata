// Scaffolding only. The editable processing module comes from the student's editor.
import {readFileSync} from 'node:fs'

export function loanKit(lang){
  const pt=lang==='pt',t=(a,b)=>pt?a:b
  const process=t('processar','process'),allow=t('permite','allow'),limit=t('LIMITE','LIMIT')
  const guide=readFileSync(new URL('loans-'+lang+'.md',import.meta.url),'utf8')
  const reader=t(`import csv


def ler(arquivo):
    for linha in csv.DictReader(arquivo):
        yield linha["code"].strip(), linha["action"].strip()
`,`import csv


def read(file):
    for row in csv.DictReader(file):
        yield row["code"].strip(), row["action"].strip()
`)
  const policy=`${limit} = 1


def ${allow}(n):
    return n < ${limit}
`
  const [read,write,source,target,stream,active,errors]=pt?
    ['ler','gravar','origem','destino','arquivo','ativos','erros']:
    ['read','write','source','target','file','active','errors']
  const main=`import json
from pathlib import Path

from policy import ${allow}
from reader import ${read}
from rules import ${process}


def ${write}(${target}, ${active}, ${errors}):
    with ${target}.open("w", encoding="utf-8") as ${stream}:
        json.dump({"active": ${active}, "rejected": ${errors}}, ${stream}, indent=2, sort_keys=True)


def main():
    ${source} = Path(__file__).with_name("events.csv")
    with ${source}.open(encoding="utf-8", newline="") as ${stream}:
        ${active}, ${errors} = ${process}(${read}(${stream}), ${allow})
    ${write}(${source}.with_name("report.json"), ${active}, ${errors})


if __name__ == "__main__":
    main()
`
  const tests=`from io import StringIO
import unittest

from policy import ${allow}, ${limit}
from reader import ${read}
from rules import ${process}


class ${t('TesteBalcao','DeskTest')}(unittest.TestCase):
    def test_${t('leitor','reader')}(self):
        csv = StringIO("code,action\\n 007 , OUT \\n,?\\n")
        self.assertEqual(list(${read}(csv)), [("007", "OUT"), ("", "?")])

    def test_${t('recusas','refusals')}(self):
        rows = [("A", "IN"), ("B", "OUT"), ("B", "OUT"), ("", "OUT"), ("C", "X")]
        self.assertEqual(${process}(iter(rows), ${allow}), ({"B": 0}, [1, 3, 4, 5]))

    def test_${t('renovacoes','renewals')}(self):
        rows = [("A", "OUT"), ("A", "EXT"), ("A", "EXT")]
        for n in (0, 1, 2):
            with self.subTest(n=n):
                def rule(used):
                    return used < n
                self.assertEqual(${process}(iter(rows), rule), ({"A": n}, list(range(2+n, 4))))
        self.assertTrue(${allow}(${limit}-1))
        self.assertFalse(${allow}(${limit}))

    def test_${t('novo_turno','fresh_shift')}(self):
        rows = [("A", "OUT"), ("A", "EXT"), ("A", "IN"), ("A", "OUT")]
        self.assertEqual(${process}(iter(rows), ${allow}), ({"A": 0}, []))
        self.assertEqual(${process}(iter([]), ${allow}), ({}, []))


if __name__ == "__main__":
    unittest.main()
`
  return {base:{'README.md':guide,'LICENSE':readFileSync(new URL('../../LICENSE',import.meta.url),'utf8'),
    'events.csv':'code,action\nA,OUT\nB,IN\nA,EXT\nA,EXT\nB,OUT\nB,OUT\n','test_loans.py':tests},
    support:{'policy.py':policy,'reader.py':reader,'main.py':main}}
}
