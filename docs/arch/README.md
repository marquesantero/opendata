# P11 · Uma arquitetura sob revisão

Extraia esta pasta e abra o terminal nela. Os dados são fictícios. Os scripts usam Python 3.9 ou posterior e a biblioteca padrão, incluindo SQLite. Nenhum serviço externo é criado. Mantenha as verificações do Python habilitadas.

Desenhe uma fila com duas setas. Uma indica quantos eventos chegam por segundo e a outra, quantos saem. Durante uma interrupção, qual delas muda? Faça uma previsão para quatro minutos sem conexão e depois para oito.

## 1. Descubra se a fila cabe no prazo

```sh
python3 review.py
```

Use a primeira execução como referência. O programa compara os desenhos iniciais com a conexão ativa e com quedas de quatro e oito minutos. Os resultados servem para testar hipóteses, sem prever o desempenho de um fornecedor.

- A base é de 100 eventos/s, com 1.000 bytes por evento. Em um dia com dez minutos a 300 eventos/s, são 8,76 GB decimais antes das cópias.
- Durante a queda, a origem precisa guardar 300 eventos por segundo. Com oito minutos de interrupção, uma reserva de 100 mil deixa 44 mil sem espaço. O exercício exige capacidade suficiente antes de simular o replay.
- O acúmulo na origem é transferido para uma fila de entrada sem custo de tempo na reconexão. O processamento segue a ordem de chegada. O modelo considera eventos de mesmo tamanho, capacidade constante e fila inicial vazia.
- A espera máxima em segundos é o maior valor entre a duração da interrupção e a fila máxima dividida pela capacidade, arredondada para cima. Quando a entrada volta a 100/s, divida a fila restante pela capacidade livre para obter o tempo até zerar.
- Reserve um intervalo inteiro de publicação, 240 segundos para processamento e 180 para um retry, além da espera. A soma é um limite conservador. Observe latência por evento, concorrência, partições desiguais e velocidade de transferência antes de assumir um compromisso.
- O custo sintético compara apenas o caminho de Pagamentos. Cada worker custa R$ 3/h e admite 100 eventos/s por hipótese. Em A, some R$ 20/dia e R$ 0,02 por disparo. Em B, some R$ 50/dia e R$ 0,005 por disparo. A reserva na origem está incluída no exercício. Não há cobrança adicional por tentativas, tráfego ou retenção.

## 2. Provoque uma interrupção em uma transação

```sh
python3 recovery_lab.py --crash 5
python3 recovery_lab.py --crash 7
```

O script cria bancos SQLite descartáveis, copia o estado após a terceira linha de `events.jsonl` e interrompe uma transação antes de confirmar o checkpoint. Tente as linhas 4 a 8. A restauração usa uma nova base e preserva o marcador de exclusão. Observe os valores em reais.

1. O saldo na cópia é 200.
2. A retomada leva a 140. O reenvio integral mantém 140.
3. A divergência de E02 v2 fica registrada. Uma correção sintética do produtor, E02 v3 com valor 95, leva o saldo a 145.

O banco confirma estado e posição na mesma transação local. Isso não garante o mesmo comportamento entre sistemas independentes. O ensaio não mede a duração de um desastre em produção.

## 3. Revise as decisões do portal

Copie `P11.json` e `P11.csv` para esta pasta. Abra `P11.svg` no navegador para inspecionar os dois desenhos.

```sh
python3 review.py P11.json P11.csv
```

O verificador compara 41 instantes de quatro curvas, os custos, os limites de atraso, a reserva na origem, a recuperação e a conciliação. A justificativa e os desenhos pedem revisão humana. Discuta quem autoriza o fechamento, qual requisito faria a alternativa vencer e quando repetir os testes.

As consultas rodam separadamente no DuckDB a partir desta pasta. `rates.sql` revisa os tempos do P10. `contract.sql` converte o extrato de 1º de fevereiro de 2026 para centavos. `audit.sql` diferencia reenvio e conflito. Os três arquivos de entrada são independentes. Nunca junte `events.jsonl` e `payments.csv` por semelhança dos IDs.

# P11 · Architecture under review

Unzip this folder and open a terminal there. The examples use synthetic data, Python 3.9+ and the standard library including SQLite. No cloud resources are created. Run with assertions enabled.

Sketch a queue with two arrows. Label one with the number of events arriving per second and the other with the number leaving. Which arrow changes during an outage? Predict what happens after four minutes offline, then after eight.

## 1. Check the latency budget

Run `python3 review.py` for the starting designs with zero, four and eight minutes of link loss. These are scenario assumptions, not vendor benchmarks.

- Intake is 100 events/s with 1,000 bytes per event. One ten-minute burst at 300 events/s raises daily volume to 8.76 decimal GB before copies.
- The source retains 300 events per second during disconnection. An eight-minute outage needs 144,000 slots, so 100,000 slots would leave 44,000 uncovered. Reserve enough before replay.
- On reconnect the retained buffer transfers instantly to the intake queue. The model assumes FIFO service, equal event sizes, fixed capacity and an empty starting queue.
- Maximum wait in seconds is the greater of disconnection time and peak queue divided by capacity, rounded up. After the burst, divide remaining backlog by capacity minus 100 to calculate drain time.
- Allow one full publication interval, 240 seconds for processing and 180 seconds for one retry on top of wait. This is a conservative bound. Measure per-event latency, contention, skew and transfer speed before committing.
- Only Payments varies. Each worker costs $3/hour and handles an assumed 100 events/s. For A, add $20/day and $0.02 per trigger. For B, add $50/day and $0.005 per trigger. Buffer space is included. The model omits additional retry, network and retention charges.

## 2. Interrupt a transaction

Run `python3 recovery_lab.py --crash 5` and repeat with a line from 4 to 8. The script creates temporary SQLite databases, copies the state after line 3 of `events.jsonl` and interrupts a transaction before checkpoint commit. Restore uses a new database and preserves the tombstone. The saved balance is $200. Resume yields $140 and a full replay still yields $140. The E02 v2 conflict remains recorded. A synthetic E02 v3 correction to $95 brings the balance to $145.

The state and checkpoint commit in a single local transaction. Separate systems require their own guarantees. This exercise cannot predict production recovery time.

## 3. Review the portal exports

Copy `P11.json` and `P11.csv` here and open `P11.svg` in your browser. Run `python3 review.py P11.json P11.csv` to check 41 samples on four curves, pricing, delay bounds, buffer, recovery and settlement. Review the rationale and diagrams with a teammate. Who signs off? Which requirement would reverse your decision? When will you retest?

Run each SQL file separately from this directory with DuckDB. `rates.sql` revisits P10 timings. `contract-usd.sql` expresses the February 1, 2026 statement in US cents. The Portuguese example in `contract.sql` uses BRL. The two exercises have the same fictional prices. No currency conversion is involved. `audit.sql` separates retries and conflicts. The three input fixtures are independent. Never join `events.jsonl` and `payments.csv` by matching IDs.
