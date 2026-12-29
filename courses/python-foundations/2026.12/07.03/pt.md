## O último nome sumiu

A equipe contou os embarques pelo número de quebras de linha. O último nome ficou de fora. Compare os arquivos no painel com a opção de mostrar as quebras.

Dois arquivos podem mostrar as mesmas linhas no editor e ocupar tamanhos diferentes. No fim de cada linha, um pode usar só `\n` (LF) e o outro, `\r\n` (CRLF). Ao abrir o arquivo em modo texto com a configuração padrão, o Python reconhece as duas formas de pular uma linha.

:::predict

## Abra, percorra e feche

O painel grava o exemplo em uma pasta temporária e passa o caminho para sua função. Os dados desaparecem ao final do caso.

Em `with caminho.open("r", encoding="utf-8") as arquivo:`, o modo r abre para leitura. O bloco recuado usa o arquivo. Quando você sai do bloco, mesmo por erro ou return, o arquivo é fechado.

Percorra `for linha in arquivo:`. O teste `if linha.strip():` identifica nomes que têm algo além de espaços e quebras.

:::lines

## Linha vazia é arquivo vazio?

Compare os dois últimos cenários. Se você recebesse só o total de nomes preenchidos, saberia dizer qual arquivo chegou?

:::review
