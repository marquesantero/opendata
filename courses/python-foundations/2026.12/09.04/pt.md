## Outra pessoa consegue repetir?

O pacote do kit usa od-fares, uma pequena dependência didática fornecida junto com o curso. O arquivo requirements.txt pede exatamente `od-fares==1.0.0`. O arquivo .whl, chamado wheel, contém o código instalável. Você pode ler a cópia do código antes de instalar.

Use o Python da pasta .venv com `-m pip install --no-index --find-links wheels -r requirements.txt`. O pip procura o arquivo na pasta wheels. O guia traz os comandos completos. Não é preciso publicar nada.

:::predict

## Compare as versões

No navegador, compare a versão solicitada com uma lista de pares de nome e versão. O nome já vem padronizado e aparece no máximo uma vez. Para este exercício, compare os textos exatamente.

Se outra pessoa precisar repetir sua instalação, o que ela consegue descobrir com `-m pip freeze`? A lista mostra as versões dos pacotes instalados naquele ambiente. Anote também a versão do Python e o sistema operacional, que ficam fora dessa lista.

:::versions

## Faça a entrega

Siga o README até gerar report.json e confira as três contagens. Mude a capacidade de cinco para seis e antecipe o novo número de viagens. Repita em uma segunda pasta vazia usando o ZIP original.

Entregue um roteiro curto, as versões e as duas saídas. O painel verifica sua comparação de versões. O teste no computador e a revisão por outra pessoa ficam separados.

:::review
