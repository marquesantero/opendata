## O teste pode escrever no painel da loja?

No simulador, a equipe quer testar o programa que vai para produção. Aponte `dev` para a pasta de `prod` apenas na simulação e examine o plano. Que dados o teste poderia alterar? Separe os destinos e compare as identidades.

:::step-1

Imagine que o teste receba por engano o caminho do painel da loja. Validar o caminho ajuda a perceber a troca. Quem impede a escrita é o destino ao conferir as permissões. Use uma identidade por ambiente, com acesso de escrita só ao destino correspondente.

## O que fica depois que o container termina?

O container reúne o Python e o programa. Teste a execução sem a pasta de saída montada. Depois conecte uma pasta externa e simule a remoção do container. Confira o Dockerfile do kit.

:::step-2

Com o sistema de arquivos somente para leitura, a gravação sem montagem falha. O digest fixa a imagem base. Este programa usa a biblioteca padrão. Revise a imagem periodicamente e injete segredos por um mecanismo próprio do ambiente.

## O plano cria o quê?

Compare os dois recursos descritos em main.tf. Provoque uma colisão de caminhos e veja qual condição impede a mudança. O painel faz uma prévia didática. O kit inclui o arquivo para testar com Terraform.

:::step-3

Os recursos terraform_data guardam metadados no estado local. Criar um job real exigiria recursos e permissões da plataforma. Revise o plano antes de aplicar e proteja o estado.

## E se alguém digitar prdo?

O programa rejeita ambientes desconhecidos, mas o destino ficou fixo em produção. Use a variável env para separar os dois caminhos e rode os testes.

:::step-4

Um erro de digitação deve interromper a execução antes da escrita. Evite escolher produção como valor padrão.
