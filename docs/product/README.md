# P12 · Rede Farol

Um painel de pedidos precisa estar disponível em até 15 minutos. O caixa só segue para aprovação quando o extrato independente e a edição proposta conferem por evento. As duas entregas têm responsáveis diferentes.

**Antes da primeira execução**, faça duas colunas. Em uma, anote o que a equipe da doca pode consultar. Na outra, anote o que o financeiro pode aprovar. Se o extrato atrasar, qual decisão precisa esperar? Confira sua previsão quando o programa indicar `hold`.

## Reproduza a entrega

Extraia o ZIP em uma pasta nova. Abra o terminal nessa pasta. Use Python 3.10 ou posterior, sem pacotes adicionais. No Windows, use `py -3` se esse for o comando instalado.

```sh
python3 release.py
python3 verify.py
```

O primeiro comando imprime os resultados em JSON. O segundo confere o caso, injeta falhas em memória e roda o teste separado de eventos. Se você baixou seu projeto pelo portal, ele também valida o arquivo `P12.json`. O kit de referência não contém respostas do aluno.

- Os oito pedidos são válidos. O cancelado não entra nas sete vendas, que somam R$ 650. O movimento E09 reduz o caixa em R$ 20. O caixa líquido é R$ 630. Os campos monetários do JSON estão em centavos.
- A sequência esperada é `published → replay → hold → interrupted → ack_lost → replay`. As edições visíveis são `v1, v1, v1, v1, v3, v3`.
- O cenário alternativo termina em `hold` com v1 histórica. Um arquivo igual ao extrato não confirma por si só a intenção de substituir o anterior.

Para provocar o erro de dependência, use outra cópia da pasta, renomeie `items.csv` e rode `python3 release.py`. Confirme o erro de arquivo ausente. Restaure o nome, repita os dois comandos e registre o que faltou no roteiro. Os scripts nunca alteram os CSVs.

## Contratos e arquitetura

Os dados são sintéticos e acumulados até 08/02/2026. Os horários do plantão seguem UTC−03. As datas dos arquivos são de negócio. Os horários das edições são simulados e não representam novas vendas.

1. Pedidos responde por `orders.csv`. Cada `order_id` identifica um pedido. A loja é texto para preservar 007 e 7. Cada par `order_id, line_id` em `items.csv` identifica um item. Os itens devem somar o valor de seu pedido.
2. O banco fornece `payments.csv` como referência. Compare chave `event_id`, pedido, data e valor em reais com sinal. `delivery.csv` é o primeiro envio, `offset.csv` é a cópia com erros e `resend.csv` é a correção em ordem inversa. As cópias foram geradas a partir da referência para esta simulação. Em operação, obtenha uma referência independente e confirme a identidade do produtor.
3. Engenharia valida cada entrada, prepara uma edição e troca a referência de leitura após os testes. Operações consulta indicadores agregados e horário do corte. O detalhe financeiro fica restrito à equipe de caixa. A controladoria decide o fechamento. O script demonstra o contrato em memória. Não implementa autorização real, armazenamento durável nem garantias de transação entre serviços.
4. A proposta B do P11 usa log de eventos e tabelas versionadas. Com três workers de R$ 3/h, 24 horas, R$ 50 fixos e 1.440 disparos a R$ 0,005, o custo diário estimado do caminho de Pagamentos é R$ 273,20. A 300 eventos/s, o limite calculado é de oito minutos. Se o pico dobrar por dez minutos, o limite passa a 18. Com quatro workers, o custo sobe para R$ 345,20 e o limite cai para 13 minutos. Meça antes de assumir o compromisso. `runs.csv` é o benchmark separado de P10.
5. `events.jsonl` pertence ao cenário de P05. O teste isolado preserva a exclusão de E01, registra o conflito de E02 e mantém R$ 140 após o replay. Não some esse saldo ao caixa nem use os IDs para unir as bases.

## Roteiro de operação

Às 17h30, registre v1 e confirme que o replay não duplicou a entrega. Às 17h40, compare v2 por chave. Duas diferenças de R$ 10 se anulam. Preserve v1 como histórica e mantenha os pedidos disponíveis se o corte respeitar o prazo. Avise Operações, Financeiro e fornecedor. Não atribua causa sem investigação.

Com confirmação integral às 17h50, valide a nova edição. Se houver interrupção antes da gravação, v1 continua visível. Se a resposta se perder depois, consulte o registro de v3 antes de repetir. Encaminhe ao Financeiro para aceite às 18h. Se v3 precisar ser retirada, restaure a referência a v1, sinalize o corte histórico, preserve os arquivos e suspenda o fechamento até reconciliar de novo.

No exercício alternativo, o fechamento passa para 17h45 e a confirmação não chega. Reavalie às 17h43. Mantenha a suspensão se a dúvida continuar. Registre o impacto e o próximo contato. Nenhum pagamento ou aviso real é enviado.

