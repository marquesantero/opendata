# Biblioteca

Use a Biblioteca para distribuir materiais que a pessoa lê, baixa ou abre em outro site. Aulas interativas, trilhas e projetos com progresso ficam em [Cursos](../courses/).

## Publicar um arquivo ou um link

1. Escolha um identificador único em letras minúsculas, números e hífens. Comece com uma letra e reserve o prefixo `path-` para os endereços antigos.
2. Inclua uma entrada em [materials.json](materials.json) com título e descrição nos dois idiomas. Use a entrada do guia de JOIN como modelo.
3. Para arquivos, salve cada versão nesta pasta e informe o nome em `file`. Use `pdf` para .pdf, `word` para .docx ou .doc e `markdown` para .md. Use nomes simples, sem espaços ou subpastas. Só os arquivos listados entram na prévia do motor.
4. Para referências externas, use `format` igual a `link` e um campo `url` com endereço HTTPS em cada idioma. Confira o destino, a licença de distribuição e o acesso sem credenciais.
5. Execute `node tools/courses/check.mjs` e abra a [prévia em português](http://127.0.0.1:19487/#/pt/library) e a [prévia em inglês](http://127.0.0.1:19487/#/en/library) depois de iniciar `python3 tools/courses/serve.py`.

## Notebooks

Os assuntos para busca e os caminhos dos arquivos vêm de [modulos.js](../docs/modulos.js), gerado pelo [indexador](../tools/indexar_modulos.py). Confira a descrição nos dois idiomas no [compilador da Biblioteca](../tools/courses/library.mjs). Use a pasta no GitHub para instruções, scripts e dados auxiliares. O link do notebook abre o arquivo principal.

O título do material abre o arquivo no GitHub. A busca usa os assuntos dos módulos como palavras-chave. Mantenha a lista de materiais sem trilhas, sequência de aulas, páginas de módulos ou progresso.
