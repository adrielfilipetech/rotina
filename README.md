# Rotina

![Tela do Rotina em modo escuro com a agenda fictícia de uma oficina de design e a atividade “Criar protótipo” em andamento](docs/rotina.png)

Agenda semanal com atividade atual, lembretes de água, timer e alarme. Funciona no navegador e salva os horários no seu computador.

## Como abrir

1. Baixe e extraia o projeto. Você precisa do [Python 3](https://www.python.org/downloads/) (3.9 ou mais recente).
2. Abra o terminal na pasta do projeto e execute o comando do seu sistema.

| Sistema | Como abrir o terminal na pasta | Comando |
| --- | --- | --- |
| Windows | Clique na barra de endereço do Explorador, digite `cmd` e pressione Enter | `py servidor.py` |
| Linux | Clique com o botão direito na pasta e escolha **Abrir no terminal** | `python3 servidor.py` |
| macOS | Clique com o botão direito na pasta no Finder e escolha **Serviços → Novo Terminal na Pasta** | `python3 servidor.py` |

3. Acesse [localhost:8000](http://localhost:8000). Mantenha o terminal e a página abertos para receber os avisos. Para parar o servidor, pressione **Ctrl+C** no terminal.

Se a porta estiver ocupada, acrescente `8001` ao comando e abra [localhost:8001](http://localhost:8001).

## Como configurar

Clique na **engrenagem** no topo. Preencha o nome e a frase de início, escolha o dia e clique em **Adicionar horário**. Informe o início, o fim e a atividade. Clique em **Salvar alterações**.

- Use horários de 24 horas, como `09:00` e `10:30`. Para o dia inteiro, use `00:00` até `24:00`.
- A agenda muda na hora. Recarregue a página para ver a abertura. Clique na mensagem para pular.
- Para ativar os avisos, clique na página e permita as notificações.

## Onde ficam os dados

Na primeira execução, o servidor cria `cronograma.md` a partir de `cronograma.exemplo.md`. O Git ignora a agenda pessoal e suas cópias `cronograma*.md`, exceto o modelo vazio. Guarde uma cópia do arquivo pessoal antes de trocar de pasta ou computador.

Você também pode editar `cronograma.md` diretamente. O app relê o arquivo a cada minuto. Em **Configurações**, o intervalo da água é dado em minutos.

Para repetir horários, crie um título como `### Manhã` com uma tabela de horários em **Blocos compartilhados**. Adicione `- usar: Manhã` nos dias desejados, fora das tabelas. Editar o bloco na engrenagem atualiza todos esses dias.
