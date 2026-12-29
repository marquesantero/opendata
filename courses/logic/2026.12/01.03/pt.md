## Uma anotação que muda

Imagine que outra pessoa vai assumir o embarque agora. O que ela precisa encontrar no quadro do cais? Além da **capacidade** do barco, interessa saber quantas pessoas já estão **a bordo** e quantos lugares continuam **livres**. Esses valores, naquele momento, descrevem o **estado** do embarque.

Se havia seis vagas e duas pessoas embarcaram, você apaga o 6 e escreve 4 no campo `livres`. Esse nome que usamos para guardar um valor que pode mudar é uma **variável**.

Leia `livres ← livres − grupo` começando pela conta à direita. Você usa o número antigo de vagas para calcular o novo. Só então guarda o resultado onde a seta aponta.

:::count

## Olhe antes e depois

Avance até o grupo B embarcar. Volte uma vez e compare os três números do painel. Qual deles ficou igual?

:::crossing

:::decision

## Um jeito rápido de achar erros

Em qualquer passo deste embarque, `a bordo + livres = capacidade`. Uma relação que deve continuar verdadeira é chamada de **invariante**. Ela funciona como uma conferência rápida.

:::invariant
