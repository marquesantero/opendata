## O que precisa continuar disponível amanhã?

Hoje a equipe pede relatórios SQL. Amanhã talvez precise refazer o processamento a partir de fotos e arquivos recebidos. Monte um caminho, mude o pedido e retire um componente. Observe qual capacidade desaparece.

:::step-1

A equipe pode manter o arquivo bruto ao lado do warehouse. Se amanhã pedirem a tabela como estava ontem, confira também a retenção. Para voltar àquela versão, ainda precisam existir os dados e os metadados que dizem quais arquivos faziam parte dela.

## Uma consulta pegou metade do lote

A versão 1 tem dois arquivos que somam 200. Na versão 2, ambos mudam. Publique um arquivo por vez e leia durante a troca. Repita mantendo a versão antiga até a nova ficar completa.

:::step-2

Uma lista de arquivos pode misturar versões. Neste modelo, o catálogo troca a referência em uma operação atômica e cada consulta fixa um snapshot. Leitores antigos precisam dos arquivos antigos até terminarem.

## Quem cuida disso às três da manhã?

Compare três propostas para a Farol. Veja quem coordena as escritas, onde a consulta compete por recursos e como seria a saída para outro fornecedor. Mude a exigência e registre o que poderia retirar.

:::step-3

Às três da manhã, quem consegue impedir que uma consulta pesada atrase o painel? Procure na proposta quem controla as filas, quanto custa separar os recursos e como recuperar a última versão. Se a equipe trocar de fornecedor, quais dados e definições ela consegue levar?

## O teste de compute escolhe o armazenamento?

Use as mesmas execuções do P10. A consulta mostra o melhor tempo. Troque pelo pior de cada configuração, mantendo workers e custo total. Confira quais informações ainda faltam.

:::step-4

A e B neste CSV são configurações de compute do P10. O arquivo não mede leituras simultâneas, portabilidade ou vazão de ingestão. Não use seus tempos como previsão para os desenhos do P11.
