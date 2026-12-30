## O que entra no notebook?

O job de entregas precisa se identificar na origem. Monte o caminho entre o ambiente, a identidade de serviço e o cofre. Alterne entre desenvolvimento e produção. Tudo aqui é fictício.

:::step-1

Ao compartilhar o notebook, a equipe pode deixar na configuração a referência ao segredo. Confira se o valor continua protegido quando o código roda, inclusive nas saídas. Se a plataforma oferecer uma identidade gerenciada adequada, verifique se ainda precisa manter um segredo fixo.

## O que sobrou na saída da célula?

O notebook foi salvo depois de uma falha. Revise a saída da célula, o log e a mensagem enviada ao suporte. Selecione os trechos que precisam ser removidos. Os marcadores são fictícios.

:::step-2

Editar o notebook não corrige uma cópia compartilhada. Em uma exposição real, restrinja o acesso, acione a resposta a incidentes, trate o segredo como exposto e preserve evidência controlada.

## Como trocar sem parar a carga?

A equipe do cofre preparou uma nova versão para uma troca programada. Teste a candidata, mude a referência ativa e verifique a carga antes de retirar a anterior. Simule uma falha no teste.

:::step-3

A troca gradual supõe que duas versões possam coexistir. Em caso de comprometimento, siga o plano de contenção. Manter uma credencial exposta ativa pode ser inaceitável.

## O novo campo vai parar no log?

O programa de diagnóstico copiou todos os campos da entrada. Faça a função devolver apenas os três nomes definidos em fields. O teste acrescenta um campo inesperado.

:::step-4

Uma lista de campos permitidos reduz o risco quando o schema muda. Valide também o conteúdo de cada campo permitido. Um texto de erro livre ainda pode incluir dados sensíveis.
