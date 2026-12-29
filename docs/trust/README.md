# Farol · P08

## Dois pagamentos contestados

O banco e a loja fecharam o período em R$ 630. Oito lançamentos aparecem nos dois lados. E01 e E02 foram contestados. Trabalhe em uma pasta extraída e preserve `payments.csv` como referência. Os dados são sintéticos. O arquivo `candidate.csv` é uma cópia alterada.

Faça uma conferência à mão antes de rodar os testes. Para E01 e E02, anote o valor da loja menos o valor do banco. Conserve o sinal de cada diferença. O que os dois clientes veriam se você aprovasse o arquivo só pelo total?

1. Abra os dois CSVs e preveja o que uma comparação de totais deixaria passar. O ID do evento é a chave. Um pedido pode ter mais de um lançamento.
2. Rode `python3 suite.py candidate.csv` com Python 3.10 ou posterior. O programa informa duas diferenças de valor e encerra com código 1 porque bloqueou o arquivo. Rode `python3 suite.py payments.csv` como controle positivo. O código 0 indica aprovação.
3. Crie outra cópia. Corrija E01 para 120 e E02 para 80. Confira os demais campos e repita a verificação. O programa lê um CSV UTF-8 com o cabeçalho original, ponto decimal e até duas casas decimais.
4. Rode `python3 suite.py` sem argumentos para testar dez situações. Distinguir um arquivo ausente de um arquivo íntegro, mas atrasado, muda a decisão. O prazo perdido continua no histórico.
5. Compare todas as combinações de cenário e ID em `cases.csv` com a referência. Tente escrever a consulta antes de abrir `audit.sql`. Execute o arquivo em DuckDB na pasta dos CSVs. A consulta de referência retorna oito ocorrências. Ela inclui a chave ausente que acompanha a duplicata. A suíte Python exige corrigir a duplicata antes da próxima verificação.
6. Registre a edição segura, a hora da próxima atualização, o responsável e quando encerrar o incidente. Para avaliar o custo mensal, use `costs.csv`. Multiplique a quantidade de defeitos perdidos pelo impacto unitário e some o custo de controle e a revisão de alarmes falsos. Essa comparação vale para controles opcionais.

# P08 · Two disputed payments

The bank and store both closed at $630 across eight entries. Customers disputed E01 and E02. Extract the kit to its own folder. Keep `payments.csv` unchanged as the reference. All data is synthetic. The altered file is `candidate.csv`.

Before running the tests, subtract the bank amount from the store amount for E01 and E02. Keep the sign of each difference. What would the two customers see if you approved the file based on the total alone?

1. Inspect both CSVs. What would a check of totals miss? Use event ID as the key. One order can have several entries.
2. Run `python3 suite.py candidate.csv` with Python 3.10 or later. Two mismatched amounts trigger exit code 1. Run `python3 suite.py payments.csv` as a positive control. Approval returns 0.
3. Make a copy. Correct E01 to 120 and E02 to 80. Check the other fields and rerun. Use UTF-8, the original header, decimal points and at most two decimal places.
4. Run `python3 suite.py` with no arguments to check ten scenarios. An absent file and a valid late file call for different decisions. The missed deadline remains in history.
5. Match each scenario and ID in `cases.csv` to the reference. Try your own query before reading `audit.sql`. Run the reference in DuckDB from the CSV directory. It returns eight findings, including a missing key alongside a duplicate. The Python suite requires fixing duplicates before checking other differences.
6. Identify the safe edition, the next update time, an owner and the closure condition. Use `costs.csv` to estimate monthly costs. Add fixed costs, losses from missed defects and false alarm review costs. Use the comparison for optional controls.
