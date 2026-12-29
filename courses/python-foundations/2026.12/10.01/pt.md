## Ainda há exemplares na estante?

Na biblioteca da ilha, duas escolas pedem o mesmo título. Antes de prometer a entrega, a equipe quer simular uma retirada. Nenhum livro deve sair da estante durante a consulta.

Se A tem três exemplares e uma escola pede dois, a equipe pode dizer quanto sobraria sem mexer no estoque. Use `{"A": 3, "B": 5}` para consultar o saldo de cada filial e use uma função para simular a retirada.

:::predict

## Faça uma simulação

Aceite o pedido inteiro quando ele for positivo e couber na estante. Em caso de recusa, devolva o saldo original. Os números de entrada são inteiros e o saldo inicial é válido.

O painel faz duas consultas à mesma filial. A segunda precisa partir do saldo original. Separe a conta da consulta ao dicionário. Uma **função pura** depende só dos argumentos e não altera nada fora dela.

:::preview

## Quem deve guardar o saldo?

Compare os dois resultados do primeiro caso. Agora imagine que chegou a hora de efetivar a retirada e registrar uma devolução depois. Onde você guardaria o saldo entre as duas chamadas?

:::review
