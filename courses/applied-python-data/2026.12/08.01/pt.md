## O filtro chegou à leitura?

A manutenção só quer saber quais estações ficaram vazias em junho. O arquivo também contém observações de maio e uma coluna longa de comentários.

Projeção escolhe colunas. Filtro escolhe linhas. A execução lazy adia o trabalho até que você peça o resultado. Um plano permite ver se a biblioteca pode levar essas escolhas para perto da leitura.

:::predict

## No navegador

Cada linha traz mês, código, saldo e nota. Imprima os códigos distintos em ordem para o mês solicitado com saldo igual a zero. Exclua nulos.

**Quando o trabalho começa?**

Compare `pl.read_parquet(file)` com `pl.scan_parquet(file)`. A segunda chamada prepara uma consulta. Use `plan.explain()` para inspecionar as etapas e `plan.collect()` para pedir o resultado.

:::bike-plan

## Agora é com você

Em storage.py, compare read_parquet com scan_parquet. Localize a leitura, a seleção e a projeção em explain. Qual coluna o leitor pode pular?

:::review
