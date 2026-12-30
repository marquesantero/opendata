## O que vale guardar no histórico?

Uma colega vai ler os mesmos pedidos em outro computador. Que arquivos ela precisa encontrar no histórico para repetir seu trabalho? Inclua o programa e as regras de exclusão. Deixe de fora as credenciais, os resultados da execução e a pasta do ambiente virtual.

:::select

O Git guarda versões de um projeto. Primeiro você escolhe as alterações com `git add`. Essa seleção é o **stage**. As regras em `.gitignore` ajudam a evitar inclusões acidentais.

## Como voltar a uma versão que funcionava?

Um **commit** dá um identificador à versão que você preparou. Faça um commit e depois edite o arquivo. Compare o conteúdo salvo com o que está aberto.

:::commit

Salvar um arquivo no editor muda a cópia de trabalho. O Git só registra uma nova versão quando você faz outro commit. `git diff` mostra o que mudou desde a última seleção.

## E se outra pessoa estiver usando a versão atual?

Uma **branch** dá um nome a uma linha de trabalho. Abra uma chamada mensagem, melhore o aviso e registre a mudança. Depois volte para main e veja qual texto aparece.

:::branch

A branch aponta para um commit. `git switch` muda a branch em uso e atualiza os arquivos. Neste exemplo, a cópia está limpa antes de voltar para main.

## A mudança chegou à equipe. E agora?

Integre a melhoria em main. Imagine que outro programa procura exatamente a mensagem antiga. Desfaça a alteração preservando o registro do que aconteceu.

:::revert

`merge --ff-only` só avança se a sequência for direta. Se main também mudou, pare e compare os históricos. `git revert` cria um novo commit que desfaz outro. O commit anterior continua disponível.
