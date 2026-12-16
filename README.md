# Rotina

Mini app que mostra qual tarefa fazer agora, avisa com notificação e som quando o bloco muda e lembra de beber água. Tudo roda no navegador, sem Docker e sem instalar nada.

## Arquivos

| Arquivo        | Para que serve                                                         |
| -------------- | ---------------------------------------------------------------------- |
| `rotina.html`  | O app (HTML, CSS e JS em um arquivo só)                                |
| `cronograma.md`| Seus horários. É aqui que você edita                                   |
| `README.md`    | Este guia                                                              |

O app lê o `cronograma.md` quando é aberto por `http://localhost`. Se você abrir o `rotina.html` com dois cliques (endereço `file://`), o navegador bloqueia a leitura e o app usa uma cópia embutida dos horários. O rodapé da lista mostra qual fonte está em uso.

---

## Recursos do app

- **Abertura:** ao abrir, duas frases aparecem em fade, 4 segundos cada. Clique para pular.
- **Alertas ligados por padrão:** não há mais botão de ativar. O navegador só libera o som depois do primeiro clique ou tecla em qualquer lugar da página; até lá o botão do topo mostra **Liberar som**. Quando tudo está liberado, ele mostra **Alertas ativos**.
- **Troca de bloco e água no mesmo minuto** geram um único aviso (nome do bloco mais o lembrete de água), porque o macOS só exibe o último banner quando duas notificações chegam juntas.
- **Timer e Alarme:** os botões do topo abrem uma janela para escolher os minutos ou o nome e o horário. Cada um vira um bloco abaixo do aviso de água, com contagem regressiva e o botão **Cancelar**. Ao disparar, aparece o aviso grande, a notificação do sistema e um som de alarme que se repete por cerca de 25 segundos. Timers e alarmes sobrevivem a recarregar a página, mas não a fechar o app depois do horário.
- **Contador do ano:** ao lado da data aparece `dia atual/dias restantes` (por exemplo, `335/30`).
- **Log:** o quadro recolhido abaixo da lista registra trocas de bloco, água, timers, notificações, permissões, som bloqueado e períodos em que o relógio ficou parado (janela em segundo plano ou Mac em repouso). Abra para conferir quando um aviso não chegar.

---

## 1. Editando o cronograma

Abra o `cronograma.md` em qualquer editor (Obsidian, TextEdit, VS Code), altere e salve. O app recarrega o arquivo sozinho a cada minuto. Para ver na hora, recarregue a página (Cmd+R).

### Mudar um horário ou uma atividade

Cada linha de tabela é um bloco:

```markdown
| Horário     | Atividade        |
| ----------- | ---------------- |
| 09:00–10:20 | Thumbnails 1 e 2 |
```

Regras:

- O horário usa o formato `HH:MM–HH:MM`. Tanto o traço longo (–) quanto o hífen (-) funcionam.
- A ordem das linhas não importa. O app ordena pelo horário de início.
- Deixe o cabeçalho (`Horário | Atividade`) e a linha de traços como estão.
- Para apagar um bloco, apague a linha inteira.
- Um bloco que vai até a meia-noite termina em `24:00`.

### Dia livre

Use `Livre` no lugar do horário para ocupar o dia todo:

```markdown
| Horário | Atividade                  |
| ------- | -------------------------- |
| Livre   | Descanso, lazer e preparos |
```

### Blocos compartilhados (editar uma vez, mudar vários dias)

Na seção `## Blocos compartilhados` ficam trechos que se repetem, como a rotina matinal. Cada um é um título `###` com uma tabela:

```markdown
### Rotina matinal

| Horário     | Atividade        |
| ----------- | ---------------- |
| 07:00–07:15 | Cuidar dos gatos |
```

Em qualquer dia, inclua o bloco com uma linha `- usar:` e o nome exato do título:

```markdown
### Terça-feira — trabalho

- usar: Rotina matinal

| Horário     | Atividade              |
| ----------- | ---------------------- |
| 15:30–16:00 | Prospecção de clientes |
```

Você pode misturar `- usar:` e tabelas no mesmo dia, quantas vezes quiser.

### Adicionar ou renomear dias

Cada dia é um título `###` dentro de `## Dias da semana`, no formato `### Nome-do-dia — tema`. O app reconhece o dia pelo começo do nome (Segunda, Terça, Quarta, Quinta, Sexta, Sábado, Domingo), com ou sem acento. O tema depois do traço aparece como subtítulo da lista.

### Intervalo do aviso de água

Na seção `## Configurações`, mude o valor da linha de água (em minutos). O padrão é 10, e os avisos tocam nos minutos cheios do relógio (:00, :10, :20…).

### Se algo estiver errado

O app mostra uma caixa de avisos abaixo da lista quando encontra problemas. Os mais comuns:

| Aviso                                  | Causa                                                    |
| -------------------------------------- | -------------------------------------------------------- |
| Horário não entendido                  | Formato fora de `HH:MM–HH:MM` (ex.: faltou os dois pontos) |
| Bloco compartilhado não encontrado     | O nome depois de `usar:` é diferente do título `###`     |
| Dois blocos se sobrepõem               | Horários que se cruzam no mesmo dia                      |
| Dia não reconhecido                    | Título do dia não começa com o nome de um dia da semana  |
| Fulano não está no cronograma          | Falta a seção do dia                                     |

Se o arquivo ficar inacessível depois de ter carregado uma vez, o app mantém o último cronograma válido.

---

## 2. Deixar o app rodando só no seu Mac

O servidor é o `http.server` do Python, que já vem no macOS. Ele usa poucos MB de memória e quase nenhum processador, e fica restrito a `127.0.0.1`: ninguém na rede consegue acessar.

