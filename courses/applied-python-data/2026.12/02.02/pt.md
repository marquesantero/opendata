## Uma linha interrompe o lote?

O arquivo de viagens contém um documento JSON por linha. Um aparelho desligou durante a escrita. A equipe quer preservar os registros seguintes e saber qual linha pedir de volta.

Em JSON Lines cada linha pode ser analisada isoladamente. Em um documento JSON único com uma lista, um colchete perdido pode impedir a leitura de tudo. O laboratório recebe linhas da origem A.

:::predict

## No navegador

Imprima o número de aceites e a lista de falhas na ordem recebida. Use A:linha:JSON para sintaxe inválida, A:linha:FIELD para objeto ausente ou sem bikes, A:linha:TYPE para valor que não seja inteiro não negativo. Comece em 1.

**Por que o erro aparece no meio?**

Experimente `json.loads('{}')` e `json.loads('{')` separadamente. O primeiro produz um dicionário vazio. No segundo o analisador nem chega a construir um objeto. Essas falhas precisam de encaminhamentos diferentes.

:::bike-json

## Agora é com você

Conte os motivos com Counter e mostre que aceites e falhas somam o recebido. Repita com a origem B. Qual identificador precisa acompanhar a linha 2?

:::review
