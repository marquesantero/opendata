## O acento virou dois bytes

O nome da passageira é Zoë. Na tela você lê três letras. Para gravá-las em um arquivo, o programa precisa de uma regra que converta o texto em números. Essa regra é a **codificação**.

Um byte guarda um valor de 0 a 255. Em UTF-8, os bytes de Zoë são 90, 111, 195 e 171. Os dois últimos representam juntos o ë.

:::predict

## Da tela para o disco e de volta

Use `texto.encode("utf-8")` para obter bytes e `dados.decode("utf-8")` para recuperar uma string. Alterne entre o texto e os bytes no painel.

Se o nome ocupa mais bytes do que você esperava, confira o que está contando. `len(texto)` conta pontos de código Unicode. Nos nomes deste exemplo, cada letra já vem composta e ocupa um ponto. Em outros textos, uma letra e seu acento podem ocupar dois pontos e continuar parecendo uma única letra.

:::encoding

## O tamanho dobrou?

Troque A por Á. Qual medida muda? Se a origem usasse outra codificação, o que você precisaria confirmar antes de ler o arquivo?

:::review
