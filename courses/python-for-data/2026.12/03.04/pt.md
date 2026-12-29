## Combine as regras antes de programar

A equipe aceita quantidades inteiras a partir de zero. Os espaços nas pontas podem sair. Um campo vazio, um número negativo ou um texto como "duas" precisa de revisão. Aqui vamos aceitar somente os algarismos de 0 a 9.

:::raw

:::check

## Teste antes de converter

`s.isdecimal()` verifica se o texto tem um ou mais algarismos decimais. `s.isascii()` restringe os caracteres ao conjunto ASCII, que inclui os dígitos de 0 a 9. Use `and` quando as duas condições precisarem ser verdadeiras.

:::parse

## Separe as pendências

`n is None` pergunta se o valor está ausente. Um `continue` dentro de um laço pula direto para o próximo registro. Assim uma linha ruim não impede a leitura das outras.

:::reject

## Uma soma correta pode esconder um erro

Outra equipe descartou tanto o zero como os dois inválidos. O total continua 12.

:::predict
