## Onde o Python procura um módulo?

Onze passageiros vão atravessar. O barco leva cinco por viagem. A equipe quer separar o cálculo de viagens da impressão do relatório.

Em Python, um arquivo .py pode servir de **módulo**. Um **pacote** organiza módulos sob um mesmo nome. No kit desta aula, a pasta counter tem um arquivo __init__.py e um módulo policy.py. A instrução `from counter.policy import trips` importa a função de cálculo.

:::predict

## Corrija a importação

Execute o exemplo com erro antes de editar. Leia o nome que aparece na última linha. A biblioteca padrão traz o módulo `math`. A função `ceil` arredonda para cima. Para 2,2 viagens, precisamos de três saídas.

Corrija o nome do módulo. Se usar `import math`, chame `math.ceil(...)`. Se importar só a função, use `ceil(...)`. Aqui a capacidade é positiva.

:::imports

## Organize a pasta do projeto

Baixe e extraia o kit uma única vez. As quatro aulas usam a mesma pasta. Abra README.md em um editor de texto. Localize a função trips e o arquivo que a chama. Por enquanto basta ler.

Ao importar pela primeira vez, Python procura módulos nos locais configurados para o interpretador, incluindo a pasta do projeto em uma execução comum com -m. Que problema surgiria ao chamar seu arquivo de csv.py?

:::review
