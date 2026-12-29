## Qual Python está rodando?

A instalação terminou sem erro, mas sua colega ainda vê `ModuleNotFoundError`. Antes de instalar o pacote de novo, vale conferir se o Python que roda o programa é o mesmo que recebeu o pacote.

Isso faz diferença quando o projeto usa um **ambiente virtual**. Ele aproveita uma instalação de Python que já existe e mantém os pacotes do projeto separados dos demais.

O módulo sys informa qual executável iniciou o processo, sua versão e a pasta usada pelo ambiente. O painel usa dados fictícios de diagnósticos. Nenhum comando do navegador instala Python no seu computador.

:::predict

## Leia o diagnóstico

Em um ambiente criado com venv, `sys.prefix != sys.base_prefix`. Para conferir a versão, Python compara tuplas da esquerda para a direita. Por isso `(3, 10) > (3, 9)`. A comparação como texto pode enganar.

Neste exercício, aceite apenas um ambiente virtual com Python 3.10 ou superior. Na máquina real, use `sys.version_info[:2]` para obter os dois números.

:::environment

## Crie um ambiente no computador

Abra um terminal na pasta onde extraiu README.md. No Linux ou macOS use `python3 -m venv .venv`. No Windows, use `py -3 -m venv .venv`. O guia do kit mostra como conferir a versão primeiro e como chamar o executável criado em cada sistema.

Use o interpretador da pasta .venv para executar diagnostico.py. Guarde a saída e confira o caminho antes de seguir. Se estiver só com o celular, termine a simulação e reserve a parte do terminal para depois.

:::review
