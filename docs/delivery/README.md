# Farol · P07

## Português

Use Python 3.11 ou posterior na pasta extraída, com uma instância por vez. O programa usa só a biblioteca padrão e os dois módulos deste pacote. Para recomeçar, extraia outra cópia em uma pasta vazia. A entrada representa 3 de fevereiro de 2026, no fuso UTC−03. O turno começa às 7h do dia seguinte.

**Anote antes de repetir o job.** O código de saída vai ser o mesmo nas duas falhas. Depois de cada uma, procure em `out/dev/state.json` qual edição está ativa. Quando uma resposta se perde, que evidência permite decidir se é seguro gravar de novo?

1. Rode `python3 -m unittest -v`. Os testes usam uma pasta temporária.
2. Execute os comandos abaixo **um por vez**. Os dois primeiros encerram com código 75 de propósito. Consulte o estado antes de prosseguir. O comando `before` para antes de gravar. O comando `after` simula a perda da resposta quando a edição v1 já está ativa.
3. Em `out/dev/state.json`, compare os campos `attempts` e `editions`. A retomada confirma o recibo. O backfill cria v2 sem alterar o bruto nem v1. O rollback troca a edição ativa. O histórico continua disponível.

```sh
python3 job.py before
python3 job.py after
python3 job.py status
python3 job.py resume
python3 job.py backfill
python3 job.py rollback
```

Se o conteúdo, os parâmetros ou o recibo divergirem, pare e confira a origem. A substituição local do arquivo protege a troca em uma única máquina com um escritor. Para escritores concorrentes use controle transacional de versão no destino. A ordem das etapas segue o DAG. Tarefas independentes rodam em sequência neste exemplo.

### Docker e Terraform

Exemplo opcional. Monte entrada e parâmetros somente para leitura, com uma pasta de saída gravável. O exemplo usa seu UID local. A primeira construção pode baixar a imagem base. Troque `status` por uma ação do roteiro. Revise periodicamente o digest fixado.

Opcionalmente, use `terraform init -backend=false`, `terraform validate` e `terraform plan` para inspecionar dois recursos locais de metadados. Nenhum job em nuvem é criado. Não inclua credenciais nem publique o estado local.

# P07 · Recovering a failed job

Use Python 3.11 or later in the extracted directory. Only the standard library and the bundled modules are required. Use a fresh directory to start over. The source date is February 3, 2026, UTC−03. The on-call shift starts at 7 am the next day.

**Check before retrying.** Both failures return the same exit code. After each one, look in `out/dev/state.json` to see which edition, if any, is live. When a reply gets lost, what evidence tells you whether it is safe to write again?

1. Run `python3 -m unittest -v`. The tests use a temporary folder.
2. Run the six commands below **one at a time**. The first two deliberately exit with code 75. The `before` command stops before any edition is written. The `after` command simulates a lost reply with v1 already live.
3. Compare `attempts` with `editions`. The `resume` command checks the receipt. The backfill creates v2 and keeps the source and v1 intact. The rollback switches the active edition and preserves its history.

Stop if the input, parameters or receipt differ from what you expected. This example has one writer on one machine. Concurrent writers need transactional version checks at the destination. The job follows the DAG, running independent tasks one at a time.

```sh
python3 job.py before
python3 job.py after
python3 job.py status
python3 job.py resume
python3 job.py backfill
python3 job.py rollback
```

## Docker · Linux / macOS

Optional example. Mount inputs read-only and provide a writable output directory. The example uses your local UID. The first build may fetch the base image. Replace `status` with a lab action. Review the pinned digest periodically.

```sh
mkdir -p out
docker build -t farol:1.0 .
docker run --rm --network none --read-only --user "$(id -u):$(id -g)" \
  -v "$PWD/events.jsonl:/lab/events.jsonl:ro" \
  -v "$PWD/params.json:/lab/params.json:ro" \
  -v "$PWD/out:/lab/out" farol:1.0 status
```

## Terraform

Optionally run `terraform init -backend=false`, `terraform validate` and `terraform plan` to inspect two local metadata resources. No cloud jobs are provisioned. Keep credentials out and local state private.
