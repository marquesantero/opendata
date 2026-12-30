## O serviço voltou. Quanto ficou para trás?

A falha ocorreu às 10h30. A última cópia recuperável corresponde às 10h10. O sistema ligou às 10h55, mas o financeiro só validou a retomada às 11h05. Marque os dois intervalos relevantes.

:::step-1

O intervalo entre a cópia e a falha indica quanto você pode ter perdido. Se o histórico ficou guardado e íntegro, talvez dê para refazer os eventos desse período. Antes de prometer essa recuperação, teste a restauração da cópia e o replay na mesma sequência.

## Uma restauração mais rápida resolve os dois problemas?

A equipe aceita perder até 15 minutos e ficar até 45 minutos sem o serviço. Compare três ensaios com a mesma hora de falha. Escolha o que passa nas duas metas.

:::step-2

Registre o último ponto comprovado por um teste. A simples existência de backups agendados não diz se os arquivos podem ser lidos e reconciliados.

## O alarme verifica a janela certa?

O script usa datetime e devolve dois valores booleanos na ordem RPO, RTO. A segunda conta começou no horário da cópia. Corrija o início e teste uma retomada que termina no dia seguinte.

:::step-3

A validação das 11h05 ocorre 35 minutos após a falha. O intervalo entre a cópia e a validação inclui 20 minutos em que o serviço ainda funcionava.

## Como outra equipe vai entender a escolha?

Escreva um registro de decisão de arquitetura, ou ADR. Selecione um plano de recuperação, descreva o risco que aceitou e marque uma data para rever o teste com os responsáveis.

:::step-4

O registro preserva o contexto da decisão. Guarde novas medições em uma revisão posterior, para que seja possível entender por que a equipe mudou o plano.
