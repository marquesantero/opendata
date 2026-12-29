## Por onde começar a ler o erro?

O leitor recebeu `"3\n"`. O último caractere representa uma quebra de linha. Na passagem para a bilheteria, alguém decidiu remover sempre o último caractere. Um registro veio sem a quebra.

Quando o programa para, como descobrir quem entregou o texto à bilheteria? Leia o **traceback** de baixo para cima. A última linha identifica o erro. Logo acima dela, procure a instrução que falhou e depois a chamada que forneceu o argumento. Os números remetem às linhas do editor.

:::predict

## Encontre o primeiro valor errado

Execute o programa e use os links no traceback. O texto já chegou vazio à função ou perdeu um dígito lá dentro? Selecione a linha que prepara o valor e clique em **Próxima passagem**. Compare com a entrada.

O método `strip()` remove espaços e quebras das extremidades, preservando os dígitos. Todos os registros desta aula representam números inteiros.

:::diagnose

## O programa terminou. A conta está certa?

Volte ao código inicial e selecione o caso de dois dígitos. Por que verificar apenas se o programa terminou deixaria passar uma cobrança errada?

:::review
