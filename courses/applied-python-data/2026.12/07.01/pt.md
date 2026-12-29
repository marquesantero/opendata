## Junho chegou como texto

Maio enviava saldos inteiros. Junho enviou "03", null e até "x". Se converter tudo com erros ignorados, como distinguir ausência legítima de perda?

Um esquema declara tipos e campos anuláveis. Neste exercício a coluna aceita inteiros de 0 a 32767 e nulos. Converta também textos formados apenas por dígitos ASCII dentro desse intervalo.

:::predict

## Separe ausências e valores inválidos

Imprima duas listas, os valores aceitos na ordem de entrada, incluindo None, e as posições rejeitadas a partir de 1. Rejeite booleanos.

**Leia o contrato**

Em `pa.field("bikes", pa.int16())` o tipo permite valores negativos. Nossa regra de negócio proíbe esses saldos. Adicione −1 ao lote e mostre qual verificação faz essa distinção.

:::bike-schema

## Confira o que chegou ao Parquet

Abra o esquema em storage.py. Tente gravar os dados brutos de junho. Depois grave a coluna normalizada e compare contagem de nulos e registros rejeitados.

:::review
