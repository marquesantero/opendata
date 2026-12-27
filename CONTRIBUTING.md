# Contribuições / Contributing

## Português

Você pode explicar onde travou, corrigir uma tradução, propor outro exercício ou contribuir com uma aula inteira. Para um assunto novo, comece em [Discussões](https://github.com/marquesantero/opendata/discussions) com o público, o conhecimento prévio e uma decisão que o aluno deverá conseguir tomar ao final.

Para comunicar um problema, inclua o link da aula, a etapa, o idioma, o que tentou, o resultado e o que esperava. Use dados fictícios. Evite informações pessoais, credenciais, dados de clientes e capturas de ambientes internos.

1. Faça um fork e crie uma branch a partir da `main`. Consulte o [guia editorial](docs/guia-editorial.md) e a [estrutura](docs/estrutura.md).
2. Edite a fonte da atividade nos dois idiomas quando possível. Se precisar de ajuda com uma tradução, indique isso no PR. Mantenha os IDs e os links existentes. Se alterar a grade, rode `node tools/grade.cjs --write`.
3. Mostre um caso em que a solução funciona e outro em que falha. Explique o que observar. Verifique em tela estreita, com teclado e nos temas claro, escuro e rosa.
4. Execute `bash tools/check.sh`. No pull request, descreva o efeito para o aluno e o que conseguiu testar. Não inclua dependências locais ou ZIPs de versões do portal.

A publicação acontece automaticamente após o merge na `main` e a validação do site. Para problemas de segurança, use o canal privado indicado em [SECURITY.md](SECURITY.md).

## English

Report confusing steps, improve translations or contribute lessons. For a new topic, open a [discussion](https://github.com/marquesantero/opendata/discussions) describing the audience, prerequisites and a decision the learner should be able to make.

When reporting a problem, include the lesson link, step, language, steps to reproduce, expected outcome and actual outcome. Use fictional data and remove private information.

1. Fork the repository and branch from `main`. Review the [curriculum](docs/curriculum.md).
2. Update both languages when possible. Mention any translation help you need in the PR. Preserve existing IDs and links. After curriculum changes, run `node tools/grade.cjs --write`.
3. Include a passing case and a failing case. Explain what to look for. Check the keyboard experience, narrow screens and all three themes.
4. Run `bash tools/check.sh`. Explain the change and what you tested in your pull request. Leave local dependencies and portal archives out of the PR.

GitHub Pages publishes after a merge to `main` passes validation. Report security concerns privately as described in [SECURITY.md](SECURITY.md).

## Verificação de uma versão / Release checks

Use Node 22.22.1, Python 3.13 e GNU Make. Execute na raiz.

- `make setup` instala os dois lockfiles e o Chromium. Para um navegador já instalado, use `CHROMIUM=/caminho/do/chromium make browser` após instalar as dependências npm.
- `make kits` regenera os arquivos em ordem de dependência, inclusive os ZIPs em inglês. Revise o diff e rode `make check`.
- Ao atualizar um runtime, fixe a versão no pacote e no lockfile, confira as licenças e extensões e rode `make runtimes`. Revise o diff antes do commit. Use `make verify` para reconstruir em uma pasta temporária, comparar com os arquivos do portal e rodar os testes de navegador. O JavaScript e os avisos são conferidos byte a byte. A verificação do DuckDB compara o SHA-256 de cada módulo WebAssembly descompactado, pois distribuições da mesma versão do Node podem usar compactadores diferentes.
- `make online` também consulta IBGE e Banco Mundial. Essa etapa roda semanalmente, separada da publicação. Registre serviço e horário quando uma consulta falhar.
- Os antigos Open-Data-*.zip na raiz são cópias locais ignoradas. Confira o conteúdo de cada cópia antes de removê-la manualmente. Preserve os kits versionados dentro de docs.
- Ao contribuir, confirme que pode disponibilizar seu trabalho nos termos de [LICENSE](LICENSE). Não inclua dados de alunos ou segredos.

Run `make setup`, then `make verify` on a clean checkout. Use `make kits` for fixtures and `make runtimes` for editor and runtime updates. Review generated changes before committing. The separate `make online` check uses live public APIs. Contributions must be compatible with [LICENSE](LICENSE).
