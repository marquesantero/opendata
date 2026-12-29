# P09 · O que a transportadora pode ver?

**Uso interno do laboratório.** Há pedidos individuais e registros de auditoria aqui. Para simular o envio ao parceiro, use apenas o CSV externo gerado no projeto. Todos os dados são fictícios. Não use dados de clientes nem credenciais.

**Antes de abrir os exemplos**, anote o que a transportadora já sabe. Imagine que ela tenha o resultado de uma das duas lojas. Que conta poderia fazer se recebesse também o total da rede?

## Reproduza a revisão

Extraia o ZIP. Abra o terminal nessa pasta e use Python 3.9 ou posterior. O script usa a biblioteca padrão.

```sh
python3 review.py
python3 review.py network-example.csv no-prior
python3 review.py withheld-example.csv prior
```

A primeira execução confere os pedidos, os horários de acesso e o incidente. As outras duas comparam cada arquivo com o resultado autorizado. Para testar o seu CSV, copie-o para a pasta e substitua o nome do exemplo por `partner-report.csv`. Escolha o cenário que corresponde ao histórico de envios.

- `no-prior` — o parceiro ainda não recebeu o resultado de nenhuma loja. Só o total da rede pode sair.
- `prior` — o parceiro já recebeu o resultado da loja Centro para o mesmo período. O arquivo precisa sair com `WITHHELD` e os dois campos numéricos em branco. Zero seria uma medição.

Experimente `python3 review.py network-example.csv prior`. A falha é esperada. Quem sabe que Centro teve 2 entregas no prazo em 4 pedidos pode usar o total da rede (4 em 7) para descobrir o resultado de Praia (2 em 3). O threshold de cinco é uma política fictícia. Ele não garante anonimato. O verificador cobre apenas estes dados e estes dois cenários.

## Confira as evidências com DuckDB

Execute os arquivos SQL a partir desta pasta. Cada um prepara seus próprios dados.

- `metric.sql` mostra as duas lojas. Preserve `007` e `7` como texto para não juntar duas lojas diferentes.
- `groups.sql` devolve zero linhas. Ainda há pedidos, mas nenhuma loja chega ao mínimo.
- `lineage.sql` percorre o grafo sem ciclos a partir de `due_on`. Uma mudança afeta o indicador, o painel e o relatório do parceiro.
- `audit.sql` isola a leitura concluída às 11h04 UTC via `legacy_group`. A tentativa das 11h foi negada. O log por si só não comprova que alguém enviou uma cópia a terceiros.

# P09 · What can the carrier see?

**Internal lab use only.** This kit includes individual orders and access logs. Only the project's external CSV is intended for the simulated handoff. Use fictional data throughout. Keep credentials and customer information out of the lab.

**Before opening the examples**, write down what the carrier already knows. Suppose it has figures for one of the two stores. What could it work out if you also sent the network total?

## Reproduce the review

Unzip the kit and open a terminal in the extracted folder. Run the three commands above with Python 3.9 or later. The script uses the standard library. First it checks the orders, access window and incident. The next two commands compare the example files with the approved outputs. To check your download, copy it here and replace the example filename with `partner-report.csv`.

- `no-prior` — the carrier has no previous store report. Only a network aggregate may be shared.
- `prior` — the carrier already has Downtown's figures for the same period. Use `WITHHELD` and leave both counts empty. Zero would be a measurement.

Try `python3 review.py network-example.csv prior`. It should fail. Downtown had 2 on-time deliveries out of 4 eligible orders. Subtracting those counts from the network figures (4 out of 7) reveals Beach's figures (2 out of 3). The five-order threshold is a fictional policy. It cannot guarantee anonymity. This checker covers only this dataset and the two stated scenarios.

## Inspect the evidence with DuckDB

Run each SQL file from this folder. Each script sets up its own inputs.

- `metric.sql` shows both stores. Keep `007` and `7` as text to avoid merging distinct stores.
- `groups.sql` returns no rows. Orders exist, but neither store meets the threshold.
- `lineage.sql` follows an acyclic graph from `due_on` to the indicator, dashboard and carrier report.
- `audit.sql` finds a completed read at 11:04 UTC via `legacy_group`. The 11:00 attempt was denied. The log alone cannot establish whether someone sent a copy to a third party.
