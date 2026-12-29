## Onde ficou o arquivo?

Ontem a bilheteria abriu o relatório com o nome do arquivo. Hoje o mesmo programa foi iniciado na pasta acima e deu FileNotFoundError. O arquivo continua lá. O que mudou?

Se eu disser “entre em `turno` e procure `A.csv`”, você ainda precisa saber de onde partir. É assim que funciona um **caminho relativo** como `turno/A.csv`. Aqui partimos da pasta do projeto. Já um caminho absoluto indica o percurso desde a raiz do sistema de arquivos.

:::predict

## Monte o endereço do arquivo

O módulo pathlib reúne ferramentas para trabalhar com caminhos. A instrução `from pathlib import Path` traz o nome Path para o programa. Em `Path("turno") / "A.csv"`, a barra junta partes do caminho.

Experimente consultar `.parent`, `.name` e `.suffix`. Para `A.final.csv`, a última extensão é .csv. Montar esse endereço ainda não abre nem cria o arquivo.

:::paths

## E se a pasta mudar?

Antes de mudar o código, qual comando em Python mostraria a pasta de trabalho? E se o arquivo vier junto com um script que pode ser chamado de qualquer pasta?

:::review
