# M80 Mainframe

[English](README.md) · **Português (Brasil)**

![O M80 Console enquanto o Claude Code trabalha: mapa ao vivo das ferramentas, a janela do Arcade e o log de eventos](images/console.gif)

Temas retrô dos anos 80, Commodore 64, mainframe, cyber e modernos para o VS Code, um console ao vivo para o [Claude Code](https://claude.com/claude-code) e um instalador de um clique para os componentes M80 do Claude Code. Windows 10/11, Linux e macOS, VS Code 1.85 ou mais novo.

O M80 Mainframe tem três partes. As duas primeiras funcionam sem o Claude Code.

1. **60 temas de cores** (30 visuais, cada um numa versão original e numa suave) e um menu para trocar entre eles.
2. **O M80 Console**: um painel ao lado do terminal que mostra o que o Claude Code está fazendo, quanto custa e quanto do contexto já foi usado, com um mapa, um fliperama e várias ferramentas.
3. **Os componentes M80 para o Claude Code** (opcionais, instalados só se você disser sim): hooks, o plugin `m80-motor`, temas do Claude, um modelo de projeto e fontes IBM.

![VS Code no visual Clipper Summer 87, com o M80 Console no painel de baixo](images/hero-clipper.png)

## ★ Novo: dois visuais DOS PC

Dois visuais inspirados, de forma genérica, nos programas de PC do começo dos anos 90: uma área de trabalho de estação X com janelas e um utilitário de cópia de disquetes. Como os visuais Commodore 64, cada um muda **tudo de uma vez**: o tema do VS Code, o painel M80 Manifest, a barra de status do Claude, a forma do M80 Console, o Map, a janela ao lado do Map e a tela About.

| Visual | Map | Janela ao lado do Map | Forma do console | Barra do Claude |
|---|---|---|---|---|
| **M80 DV/X Workstation** | Área de trabalho: cada conversa é uma janela numerada ("Claude (local)" na principal, "(remote)" nos subagentes); o subagente que termina vira ícone à direita; a ferramenta que termina faz o contorno da janela dar zoom | Olhos que seguem a janela da ação mais nova e um relógio com o tempo da rodada | Abas como barras de título numeradas (1 Map … A About); apertar e soltar **Alt** abre o menu, as teclas 1-9 trocam de aba | Uma barra de título numerada |
| **M80 Disk Cockpit 486** | Mapa de trilhas: 40 blocos por conversa (drives A:, 1:, 2:), na cor de cada ferramenta, o bloco atual pisca, a lâmpada do subagente encerrado apaga; um letreiro de LEDs mostra a ação mais nova (o erro pisca em laranja) | Contador de ações de 7 segmentos e os medidores CTX, OUT e CACHE | Botões cáqui com a letra sublinhada; o ativo fica afundado | Letreiro laranja com o contador verde; a montagem mostra "Formfill NN%" |

O painel M80 Manifest vira uma janela de gerenciador de aplicativos (DV/X) ou um painel cáqui com lâmpadas e contadores (Cockpit). Com `m80.aparencia` em `tema`, as pastas do Explorer viram botões em relevo (a pasta aberta em laranja no DV/X; afundada e com a lâmpada acesa no Cockpit). Escolha em **M80: Switch look** (grupo **DOS PC**) ou na aba **Settings** do M80 Console. Os dois também têm versão suave.

## ★ Novo: cinco visuais Commodore 64

> **CHOOSE YOUR WEAPON (A-E).** Inspirados nas telas de menu dos utilitários de disco do Commodore 64: tela preta, moldura azul-clara com quadradinhos nos cantos, títulos verdes, teclas de letra e a barra amarela embaixo. Cada visual muda **tudo de uma vez**: o tema do VS Code, o painel M80 Manifest (vira o menu do C64, teclas A a I), as cores do editor, a barra de status e a linha "trabalhando" do Claude, a forma do M80 Console, o Map, a janela ao lado do Map e a tela About. Com `m80.aparencia` em `tema`, as pastas do Explorer também ganham as cores de cada visual (endereços de memória no Mach Monitor, "DIR" no Sector Editor); o padrão mantém o Explorer do Manifest.

| | Visual | Map | Janela ao lado do Map | Forma do console |
|---|---|---|---|---|
| **A** | **C64 Di-Copy** | BAM: trilhas x setores, cada ação preenche um setor, o atual pisca em amarelo | Nibble Backup: andamento da cópia, uma linha por agente | Menu do utilitário: teclas de letra, a aba ativa é a barra amarela |
| **B** | **C64 Mach Monitor** | Dump de memória em $C000: cada ação ocupa 8 bytes, o byte em execução anda pela linha | Registradores e o desassemblado das últimas ações | Monitor de linguagem de máquina: abas como comandos `.` na tela azul |
| **C** | **C64 Sector Editor** | Setor da trilha 18 em hexadecimal, com cursor vermelho e a coluna ASCII | Diretório: pastas como DIR, arquivos tocados como SEQ/PRG, blocos livres | Grade hexadecimal, campos ciano |
| **D** | **C64 Raster Demo** | Barras de raster, uma faixa clara por agente, o logo e o scroller com as últimas ações | Tela de créditos com números ao vivo e PRESS FIRE | Abas sobre barras de raster |
| **E** | **C64 Drive 1541** (claro) | O disco: trilhas, a cabeça de leitura na ação mais nova, erros marcados | Estado do drive: LEDs de energia e do drive, canal de status do DOS | Gabinete bege do drive, abas como etiquetas de disquete |

Escolha em **M80: Switch look** (grupo **C64**) ou na aba **Settings** do M80 Console. Os cinco também têm versão suave.

## ★ Novo: dois painéis do Claude (digita de um lado, lê do outro)

Abra dois painéis do Claude Code lado a lado: um estreito, onde você digita, e um largo, onde o Claude responde. O painel largo esconde a própria caixa de digitação e mantém a barra do M80, então a largura inteira fica para as respostas.

**Configuração (uma vez por painel, depois de abrir):**

1. No painel **largo**, digite `/m80-output`. A caixa de digitação some; a barra do M80 fica.
2. No painel **estreito**, digite `/m80-input`. A partir daí, o que você digita nele é respondido no painel largo.

**Uso:**

| Você digita no painel estreito | O que acontece |
|---|---|
| Qualquer texto | Vai para o painel largo e é respondido lá. O painel estreito mostra `Prompt dropped by a hook: sent to the OUTPUT panel` (texto do próprio Claude Code: a mensagem saiu deste painel de propósito). |
| Texto com imagens ou arquivos colados | As imagens vão junto: são gravadas em `.sessions/m80-ponte-anexos/` e o Claude no painel largo as abre. |
| `/comando` | Roda no próprio painel estreito. |
| `>> /comando` | Roda o comando no painel largo, que não tem caixa de digitação. Exemplo: `>> /reload-plugins`. |

**Comandos:**

| Comando | O que faz |
|---|---|
| `/m80-output` | Marca este painel como painel de SAÍDA (respostas, barra do M80, sem caixa de digitação). |
| `/m80-input` | Marca este painel como painel de ENTRADA (o que você digita vai para o painel de SAÍDA). |
| `/m80-panel-reset` | Este painel volta a funcionar sozinho. No painel de SAÍDA, mande pelo painel de ENTRADA: `>> /m80-panel-reset`. |
| `/m80-diagnostics` | Testa a ponte nesta máquina (sistema, `base64`, papel do painel, versão do motor) e grava `.sessions/m80-diagnostico.txt`. Cada mensagem e anexo também fica registrado em `.sessions/m80-ponte.log`. |

Os papéis dos painéis valem até o painel ser fechado ou os plugins serem recarregados; depois disso, digite `/m80-output` e `/m80-input` de novo. Esconder a caixa de digitação exige que o *visual da interface* (Custom UI Style) esteja ativo.

## Temas

Sete visuais retrô, um visual de mainframe z/OS, cinco visuais cyber, cinco visuais Commodore 64, dois visuais DOS PC e dez modernos. Todo visual tem uma versão **original** e uma **suave** (mesmas cores, contraste menor para sessões longas).

| Retrô | Mainframe e Cyber | Commodore 64 | DOS PC | Modernos |
|---|---|---|---|---|
| Clipper Summer 87, Turbo Pascal 7, Norton Commander 5, Green Phosphor 5151, dBase III Amber, LapLink White Paper, Quarterdeck Manifest | z/OS SDSF 3270, Neon District, SOC Watch, Red Cell, Zero Trust, Cipher Ledger | C64 Di-Copy, C64 Mach Monitor, C64 Sector Editor, C64 Raster Demo, C64 Drive 1541 | M80 DV/X Workstation, M80 Disk Cockpit 486 | Graphite, Midnight, Daylight, Porcelain, Forest, Dusk, Ember, Ocean, Contrast, Mist |

A troca muda juntos o editor inteiro, as cores do terminal e o M80 Console.

Os visuais de mainframe, cyber, Commodore 64 e DOS PC vão além: cada um traz também a sua vista do Map, a sua janela ao lado do Map (no lugar do Arcade), a sua forma de console, a sua barra de status do Claude e, se você quiser, o seu tema do Claude Code.

| Visual | Map | Janela ao lado do Map | Forma do console |
|---|---|---|---|
| z/OS SDSF 3270 | Agentes como jobs, com o log do job | Arcade nas cores do 3270 | Painéis de tela verde e uma barra de ação |
| Neon District | Skyline: pastas do projeto como prédios, agentes como drones | Ice Breaker | Molduras holográficas e brilho neon |
| SOC Watch | Topologia de rede: hosts aparecem quando o Claude os toca, pastas viram sub-redes | Threat Feed | Painéis densos de SIEM com faixa de severidade |
| Red Cell | Kill chain: cada ferramenta cai na sua etapa de ataque | Packet Sniffer | Dossiê: abas em maiúsculas contornadas, linhas tracejadas |
| Zero Trust (claro) | Zonas de confiança: cada ação é um pedido conferido em cada portão | Handshake | Cartões limpos, abas em pílula |
| Cipher Ledger | Ledger chain: cada ação é um bloco que ganha confirmações | Hash Miner | Livro-razão: linhas finas, aba ativa sublinhada |
| C64 Di-Copy | BAM: trilhas x setores | Nibble Backup | Menu do utilitário com teclas de letra e a barra amarela |
| C64 Mach Monitor | Dump de memória em $C000 | Registradores | Monitor de linguagem de máquina na tela azul |
| C64 Sector Editor | Setor em hexadecimal | Diretório | Grade hexadecimal |
| C64 Raster Demo | Barras de raster e scroller | Tela de créditos | Abas sobre barras de raster |
| C64 Drive 1541 (claro) | O disco e a cabeça de leitura | Estado do drive | Gabinete do drive, etiquetas de disquete |
| M80 DV/X Workstation | Área de trabalho de janelas numeradas | Olhos e relógio | Barras de título numeradas, menu no Alt |
| M80 Disk Cockpit 486 | Mapa de trilhas e letreiro de LEDs | Contador de 7 segmentos e medidores | Botões cáqui |

Em **Settings** você pode manter as vistas clássicas do Map (**Theme view**), pôr o Arcade de volta ao lado do Map (**Window beside the Map**) e escolher se o tema do Claude Code acompanha o visual (**Claude theme**).

| | | |
|---|---|---|
| ![Clipper Summer 87](images/theme-clipper.png) Clipper Summer 87 | ![Norton Commander 5](images/theme-norton.png) Norton Commander 5 | ![Green Phosphor 5151](images/theme-phosphor.png) Green Phosphor 5151 |
| ![dBase III Amber](images/theme-amber.png) dBase III Amber | ![Quarterdeck Manifest](images/theme-manifest.png) Quarterdeck Manifest | ![Graphite](images/theme-graphite.png) Graphite |
| ![Midnight](images/theme-midnight.png) Midnight | ![Daylight](images/theme-daylight.png) Daylight | ![Ocean](images/theme-ocean.png) Ocean |

| Teclas | Ação |
|---|---|
| `Ctrl+Alt+F9` | Abre a lista de visuais |
| `Ctrl+Alt+F1` … `F7` | Vai direto para um visual retrô |
| `Ctrl+Alt+F10` | Alterna entre original e suave |
| `Ctrl+Alt+O` | Abre o M80 Console |
| `Ctrl+Alt+M` | Abre o menu M80 Manifest na barra lateral |

Tudo também está na Paleta de Comandos, em **M80:**.

## O M80 Console

Uma aba do painel (ao lado de Ports), com uma tela por aba. Ele lê o que o plugin M80 do Claude Code grava localmente no seu computador, então os dados são ao vivo e nada sai da sua máquina.

| Aba | O que mostra |
|---|---|
| **Map** | Ferramentas, agentes e arquivos do Claude desenhados como um mapa ao vivo. Quatro vistas: Synoptic, Teletext, Circuit e Radar. Um efeito toca quando uma ferramenta termina. |
| **Jobs** | Jobs e subagentes em execução. |
| **Recorder** | Um registro do que aconteceu na sessão. |
| **Scripts** | Roda os scripts do projeto numa aba, com saída ao vivo, resposta a perguntas e botão para parar. |
| **System** | Núcleos da CPU e uso de memória da sua máquina. |
| **Context** | Quanto cada conversa do Claude está cheia, uso do cache, orçamento de memória e abas abertas. |
| **Savings** | Economia de tokens e de custo, por modelo, com o custo estimado em US$. |
| **Settings** | Visual, vista do Map, forma da interface, efeitos e Arcade. |
| **About ?** | Versões da extensão, do plugin, dos hooks e do modelo de projeto, com uma verificação de saúde. |

**Context**: quanto a conversa está cheia, cache, o que ocupa o contexto e o orçamento de memória.

![Aba Context](images/tab-context.png)

**Savings**: dinheiro economizado pelo cache de prompt e pelo roteador de modelos nesta sessão.

![Aba Savings](images/tab-savings.png)

**Scripts**: roda os scripts do projeto com saída ao vivo, sem abrir janela.

![Aba Scripts](images/tab-scripts.png)

### Visual da interface

O M80 também ajusta a interface do VS Code ao visual: as pastas do modelo de projeto ganham cores próprias no Explorer, a interface inteira usa a fonte do visual e o painel do Claude ganha caixas quadradas de borda dupla. O VS Code não tem API para isso, então o M80 usa a extensão **Custom UI Style**, que o VS Code instala junto com o M80. O Custom UI Style altera arquivos do próprio VS Code, então o VS Code pode dizer que a instalação "parece estar corrompida" e pedir para reiniciar; isso é esperado. Por padrão, o Explorer é o do Quarterdeck Manifest (botões de pasta em CGA, fonte IBM VGA) em todos os visuais; use `m80.aparencia: tema` para as cores das pastas e a fonte acompanharem o visual ativo, ou `desligada` para desligar.

### Arcade

Uma janela no Map roda um de **15 jogos clássicos de fliperama, redesenhados no nosso estilo** (River Raid, Megamania, Keystone Kapers, Kaboom!, Missile Command, Pitfall!, Space Invaders, Frogger, Asteroids, Pong, Enduro, Pac-Man e outros) quando uma ferramenta termina. Você pode esconder a janela em **Settings → Arcade window in the Map** e escolher quando os efeitos animam (seguir o sistema, sempre, nunca).

### Continuidade

As conversas do Claude Code perdem qualidade à medida que o contexto enche. O console ajuda:

- Um resumo do trabalho é salvo sozinho em **60%, 75% e 85%** do contexto.
- **M80: Rotate to a new conversation** abre uma conversa nova que começa a partir desse resumo. A rotação pode ser automática ou por botão, e o número de abas do Claude mantidas abertas é configurável.

## Componentes M80 para o Claude Code (opcionais)

Na primeira execução, a extensão **pergunta** se deve instalar estes componentes. Nada é gravado sem a sua confirmação, e você pode ver antes a lista exata (**What changes**).

![O instalador pergunta antes](images/installer.png)

| Componente | O que faz |
|---|---|
| **Plugin `m80-motor`** | Escolhe o modelo e o esforço por pedido (trabalho simples num modelo menor, trabalho difícil num maior), bloqueia comandos destrutivos (apagar recursivamente na raiz do disco, `git push --force`, `git reset --hard`, comandos de escrita na nuvem), mostra uma barra de status (estado, modelo, esforço, contexto, custo, tempo) e orienta o resumo da compactação. Comandos: `/m80-mode`, `/m80-status`. |
| **6 hooks** | Fiscalização das regras (barra respostas que afirmam resultado sem ter rodado nada, barra commits e exclusões que você não pediu), trava de conclusão de tarefa, resumo de continuidade no início da sessão, preparação do projeto. |
| **Modelo de projeto** | Projetos novos ganham uma estrutura de pastas, um `CLAUDE.md` com regras de trabalho, três agentes (`Explore`, `validador-visual`, `verificador`), a skill de limpeza de memória `/m80-cleanup` e um guia de armadilhas do Windows. |
| **30 temas do Claude** | Os mesmos visuais, para a interface do próprio Claude Code. |
| **8 fontes IBM VGA** | Px437 e PxPlus IBM VGA/EGA/MDA, para os visuais retrô. |

Onde ele grava (tudo dentro do seu perfil de usuário): `~/.claude/hooks/m80/`, `~/.claude/themes/`, `~/.claude/m80/` e a pasta de fontes do seu usuário (Windows: `%LOCALAPPDATA%MicrosoftWindowsFonts`, registradas só para o seu usuário; Linux: `~/.local/share/fonts`, seguido de `fc-cache`; macOS: `~/Library/Fonts`). Ele **mescla** hooks, o plugin e um marketplace local no `~/.claude/settings.json`, mantém tudo o que já estava lá e salva uma cópia de segurança ao lado. Ele roda `claude plugin install m80-motor@m80` pela CLI do Claude.

**O modo auto vem desligado.** O pop-up tem dois botões de instalação: **Install** (não muda o seu modo de permissão) e **Install + auto mode**, que também põe o `defaultMode` do Claude Code em `auto` e liga as variáveis da lista de tarefas (`CLAUDE_CODE_ENABLE_TODO_TOOLS`, `CLAUDE_CODE_ENABLE_TASKS`). O modo auto deixa o Claude trabalhar sem pedir cada permissão, então escolha só se quiser isso. A desinstalação não mexe nessas duas configurações; se você as ligou, retire-as você mesmo.

Para retirar tudo: **M80: Uninstall components**. As suas configurações ficam. Projetos já criados mantêm os arquivos.

O instalador funciona no **Windows, no Linux e no macOS** (testado no Windows e no Linux; o macOS usa o mesmo código, mas ainda não foi testado num Mac de verdade). Qualquer pasta **vazia** em que você comece uma conversa do Claude recebe o modelo de projeto, onde quer que esteja (uma pasta só com `.git`, `.vscode` ou arquivos do sistema também conta como vazia). Uma pasta que já tem arquivos nunca é tocada; para adotar o modelo nela, rode `node ~/.claude/hooks/m80/iniciar-projeto.js --adotar <pasta>`. O instalador precisa de `node` e do comando `claude` no PATH que o VS Code enxerga. Os temas e o console não precisam.

## Configurações

| Configuração | Valores |
|---|---|
| `m80.monitor.layout` | `sinotico`, `teletexto`, `circuito`, `radar` |
| `m80.monitor.forma` | `auto`, `manifest`, `fosforo`, `lotus`, `norton`, `moderna`, `sdsf`, `neon`, `soc`, `red`, `zero`, `cipher`, `dicopy`, `machmon`, `sector`, `raster`, `drive1541`, `dvx`, `cockpit` |
| `m80.monitor.vista` | `tema` (a vista do Map do próprio visual), `classica` (o layout acima) |
| `m80.monitor.janela` | `tema` (a janela do próprio visual), `arcade` |
| `m80.barra` | `auto` (acompanha o visual) ou um estilo fixo de barra do Claude; `/m80-bar` no chat faz o mesmo, e vale a escolha mais recente |
| `m80.barraLateral` | `manifest` (padrão: a barra lateral abre no painel M80 Manifest), `livre` |
| `m80.aparencia` | `manifest` (padrão: Explorer do Manifest em todos os visuais), `tema` (acompanha o visual), `desligada` |
| `m80.temaClaude` | `acompanha` (o tema do Claude Code acompanha o visual), `manual` |
| `m80.efeitos.mapa` | nenhum, ou um dos jogos e efeitos (desk trash, River Raid, Megamania, Keystone Kapers, Kaboom!, Missile Command, Pitfall!, Space Invaders, Frogger, Asteroids, Pong, Enduro, Pac-Man, Block Well, Blast, Fireworks Sky) |
| `m80.efeitos.animar` | `sistema` (segue o sistema), `sempre`, `nunca` |
| `m80.monitor.arcade` | `shown`, `hidden` |
| `m80.rotacao` | `automatica`, `botao` |
| `m80.maxConversas` | número de abas do Claude mantidas abertas |

## Privacidade e segurança

- A extensão e os hooks e o plugin do M80 **não fazem chamadas de rede** (conferido procurando no código URLs, fetch e clientes HTTP). O console lê arquivos que o plugin grava na sua própria máquina. O roteador de modelos pode pedir a um modelo pequeno do Claude que classifique um pedido, e isso passa pelo próprio Claude Code.
- O pacote **não contém chaves, tokens nem senhas**. Antes de cada versão ele é varrido em busca de segredos, caminhos privados e arquivos proibidos, e a geração para se algo for encontrado.
- O instalador pergunta antes, faz cópia de segurança do `settings.json` e pode desfazer o que fez.
- Código e issues: https://github.com/m4r6i0/m80-mainframe

## Requisitos

- Windows 10 ou 11, Linux ou macOS, VS Code 1.85 ou mais novo.
- No Linux e no macOS, rodar scripts `.ps1` pela aba Scripts exige o PowerShell (`pwsh`); scripts `.js` e `.sh` rodam como estão.
- Para os componentes do Claude: [Claude Code](https://claude.com/claude-code) instalado (o comando `claude`). Plugins de terceiros do Claude (superpowers, context7 e outros) **não** vêm incluídos e não são necessários.

## Créditos e licenças

O M80 Mainframe tem licença MIT. As fontes IBM VGA são de VileR ([Ultimate Oldschool PC Font Pack](https://int10h.org/oldschool-pc-fonts/), CC BY-SA 4.0). A VT323 está sob a SIL Open Font License 1.1. Detalhes em `THIRD-PARTY-NOTICES.md`. Os nomes dos jogos servem só para descrever o estilo de cada efeito; este projeto não tem ligação com os seus donos.