Para conferir as contas com DuckDB, execute `metrics.sql` e `compare.sql` a partir desta pasta. A comparação SQL pressupõe as chaves únicas já testadas no Python.

## Revisão e demonstração

Reserve três minutos para a edição saudável, quatro para o incidente e três para a recuperação. No pacote pessoal, `P12.txt` reúne suas respostas e `P12.json` guarda decisões, controles e autoavaliação. Revise os textos antes de compartilhar. Todos os dados e textos incluídos devem ser próprios para o exercício.

Avalie resultado, detecção de falha, reprodução e decisão como “falta evidência”, “parcial” ou “demonstrado”. O verificador automático não julga a qualidade dos textos, a participação de um revisor ou a prontidão para produção. Se houver duplicação, exposição indevida ou publicação inválida, corrija e teste novamente. Registre se trabalhou sozinho.

# P12 · Farol capstone

Orders must be visible within 15 minutes. Cash goes to Finance only after per-event checks against a separate bank statement. Each output has its own owner.

**Before the first run**, make two columns. In one, record what the dispatch team can see. In the other, record what Finance can approve. If the bank statement is late, which decision has to wait? Check your prediction when the program reports `hold`.

## Run in a clean folder

Extract the ZIP into a new directory. Open a terminal there with Python 3.10 or later. No third-party packages are required. Run `python3 release.py` and then `python3 verify.py`. On Windows you can substitute `py -3` for `python3`.

The first command outputs JSON. The second checks the release, injects in-memory failures and runs a separate event replay. It also checks `P12.json` when present in a personal submission. The reference kit contains no student responses.

- Expect eight valid orders, seven sales totaling $650 and net cash of $630 after refund E09. JSON monetary measures use cents.
- Expect `published → replay → hold → interrupted → ack_lost → replay`. Readers see `v1, v1, v1, v1, v3, v3`.
- The alternate case ends on hold with historical v1. Matching the bank does not prove the resend replaces its predecessor.

In a separate copy, rename `items.csv`. Run `python3 release.py` and check the missing-file error. Restore the filename and run both commands again. Record the missing instruction. Neither script modifies source files.

## Contracts and architecture

Data is synthetic and cumulative through February 8, 2026. Shift times use UTC−03. Business dates differ from simulated release times.

1. Orders owns `orders.csv` with one row per `order_id`. Keep store IDs as text to preserve 007 and 7. The item key combines `order_id` and `line_id`. Item amounts must reconcile to each order.
2. The bank provides `payments.csv`. Compare `event_id`, order, posting date and signed USD amount. `delivery.csv` is the first submission, `offset.csv` the faulty copy and `resend.csv` the correction in reverse order. These copies derive from the reference for teaching. In production obtain independent evidence and verify supplier identity.
3. Engineering validates inputs, stages an edition and updates the read pointer after checks. Operations sees aggregate metrics and a cutoff. Finance owns detail and closing authority. The in-memory exercise does not enforce real access, durable storage or distributed transaction guarantees.
4. P11 design B uses an event log and versioned tables. Three workers at $3/hour for 24 hours plus $50 fixed and 1,440 triggers at $0.005 cost $273.20 per day for Payments. The estimated bound at 300 events/s is eight minutes. Double arrivals for ten minutes and it rises to 18. Four workers cost $345.20 and reduce the bound to 13 minutes. Measure first. `runs.csv` is the independent P10 benchmark.
5. `events.jsonl` belongs to P05. The isolated replay retains the E01 tombstone, records the E02 conflict and yields $140. Never add this balance to cash or join by similar IDs.

## Operator runbook

At 17:30 publish v1 and verify replay. At 17:40 compare v2 by key. Two $10 discrepancies cancel out. Preserve historical v1, keep Orders available if current, and notify Operations, Finance and the supplier. Avoid speculation about the cause.

With replacement confirmed at 17:50, reconcile the correction. An interruption before commit leaves v1 live. For a lost response after commit, inspect v3 before retrying. Submit to Finance at 18:00. To withdraw v3, restore the v1 pointer, label the cutoff, preserve the evidence and suspend closing until verified again.

In the alternate exercise closing moves to 17:45 without replacement confirmation. Reassess at 17:43. Keep the hold if uncertainty persists. Record impact and the next contact. No messages or payments are sent.

Use DuckDB to run `metrics.sql` and `compare.sql` from this folder. SQL assumes key uniqueness was checked in Python.

## Review and demo

Allow three minutes for normal delivery, four for the incident and three for recovery. Personal ZIPs include `P12.txt` with written answers and `P12.json` with controls, decisions and self-assessment. Review your notes before sharing.

Rate correctness, failure detection, reproduction and decision quality as missing, partial or demonstrated. The verifier cannot judge writing, prove peer participation or certify production readiness. Fix and retest any duplicate charge, improper disclosure or invalid publication. Record whether you reviewed your own work.
