## O último nome sumiu

A equipe contou os embarques pelo número de quebras de linha. O último nome ficou de fora. Compare os arquivos no painel com a opção de mostrar as quebras.

LF é a quebra escrita como `\n`. CRLF usa `\r\n`. Ao abrir em modo texto com a configuração padrão, Python reconhece as duas.

:::predict

## Abra, percorra e feche

O painel grava o exemplo em uma pasta temporária e passa o caminho para sua função. Os dados desaparecem ao final do caso.

Em `with caminho.open("r", encoding="utf-8") as arquivo:`, o modo r abre para leitura. O bloco recuado usa o arquivo. Quando você sai do bloco, mesmo por erro ou return, o arquivo é fechado.

Percorra `for linha in arquivo:`. O teste `if linha.strip():` identifica nomes que têm algo além de espaços e quebras.

:::lines

## Linha vazia é arquivo vazio?

Compare os dois últimos cenários. Se você recebesse só o total de nomes preenchidos, saberia dizer qual arquivo chegou?

:::review
