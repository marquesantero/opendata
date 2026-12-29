# P10 · Quanto vale um minuto?

Extraia o kit. Abra o terminal na pasta extraída. Os dados e preços são fictícios e independentes de uma conta de nuvem. A referência usa Python 3.9 ou posterior e a biblioteca padrão.

Abra `runs.csv` antes de executar o programa. O financeiro pode esperar 210 segundos e a expedição, 150. Para cada configuração, marque a execução mais lenta. Qual prazo você aceitaria cumprir com base nessas três medições?

```sh
python3 review.py
```

Cada linha de `runs.csv` é uma execução. São três repetições de cada configuração. Primeiro calcule o gasto de cada uma. Some os gastos antes de dividir pelo total de linhas de saída em milhões. A partida também é cobrada no cenário de 25 segundos. O relógio inclui partida e processamento. A fila é zero e o prazo é inclusivo.

Para conferir sua entrega, copie os dois downloads do projeto para esta pasta e rode o comando abaixo com os nomes dos arquivos baixados.

```sh
python3 review.py P10-runs.csv P10-review.json
```

O verificador recalcula os 12 registros do CSV em ordem, compara as quatro escolhas no JSON e exige uma nota. Ele não julga a qualidade da justificativa. Explique quem se beneficia da redução de tempo e qual teste faria antes de aceitar um SLA.

## Refaça a análise no DuckDB

Execute os arquivos a partir desta pasta. Cada consulta prepara seus dados.

1. `costs.sql` — o custo das três repetições passa de R$ 0,95 para R$ 1,30. A diferença média por execução é de cerca de R$ 0,1167 por minuto economizado, sem partida.
2. `diff.sql` — `sample.csv` é uma amostra independente. As contagens e os totais coincidem. Ainda assim, sobram duas linhas de cada lado ao comparar o conteúdo com as repetições.
3. `deadlines.sql` — com partida faturada, o custo das três repetições sobe para R$ 1,075 em A e R$ 1,55 em B. O arquivo original traz tempos e contagens, sem os dados completos para verificar a equivalência dos resultados.

## Meça arquivos reais no seu computador

Execute `python3 files_lab.py --days 1` e depois `python3 files_lab.py --days 12`. O programa cria 14.400 linhas sintéticas em três layouts numa pasta temporária e remove a pasta no fim. Cada rodada alterna a ordem de leitura e confere o conteúdo completo, inclusive repetições. Compare `files`, `application_bytes`, `rows` e `scan_ms`. Para guardar a saída, acrescente `> medidas.csv` ao comando.

A medição inclui listar, abrir, ler e filtrar os CSVs. Exclui a geração dos arquivos e a ordenação para conferência. Os bytes representam o que o programa recebeu, incluindo cabeçalhos. O cache do sistema operacional continua ativo. Estes arquivos pequenos têm a mesma organização da simulação, com outro volume. O tempo local não estima a latência de um serviço de nuvem.

## Antes de recomendar

Sem partida, A atende o financeiro e B atende a expedição. Com 25 segundos de partida, só B atende o financeiro nas três tentativas. Nenhuma configuração mantém as três entregas em até 150 segundos. Para testar B, meça fila e partida separadas no horário de pico. Uma soma de 10 segundos esgota a folga da execução mais lenta observada. Três medições não garantem pontualidade futura.

# P10 · What is a minute worth?

Unzip the kit and open a terminal in the extracted folder. Use Python 3.9 or later with the standard library. No cloud account is needed. Rates and data are fictional.

Open `runs.csv` before running the program. Finance can wait 210 seconds and Dispatch can wait 150. Mark the slowest run for each setup. Which deadline would you agree to on the strength of these three runs?

Run `python3 review.py`. Each line of `runs.csv` describes one run. Each setup repeats the same workload three times. Sum charges before dividing by total output in millions. The 25-second startup scenario bills startup. The clock includes startup and processing, with no queue. Finishing exactly at the deadline counts.

To check your work, copy both project downloads into this folder and run `python3 review.py P10-runs.csv P10-review.json`. The checker recomputes all 12 CSV rows in order, compares the four JSON selections and requires a note. A person must assess your reasoning. Explain who benefits from the time saving and which test should precede an SLA.

## Repeat in DuckDB

Run each script from this folder. Each prepares its own data.

1. `costs.sql` — three runs cost $0.95 for A and $1.30 for B. Without startup the extra cost per run averages about $0.1167 per minute saved.
2. `diff.sql` — `sample.csv` is an independent example. Counts and totals agree. Comparing contents including duplicates still reveals two unmatched rows on each side.
3. `deadlines.sql` — billed startup raises total spend to $1.075 for A and $1.55 for B. The source file provides timings and counts but lacks full outputs for checking content parity.

## Measure real files locally

Run `python3 files_lab.py --days 1` and then `python3 files_lab.py --days 12`. The script creates 14,400 synthetic rows in three layouts in a temporary directory, rotates read order, verifies the full contents including duplicates, then removes the directory. Compare `files`, `application_bytes`, `rows` and `scan_ms`. Append `> measurements.csv` to save the results.

Timing includes listing, opening, reading and filtering CSVs. It excludes generation and sorting for verification. Byte counts reflect application reads including headers. The operating system cache remains active. This smaller dataset uses the layouts from the simulation. Local timings cannot predict cloud latency.

## Before recommending

Without startup, choose A for Finance and B for Dispatch. With 25 seconds of startup only B meets the Finance deadline on all runs. Neither setup meets 150 seconds on all three. For B, measure queueing and startup separately under peak load. Together they can use up the slowest observed run’s entire ten seconds of headroom. Three runs cannot guarantee future performance.
