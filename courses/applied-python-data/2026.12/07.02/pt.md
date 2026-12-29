## Mil pastas para mil viagens?

Em Parquet, ler só algumas colunas pode reduzir o trabalho. Separar arquivos por mês pode evitar ler meses inteiros. Mas cada pasta com uma única viagem também tem custo.

Cardinalidade é a quantidade de valores distintos. Para comparar duas estratégias, suponha uma gravação e um arquivo por valor distinto. Cada linha traz mês e ID de viagem.

:::predict

## Conte arquivos com duas chaves diferentes

Imprima a quantidade de arquivos por mês e por ID, nessa ordem. Conte cada valor distinto só uma vez.

**O que é um grupo de linhas?**

Um arquivo pode ser dividido internamente em grupos de linhas. Em cada grupo, os valores ficam separados por coluna. Mude `row_group_size=3` para 2 no kit. Preveja quantos grupos aparecem para seis registros.

:::bike-files

## Compare as pastas no disco

No kit, compare os bytes com e sem compressão e releia só a coluna bikes. Compare também o número real de arquivos das duas pastas e justifique uma escolha.

:::review
