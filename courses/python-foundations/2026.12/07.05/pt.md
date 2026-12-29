## O que voltou do JSON?

A outra equipe quer um arquivo JSON com uma lista de reservas. Nesse formato, `["007", "Zoë", 2]` preserva dois textos e um número. O arquivo vazio da origem deve gerar `[]`, um documento JSON válido.

O editor já traz a leitura do CSV. Vamos acrescentar a escrita e a conferência.

:::predict

## Feche antes de reler

Use `import json`. Abra o destino com `destino.open("w", encoding="utf-8")` dentro de with. O modo w cria ou substitui o conteúdo. Use só o caminho temporário fornecido.

A outra equipe vai abrir o arquivo inteiro de uma vez. Grave a lista completa com uma única chamada a `json.dump(dados, arquivo, ensure_ascii=False)`. A última opção deixa os acentos visíveis.

Para conferir o que a equipe vai receber, abra o arquivo para leitura em outro `with` e recupere a lista com `json.load(arquivo)`.

O painel também abre o arquivo por conta própria. Confira tanto a quantidade quanto o conteúdo.

:::roundtrip

## Até onde cabe na memória?

Olhe as variáveis perto do retorno. Quantas cópias dos registros podem estar vivas ao mesmo tempo? O que aconteceria com dez milhões de reservas?

:::review