### Passo 1 — Pasta fora de Documentos

O macOS protege Documentos, Mesa e Downloads, e serviços em segundo plano costumam ser bloqueados ali. Use uma pasta simples na sua pasta pessoal:

```bash
mkdir -p ~/Rotina
cp ~/Documents/codigos/rotina/rotina.html ~/Rotina/index.html
cp ~/Documents/codigos/rotina/cronograma.md ~/Rotina/cronograma.md
```

Ajuste o caminho de origem se os arquivos estiverem em outro lugar. O arquivo do app precisa se chamar `index.html` nesta pasta.

### Passo 2 — Criar o serviço que inicia com o Mac

```bash
cat > ~/Library/LaunchAgents/com.rotina.server.plist <<EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key><string>com.rotina.server</string>
  <key>ProgramArguments</key>
  <array>
    <string>/usr/bin/python3</string>
    <string>-m</string><string>http.server</string>
    <string>8000</string>
    <string>--bind</string><string>127.0.0.1</string>
    <string>--directory</string><string>$HOME/Rotina</string>
  </array>
  <key>RunAtLoad</key><true/>
  <key>KeepAlive</key><true/>
  <key>StandardErrorPath</key><string>/tmp/rotina.err</string>
  <key>StandardOutPath</key><string>/tmp/rotina.out</string>
</dict>
</plist>
EOF

launchctl bootstrap gui/$(id -u) ~/Library/LaunchAgents/com.rotina.server.plist
```

Se o Terminal pedir para instalar as Ferramentas de Linha de Comando, aceite e repita o comando depois.

### Passo 3 — Conferir

```bash
lsof -i :8000
cat /tmp/rotina.err
```

O `lsof` deve mostrar uma linha com `Python` escutando na porta 8000, e o `cat` não deve mostrar nada. Depois abra:

```
http://localhost:8000
```

O rodapé da lista deve dizer `Cronograma: cronograma.md`. Se disser "embutido", o arquivo `cronograma.md` não está na pasta `~/Rotina`.

### Passo 4 — Transformar em app (Safari)

Com a página aberta no Safari, vá em **Arquivo → Adicionar ao Dock**. Você ganha um ícone no Dock e uma janela própria. Mantenha o app aberto (pode minimizar com Cmd+H): se fechar a janela, os avisos param.

### Passo 5 — Liberar notificações e som

1. Abra o app e clique em qualquer lugar da página. O navegador só libera o som depois do primeiro clique ou tecla. Se o botão do topo mostrar **Liberar som**, clique nele.
2. Aceite o pedido de permissão de notificações.
3. Em **Ajustes do Sistema → Notificações**, escolha o Safari (ou o app criado) e ative "Permitir notificações". Use o estilo "Alertas" se quiser que a notificação fique na tela até você fechar.
4. Se usa modos de Foco (Não Perturbe), libere o app nas exceções.
5. Use o botão **Testar aviso de bloco** para conferir som e aviso sem esperar a hora virar.

---

## 3. Dia a dia

### Atualizar depois de editar

Se você edita os arquivos em `~/Rotina`, não precisa fazer mais nada: o app relê o `cronograma.md` sozinho.

Se você mantém os originais em outra pasta (como Documentos), crie um atalho que copia os dois arquivos:

```bash
echo "alias rotina-atualizar='cp ~/Documents/codigos/rotina/rotina.html ~/Rotina/index.html && cp ~/Documents/codigos/rotina/cronograma.md ~/Rotina/cronograma.md'" >> ~/.zshrc
source ~/.zshrc
```

Depois é só rodar `rotina-atualizar`. Se você já tinha criado esse atalho antes, o novo substitui o antigo porque vem por último no arquivo.

### Parar, reiniciar ou remover o serviço

```bash
# parar
launchctl bootout gui/$(id -u) ~/Library/LaunchAgents/com.rotina.server.plist

# iniciar de novo
launchctl bootstrap gui/$(id -u) ~/Library/LaunchAgents/com.rotina.server.plist

# remover de vez
launchctl bootout gui/$(id -u) ~/Library/LaunchAgents/com.rotina.server.plist
rm ~/Library/LaunchAgents/com.rotina.server.plist
```

Se o `bootstrap` reclamar de "Input/output error", o serviço já existe: rode o `bootout` primeiro e depois o `bootstrap`.

### Medir o consumo

```bash
ps -o rss,pcpu,command -p $(pgrep -f "http.server 8000")
```

`RSS` é a memória em KB e `%CPU` é o uso do processador.

---

## 4. Problemas comuns

| Problema                                           | O que fazer                                                                                  |
| -------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| O navegador não conecta em `localhost:8000`        | Rode `lsof -i :8000`. Sem resultado, o serviço não subiu: veja `cat /tmp/rotina.err`         |
| Página em branco ou "Not Found"                    | Confira `ls ~/Rotina`: o arquivo do app deve se chamar `index.html`                          |
| Rodapé diz "embutido"                              | `cronograma.md` não está em `~/Rotina`, ou você abriu por `file://`                          |
| Editei o cronograma e nada mudou                   | Aguarde até 1 minuto ou recarregue com Cmd+R. Confira a caixa de avisos abaixo da lista      |
| Sem som                                            | Clique em qualquer lugar da página (ou em **Liberar som**) depois de recarregar              |
| Notificação do sistema não aparece                 | Veja o passo 5: permissão do navegador, Ajustes do Sistema e modo Foco                       |
| Avisos pararam                                     | O app foi fechado. Reabra pelo Dock; o log mostra quando o relógio ficou parado              |
| Fontes diferentes de Lora e Inter                  | As fontes vêm do Google Fonts: sem internet, o app usa fontes do sistema (funciona igual)    |