# Giro e Porto · prática leve

Você precisa de Python 3.10 ou superior com SQLite 3.25 ou superior. Extraia o ZIP inteiro em uma pasta nova e abra o terminal nessa pasta. Não há dependências para instalar. O banco fica na memória. O programa não usa a rede e não altera os CSVs.

## 1 · Antes de rodar

Leia trips.csv. CLOSED cobra uma viagem e VOID cancela a cobrança. Para cada viagem, vale a maior versão. Um reenvio idêntico conta uma vez. Quanto você cobraria de A7, B8 e C9? Trabalhe em centavos.

Anote uma linha por viagem com a versão escolhida, o estado e a cobrança. Guarde essa lista. Quando o programa mostrar o total, ela vai ajudar a descobrir se o valor de uma viagem encobriu um erro em outra.

## 2 · Giro

No Windows, use o PowerShell.

```powershell
python practice.py
python practice.py --mismatch
```

Se o Windows não encontrar python e você tiver o launcher do Python, substitua `python` por `py -3`.

No macOS ou Linux, use o Terminal.

```sh
python3 practice.py
python3 practice.py --mismatch
```

Se o comando não existir, confira se o Python está instalado. Se faltar o SQLite ou o computador for compartilhado, abra Laboratório no Open Data e use a simulação no navegador. Não é necessário mudar permissões.

- O programa interrompe uma transação e o SQLite desfaz a escrita. Confira rollback 0.
- Seis eventos geram cinco versões distintas. No replay, entram zero versões novas. C9 foi cancelada. A7 e B8 valem 1200 cada.
- Na primeira execução, o extrato confere por viagem. Na segunda, compare bank.csv e light/mismatch.csv. O total continua em 2400, mas as diferenças de A7 e B8 se compensam. O resultado é hold.

## 3 · Porto

O programa simula duas partições em memória. B8 pertence à segunda e as outras viagens à primeira. O par após next é a próxima posição a ler em cada partição, contando a partir de zero.

1. Seis eventos levam o marcador a 4 e 2. A cobrança ativa é 2400.
2. Sem novos eventos, o marcador e a cobrança permanecem iguais. O agendador passou pelo segundo ciclo.
3. Em porto/corrections.csv, a versão 2 de B8 vale 950. O reenvio da versão 1 não a substitui. As posições avançam para 4 e 4. A cobrança passa a 2150. Compare com o extrato original antes de publicar.

Agora, em uma cópia do kit, troque 950 por 850. Repita o primeiro comando. Explique por que a cobrança cai para 2050 sem mudar as posições. Acrescente uma segunda versão 2 de B8 com outro valor. O programa deve parar com ValueError antes de informar o saldo desse ciclo.

A transação, as consultas e a comparação são executadas no SQLite e em Python. Partições e ciclos são simulados. Para estudar falhas reais dos serviços, abra os relatórios do projeto P07 no portal ou use os kits completos em Linux.
