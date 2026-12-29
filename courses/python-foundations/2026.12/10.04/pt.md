## Uma política para cada balcão

A unidade da praça permite uma renovação. A da praia permite duas. As duas registram a operação da mesma forma. O que precisa variar é a permissão.

Em F05 você passou uma função para decidir quais reservas cabiam. Vamos usar a mesma ideia. Uma **política** é a função que recebe a contagem atual e responde True ou False.

:::predict

## Passe a regra como argumento

Em `renovar(usadas, regra)`, chame `regra(usadas)` uma vez. Se a resposta for positiva, devolva a contagem acrescida de um. Caso contrário mantenha a contagem. As entradas são inteiros não negativos.

O painel passa duas políticas e repete a primeira com a mesma entrada. Se você guardar o saldo fora da função, uma chamada pode interferir na próxima.

:::renew

## O que muda no feriado?

Como suspender todas as renovações em um feriado sem editar renovar? Escreva a regra e anote quais testes devem mudar.

:::review
