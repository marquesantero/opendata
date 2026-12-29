## Uma consulta por estação

A equipe quer saber quantas saídas houve na estação 007. O arquivo da cidade inteira é grande. Peça ao banco apenas a contagem da estação escolhida.

Pense na consulta como um pedido ao banco. Com `WHERE` você indica quais viagens interessam e com `SELECT` escolhe o que quer receber de volta. Se precisar de uma contagem por estação, `GROUP BY` separa as viagens em grupos. Quando os dados estão em duas tabelas, `JOIN` relaciona as linhas por uma chave.

Para praticar esses comandos antes de usá-los no Python, consulte a área 03 de Engenharia de Dados.

:::predict

## Passe o código como parâmetro

O exemplo cria um SQLite descartável. Rode e acrescente WHERE station = ? à consulta. Passe (target,) como segundo argumento de execute. Imprima só a contagem, inclusive quando o código tem apóstrofo.

**O que o banco recebe?**

Em `execute("SELECT ? + ?", (2, 3))` os pontos de interrogação ocupam as posições dos valores. O banco recebe os números separadamente. Faça esse teste com fetchone() antes de usar o código da estação.

:::bike-sql

## Quem desaparece no agrupamento?

Compare a quantidade de linhas transferidas com SELECT station FROM trips. Depois agrupe por estação e explique por que uma estação sem viagens não aparece.

:::review
