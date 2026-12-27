# Plano de evolução do Open Data

O aluno precisa conseguir partir de uma compra, construir uma solução e defendê-la quando mudam os dados. A próxima versão mantém a Rede Farol, as rotas compartilhadas e o acesso sem conta. Acompanhe as entregas no [roadmap](ROADMAP.md).

## Como vamos verificar as duas revisões

T identifica os dez pontos da revisão técnica e P os dez da pedagógica, na ordem em que apareceram. A linha de base é dca5e92. Cada entrega inclui os dois idiomas, tela estreita e ampla, teclado e os três temas. Uma entrega de código pode ser validada antes de sua hipótese de aprendizagem.

### A · Publicação reproduzível

- T1 e T2. Executar todos os testes locais de navegador em PR e antes do deploy. Isolar APIs públicas numa rotina agendada. Reconstruir Python e SQL com lockfiles, confrontar runtimes, editores e avisos com o Git. Manter o runtime no site enquanto o acesso direto for útil.
- T3. Adotar MIT no código próprio e CC BY-NC-SA 4.0 no material didático próprio por decisão do mantenedor. Identificar exceções e conferir ambos os idiomas dos kits.
- T7 e T10. Unificar testes e geração, acompanhar dependências, validar links e sintaxe, documentar a limpeza dos pacotes locais. Nunca remover arquivos do aluno ao regenerar.

### B · Portal confiável

- T4 e T5. Separar scripts, explicitar origens e tratamento de falhas. Conferir entradas como texto, inclusive CSV. Testar navegação por teclado, anúncio de rota e busca, contraste e largura. Não quebrar workers, WebAssembly nem o editor.
- T6. Separar navegação, revisão e persistência. Medir o custo da página inicial. Adiar dados de projetos pesados preservando busca e links. Avaliar rotas estáticas pela necessidade de indexação antes de alterar URLs públicas.
- T8. Oferecer cópia local com versão, escopo explícito e validação anterior à gravação. Confirmar restauração e testar arquivo inválido. Projetos e evidências precisam continuar disponíveis para download próprio.

### C · Entrada e orientação

- P1. Pequenos programas editáveis de uma ideia por vez antes de terminal e Git. Praticar leitura e filtro antes da definição de tabelas. Conferir erro, correção e tarefa sem molde.
- P2, P3 e P5. Usar os IDs da grade como referência para trilhas, projetos e biblioteca. Exibir pré-requisitos, opção de tentar o projeto, diagnóstico com revisão dirigida, percurso essencial e extensões. Separar estimativa editorial de duração observada.
- Direção visual. Aproveitar a tipografia e as tintas do portal (papel #fffdf5, tinta #152f36, mar #00695e, foco #a54b0d, fundo #f6f9f8 no claro). Em vez de outra vitrine de cartões, abrir uma atividade por vez junto à área. Compor da esquerda para a direita em tela larga e em coluna única no celular. Deixar o farol e as ilustrações existentes em destaque.

### D · Domínio e transferência

- P6, P7 e P9. Quatro revisões cumulativas após P03, P06, P09 e P12 com novas amostras reproduzíveis, justificativa, correção explicada e retorno posterior. Separar dados, cálculos e testes de referência. Preservar o caso pequeno para conferência manual.
- P4 e P8. Ligar a simulação ao trabalho com arquivos, SQL e processos reais. Incluir decisões de privacidade no Brasil, com fonte primária. Laboratórios opcionais devem indicar instalação, entradas, resultado, falha e recuperação.
- P4 e P6. Manter o incidente do P12 e acrescentar uma entrega técnica independente, com outra empresa, mudança de requisito, testes de regressão, reprodução e revisão humana. Não conceder certificação automática.

### E · Aprendizagem observada e publicação

- P10 e T9. Fornecer ficha docente imprimível, rubrica com exemplos e alternativa local às APIs. Registrar edição e mudanças visíveis. Pilotar com perfis distintos, sem inventar respostas ou tempos.
- Critério de release. Validação local completa, revisão do diff, PR com CI verde e conferência do Pages. Registrar em separado qualquer indisponibilidade externa. Nunca confundir ter passado nos testes com ter formado um profissional.

## Decisões de continuidade

Preservar a base atual de 74 aulas e 12 projetos e adicionar atividades vinculadas. Um aluno experiente pode entrar em qualquer ponto. Medir antes de substituir o roteador, exigir serviços pagos ou tornar a instalação obrigatória. Reavaliar a sequência após observar o primeiro exercício sem ajuda e uma nova tentativa com dados diferentes.
