# Criar uma prática interativa

Use Node 22 e Python 3 na raiz do repositório. O compilador usa apenas a biblioteca padrão. Os ambientes Python e SQL já estão no projeto. Consulte o [plano de migração](../../MOTOR.md) e a [primeira prática](../../courses/data-engineering/2026.12/01.01/pt.md).

- `make course-preview` compila em uma pasta temporária e abre um servidor restrito a [este computador](http://127.0.0.1:19487/). Abra o endereço, edite os arquivos e reinicie o comando para recompilar. Ctrl+C encerra a prévia.
- `node tools/courses/check.mjs` testa o compilador sem navegador. `make course-check` inclui Chromium, Playwright e axe. Para um ambiente novo, use a preparação de navegador descrita em [Operação](../../OPERACAO.md).
- O servidor só expõe os artefatos da prévia. Os arquivos em courses e framework ficam fora do site publicado. Não inclua credenciais, dados de alunos ou provas sigilosas. A política de licença é a do [repositório](../../LICENSE).

## Uma aula em quatro passos

1. Consulte o [manifesto](../../courses/data-engineering/2026.12/course.json). Para ensaiar um curso, crie uma pasta em `courses/<id>/<AAAA.MM>/` com `course.json`. O id começa com letra minúscula e admite letras minúsculas, números e hífen. Mantenha schema 1 e status preview. Declare título, objetivo, pré-requisitos em PT e EN e duração estimada em minutos. A lista units determina a ordem. Cada unidade tem um id como 01.01 ou P01, título e lista requires com os ids dos pré-requisitos anteriores.
2. Crie a pasta da unidade com `pt.md`, `en.md` e `blocks.json`. Os dois Markdown têm a mesma sequência de tipos e referências. Separe os blocos por uma linha em branco. O título da aula vem do manifesto. O formato inicial suporta parágrafos com negrito e código em linha, títulos de seção com dois sinais de cerquilha e referências a componentes. HTML é texto literal.
3. Escreva uma pergunta e dê uma pista útil para quem erra. A referência a seguir usa três sinais de dois-pontos e o id da atividade em uma linha própria.

```md
Uma loja entregou **dois pedidos**. O primeiro tinha três itens e o segundo tinha um.

:::items
```

4. Defina o bloco em `blocks.json`. Use a mesma referência na tradução. Mantenha o id estável ao revisar a redação.

```json
{
  "items": {
    "type": "number",
    "title": {"pt":"Quantos itens foram entregues?", "en":"How many items were delivered?"},
    "expected": 4,
    "hint": {"pt":"Some os itens dos dois pedidos.", "en":"Add the items from both orders."},
    "feedback": {"pt":"Foram três mais um.", "en":"Three plus one makes four."}
  }
}
```

## Escolher um componente

- [Leitura](../../framework/components/reading.mjs) · text e heading vêm do Markdown. Use note para uma observação e reveal para uma explicação que o aluno pode abrir.
- [Prática](../../framework/components/practice.mjs) · choice inclui feedback por alternativa e posição correta a partir de zero. number aceita decimal com ponto ou vírgula. order recebe passos na ordem esperada e os desloca ao abrir. O aluno pode mover os passos com botões acessíveis pelo teclado.
- [Dados](../../framework/components/data.mjs) · receipt recebe pedidos com valores inteiros na moeda da aula e itens nomeados. A exibição por item repete de propósito o preço da compra. dataset oferece busca e ordenação sobre linhas sintéticas. O filtro de visualização não altera a tabela SQL.
- [Código](../../framework/components/code.mjs) · python compara a saída sem espaços nas extremidades. sql usa o id de um dataset da aula, com nomes simples de colunas, e compara linhas e ordem. Não compara nomes de colunas ou o código-fonte. As correções são formativas. Veja [Python](../../courses/data-engineering/2026.12/02.01/blocks.json) e [SQL](../../courses/data-engineering/2026.12/03.01/blocks.json).

## Para quem mantém a biblioteca

Declare o tipo no [registro](../../framework/registry.mjs), os campos e validações no [compilador](build.mjs), uma amostra bilíngue e os testes. O módulo exporta `mount(block, context)` e devolve um elemento DOM. Use `context.t(pt, en)`, `context.state` para estado efêmero do bloco, `context.report(boolean)` para o resultado local de um desafio e `context.signal` para cancelar recursos. O estado é separado por curso, edição, unidade e atividade. Os exemplos usam código inicial idêntico nos dois idiomas. Não leia dados da conta dentro de componentes.

Use nós de texto para material do autor. Não aceite caminhos de módulos ou código de interface no manifesto. Teste a navegação durante uma tarefa, indisponibilidade do recurso, reabertura, contraste, teclado, largura pequena, tradução e ausência de tráfego externo. Novas famílias não devem acrescentar arquivos ao carregamento de uma prática que não as utiliza.
