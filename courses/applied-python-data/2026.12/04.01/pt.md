## Uma consulta por estação

A equipe quer saber quantas saídas houve na estação 007. O arquivo da cidade inteira é grande. Peça ao banco apenas a contagem da estação escolhida.

Em SQL, SELECT escolhe a saída, WHERE filtra as linhas e GROUP BY forma grupos. JOIN combina tabelas por uma chave. Se esses termos ainda são novos, faça uma pausa na área 03 de Engenharia de Dados.

:::predict

## Passe o código como parâmetro

O exemplo cria um SQLite descartável. Rode e acrescente WHERE station = ? à consulta. Passe (target,) como segundo argumento de execute. Imprima só a contagem, inclusive quando o código tem apóstrofo.

**O que o banco recebe?**

Em `execute("SELECT ? + ?", (2, 3))` os pontos de interrogação ocupam as posições dos valores. O banco recebe os números separadamente. Faça esse teste com fetchone() antes de usar o código da estação.

:::bike-sql

## Quem desaparece no agrupamento?

Compare a quantidade de linhas transferidas com SELECT station FROM trips. Depois agrupe por estação e explique por que uma estação sem viagens não aparece.

:::review
