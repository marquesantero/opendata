# Bilheteria da Ilha do Farol · F09

Você vai conferir quantas viagens bastam para três reservas. Use uma pasta nova. Extraia o ZIP e abra o terminal na pasta que contém este README. Confira com `dir` no Windows ou `ls` no Linux e no macOS. Você deve ver A.csv, counter, wheels e requirements.txt.

Abra `A.csv` e `seats.txt`. Quantas pessoas vão viajar? Quantas cabem por vez? Aqui um grupo pode se dividir entre barcos. Anote quantas viagens espera ver no relatório.

## Antes de instalar

Você precisa de Python 3.10 ou superior com venv e pip. Use o primeiro comando da sua seção para conferir a versão. Se faltar Python ou venv, pare aqui até ter uma instalação com esses recursos. Não instale nada no ambiente global.

Abra counter/policy.py e veja como trips calcula as viagens. O arquivo counter/__main__.py lê os dados e chama a regra. source/od_fares.py contém uma cópia do código da dependência didática. O wheel em wheels já está pronto para instalar sem consultar a internet. Não envie essa pasta para outro serviço.

## No terminal

Escolha apenas a seção do seu sistema. Execute uma linha por vez. O segundo comando cria .venv. Os seguintes chamam diretamente o Python dessa pasta, sem precisar de ativação. Pare se o diagnóstico não terminar em OK ou se o caminho do pip não estiver em .venv.

### Linux e macOS

```sh
{{POSIX}}
```

### Windows · PowerShell

```powershell
{{WINDOWS}}
```

## Confira o resultado

Abra versions.txt e procure `od-fares==1.0.0`. O arquivo report.json deve mostrar 3 reservas (bookings), 11 passageiros (people) e 3 viagens (trips). Confira à mão com os grupos de 2, 5 e 4. O cálculo considera que as pessoas podem se dividir entre barcos.

1. Mude seats.txt para 6 e salve como texto UTF-8 sem BOM. Repita o último comando. A saída deve mudar apenas em trips, agora 2. Cada execução substitui report.json, então guarde a primeira saída.
2. Para reproduzir um erro de importação, execute o último comando com `-m counters` no lugar de `-m counter`. Confira o nome na mensagem. Corrija e rode outra vez. Se faltar od_fares, confira o executável e a instalação local. O nome de instalação usa hífen e o import usa sublinhado.
3. Extraia o ZIP original em outra pasta vazia. Siga as instruções de novo. A primeira execução deve voltar a dar 3 viagens.

Registre sistema, versão do Python, versão do pacote, comandos e os dois resultados. Compartilhe o roteiro sem caminhos pessoais nem .venv. Peça que alguém o execute em uma pasta nova. O exercício no navegador não verifica essa entrega.

## Experimento de F08 · Um arquivo cem vezes maior

Execute `.venv/bin/python memory.py` no Linux ou macOS. No PowerShell, execute `.\.venv\Scripts\python.exe memory.py`. O programa cria e remove dois arquivos temporários. A cada três linhas, uma representa venda. O objetivo é obter as duas primeiras vendas. Antes de rodar, estime quantas linhas bastam.

Cada linha da saída mostra o tamanho da origem, o método, a amostra, o número de leituras e o pico em bytes das alocações que tracemalloc acompanhou no Python durante a leitura. A medição exclui a criação dos arquivos e não representa toda a memória do computador.

A amostra é [3, 6] nos quatro casos. Com list, todos os valores entram na memória antes da seleção. Com iter, islice interrompe o gerador após duas vendas. São seis leituras mesmo no arquivo de 100 mil linhas. Troque o limite 2 por 4 na chamada de measure. Quantas leituras você espera agora? Compare na sua máquina e anote a versão do Python.

Material de Open Data sob CC BY-NC-SA 4.0. Código sob MIT. Consulte LICENSE.
