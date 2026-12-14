# M80 Mainframe

**English** · [Português (Brasil)](README.pt-BR.md)

![The M80 Console while Claude Code works: live map of tools, the Arcade window and the event log](images/console.gif)

Retro 1980s, Commodore 64, mainframe, cyber and clean modern themes for VS Code, a live console for [Claude Code](https://claude.com/claude-code), and a one-click installer for the M80 Claude Code components. Windows 10/11, Linux and macOS, VS Code 1.85 or newer.

M80 Mainframe has three parts. You can use the first two without Claude Code.

1. **60 color themes** (30 looks, each in an original and a soft version) and a menu to switch between them.
2. **The M80 Console**: a panel next to your terminal that shows what Claude Code is doing, what it costs and how full its context is, with a map, an arcade and several tools.
3. **The M80 components for Claude Code** (optional, installed only if you say yes): hooks, the `m80-motor` plugin, Claude themes, a project template and IBM fonts.

![VS Code in the Clipper Summer 87 look, with the M80 Console in the bottom panel](images/hero-clipper.png)

## ★ New: two DOS PC looks

Two looks inspired, in a generic way, by early-1990s PC software: a windowed X workstation desktop and a floppy disk copy utility. Like the Commodore 64 looks, each one changes **everything at once**: the VS Code theme, the M80 Manifest panel, the Claude status bar, the M80 Console shape, the Map, the window beside the Map and the About screen.

| Look | Map | Window beside the Map | Console shape | Claude bar |
|---|---|---|---|---|
| **M80 DV/X Workstation** | Desktop: each conversation is a numbered window ("Claude (local)" for the main one, "(remote)" for subagents); a finished subagent becomes an icon on the right; a finished tool makes its window outline zoom | Eyes that follow the window of the newest action and a clock with the turn time | Tabs as numbered title bars (1 Map … A About); press and release **Alt** for the menu, keys 1-9 switch tabs | A numbered title bar |
| **M80 Disk Cockpit 486** | Track map: 40 blocks per conversation (drives A:, 1:, 2:), colored by tool, the current block blinks, the lamp of a finished subagent goes out; an LED marquee shows the newest action (errors blink in orange) | 7-segment action counter and the CTX, OUT and CACHE meters | Khaki buttons with the underlined letter; the active one is pressed in | Orange LED marquee with a green counter; the start-up shows "Formfill NN%" |

The M80 Manifest panel becomes an application manager window (DV/X) or a khaki control panel with lamps and counters (Cockpit). With `m80.aparencia` set to `tema`, the Explorer folders take raised buttons (the open folder in orange on DV/X; pressed in, with its lamp lit, on Cockpit). Pick them in **M80: Switch look** (group **DOS PC**) or in the M80 Console **Settings** tab. Both have a soft version too.

## ★ New: five Commodore 64 looks

> **CHOOSE YOUR WEAPON (A-E).** Inspired by the menu screens of the Commodore 64 disk utilities: black screen, light blue frame with corner squares, green titles, letter keys and the yellow bar at the bottom. Each look changes **everything at once**: the VS Code theme, the M80 Manifest panel (it becomes the C64 menu, keys A to I), the editor colors, the Claude status bar and "working" line, the M80 Console shape, the Map, the window beside the Map and the About screen. With `m80.aparencia` set to `tema`, the Explorer folders also take each look's colors (memory addresses on Mach Monitor, "DIR" on Sector Editor); the default keeps the Manifest Explorer.

| | Look | Map | Window beside the Map | Console shape |
|---|---|---|---|---|
| **A** | **C64 Di-Copy** | BAM: tracks x sectors, each action fills a sector, the current one blinks yellow | Nibble Backup: copy progress, one line per agent | Utility menu: letter keys, the active tab is the yellow bar |
| **B** | **C64 Mach Monitor** | Memory dump at $C000: each action is 8 bytes, the running byte walks along | Registers and the disassembly of the last actions | Machine language monitor: tabs as `.` commands on the blue screen |
| **C** | **C64 Sector Editor** | Track 18 sector in hexadecimal with a red cursor and the ASCII column | Directory: folders as DIR, files touched as SEQ/PRG, blocks free | Hexadecimal grid, cyan fields |
| **D** | **C64 Raster Demo** | Raster bars, one bright band per agent, the logo and the scroller with the latest actions | Credits screen with live numbers and PRESS FIRE | Tabs over raster bars |
| **E** | **C64 Drive 1541** (light) | The disk: tracks, the read head on the newest action, errors marked | Drive status: power and drive LEDs, DOS status channel | Beige drive case, tabs as floppy labels |

Pick them in **M80: Switch look** (group **C64**) or in the M80 Console **Settings** tab. All five have a soft version too.

## ★ New: two Claude panels (type on one side, read on the other)

Open two Claude Code panels side by side: a narrow one where you type and a wide one where Claude answers. The wide panel hides its own typing box and keeps the M80 bar, so the whole width goes to the answers.

**Set it up (once per panel, after opening it):**

1. In the **wide** panel, type `/m80-output`. Its typing box disappears; the M80 bar stays.
2. In the **narrow** panel, type `/m80-input`. From now on, what you type there is answered in the wide panel.

**Using it:**

| You type in the narrow panel | What happens |
|---|---|
| Any text | Sent to the wide panel and answered there. The narrow panel shows `Prompt dropped by a hook: sent to the OUTPUT panel` (Claude Code's own wording: the text left this panel on purpose). |
| Text with pasted images or files | The images go along: they are saved in `.sessions/m80-ponte-anexos/` and Claude in the wide panel opens them. |
| `/command` | Runs in the narrow panel itself. |
| `>> /command` | Runs the command in the wide panel, which has no typing box. Example: `>> /reload-plugins`. |

**Commands:**

| Command | What it does |
|---|---|
| `/m80-output` | Marks this panel as the OUTPUT panel (answers, M80 bar, no typing box). |
| `/m80-input` | Marks this panel as the INPUT panel (what you type goes to the OUTPUT panel). |
| `/m80-panel-reset` | This panel works alone again. In the OUTPUT panel, send it from the INPUT panel: `>> /m80-panel-reset`. |
| `/m80-diagnostics` | Tests the bridge on this machine (system, `base64`, panel role, motor version) and writes `.sessions/m80-diagnostico.txt`. Every message and attachment is also logged in `.sessions/m80-ponte.log`. |

The panel roles last until the panel is closed or its plugins are reloaded; then type `/m80-output` and `/m80-input` again. Hiding the typing box needs the *Interface look* (Custom UI Style) to be active.

## Themes

Seven retro looks, a z/OS mainframe look, five cyber looks, five Commodore 64 looks, two DOS PC looks and ten modern ones. Every look has an **original** and a **soft** version (same colors, lower contrast for long sessions).

| Retro | Mainframe and Cyber | Commodore 64 | DOS PC | Modern |
|---|---|---|---|---|
| Clipper Summer 87, Turbo Pascal 7, Norton Commander 5, Green Phosphor 5151, dBase III Amber, LapLink White Paper, Quarterdeck Manifest | z/OS SDSF 3270, Neon District, SOC Watch, Red Cell, Zero Trust, Cipher Ledger | C64 Di-Copy, C64 Mach Monitor, C64 Sector Editor, C64 Raster Demo, C64 Drive 1541 | M80 DV/X Workstation, M80 Disk Cockpit 486 | Graphite, Midnight, Daylight, Porcelain, Forest, Dusk, Ember, Ocean, Contrast, Mist |

The switch changes the whole editor, the terminal colors and the M80 Console together.

The mainframe, cyber, Commodore 64 and DOS PC looks go further: each one also brings its own Map view, its own window beside the Map (in place of the Arcade), its own console shape, its own Claude status bar and, optionally, its own Claude Code theme.

| Look | Map | Window beside the Map | Console shape |
|---|---|---|---|
| z/OS SDSF 3270 | Agents as jobs, with the job log | Arcade in 3270 colors | Green-screen panels and an action bar |
| Neon District | Skyline: project folders as buildings, agents as drones | Ice Breaker | Holo frames and neon glow |
| SOC Watch | Network topology: hosts appear as Claude touches them, folders become sub-networks | Threat Feed | Dense SIEM panels with a severity stripe |
| Red Cell | Kill chain: each tool falls in its attack step | Packet Sniffer | Dossier: outlined uppercase tabs, dashed rules |
| Zero Trust (light) | Trust zones: every action is a request checked at each gate | Handshake | Clean cards, pill tabs |
| Cipher Ledger | Ledger chain: each action is a block that gains confirmations | Hash Miner | Ledger: thin rules, underlined active tab |
| C64 Di-Copy | BAM: tracks x sectors | Nibble Backup | Utility menu with letter keys and the yellow bar |
| C64 Mach Monitor | Memory dump at $C000 | Registers | Machine language monitor on the blue screen |
| C64 Sector Editor | Sector in hexadecimal | Directory | Hexadecimal grid |
| C64 Raster Demo | Raster bars and scroller | Credits screen | Tabs over raster bars |
| C64 Drive 1541 (light) | The disk and the read head | Drive status | Drive case, floppy labels |
| M80 DV/X Workstation | Desktop of numbered windows | Eyes and clock | Numbered title bars, Alt menu |
| M80 Disk Cockpit 486 | Track map and LED marquee | 7-segment counter and meters | Khaki buttons |

In **Settings** you can keep the classic Map views instead (**Theme view**), put the Arcade back beside the Map (**Window beside the Map**) and choose whether the Claude Code theme follows the look (**Claude theme**).

| | | |
|---|---|---|
| ![Clipper Summer 87](images/theme-clipper.png) Clipper Summer 87 | ![Norton Commander 5](images/theme-norton.png) Norton Commander 5 | ![Green Phosphor 5151](images/theme-phosphor.png) Green Phosphor 5151 |
| ![dBase III Amber](images/theme-amber.png) dBase III Amber | ![Quarterdeck Manifest](images/theme-manifest.png) Quarterdeck Manifest | ![Graphite](images/theme-graphite.png) Graphite |
| ![Midnight](images/theme-midnight.png) Midnight | ![Daylight](images/theme-daylight.png) Daylight | ![Ocean](images/theme-ocean.png) Ocean |

| Keys | Action |
|---|---|
| `Ctrl+Alt+F9` | Open the list of looks |
| `Ctrl+Alt+F1` … `F7` | Go straight to one retro look |
| `Ctrl+Alt+F10` | Toggle original / soft |
| `Ctrl+Alt+O` | Open the M80 Console |
| `Ctrl+Alt+M` | Open the M80 Manifest menu in the side bar |

Everything is also in the Command Palette under **M80:**.

## The M80 Console

A panel tab (next to Ports) with one screen per tab. It reads what the M80 plugin for Claude Code writes locally on your computer, so the data is live and nothing leaves your machine.

| Tab | What it shows |
|---|---|
| **Map** | Claude's tools, agents and files drawn as a live map. Four views: Synoptic, Teletext, Circuit and Radar. An effect plays when a tool finishes. |
| **Jobs** | Running jobs and subagents. |
| **Recorder** | A log of what happened in the session. |
| **Scripts** | Run your project scripts in a tab with live output, answer prompts and stop them. |
| **System** | CPU cores and memory use on your machine. |
| **Context** | How full each Claude conversation is, cache use, memory budget and open tabs. |
| **Savings** | Token and cost savings, per model, with the estimated US$ cost. |
| **Settings** | Look, map view, interface shape, effects and Arcade. |
| **About ?** | Versions of the extension, the plugin, the hooks and the project template, with a health check. |

**Context**: how full the conversation is, cache, what fills the context and the memory budget.

![Context tab](images/tab-context.png)

**Savings**: money saved by the prompt cache and the model router in this session.

![Savings tab](images/tab-savings.png)

**Scripts**: run your project scripts with live output, without opening a window.

![Scripts tab](images/tab-scripts.png)

### Interface look

M80 also styles the VS Code interface to match the look: the template folders get their own colors in the Explorer, the whole interface uses the look's font, and the Claude panel gets square double-bordered boxes. VS Code has no API for this, so M80 uses the **Custom UI Style** extension, which VS Code installs together with M80. Custom UI Style patches VS Code's own files, so VS Code may say that your installation "appears to be corrupt" and ask for a restart; that is expected. By default this is the Quarterdeck Manifest Explorer (CGA folder buttons, IBM VGA font) in every look; set `m80.aparencia: tema` to have the folder colors and font follow the active look, or `desligada` to turn it off.

### Arcade

A window in the Map plays one of **15 classic arcade games, redrawn in our own style** (River Raid, Megamania, Keystone Kapers, Kaboom!, Missile Command, Pitfall!, Space Invaders, Frogger, Asteroids, Pong, Enduro, Pac-Man and more) when a tool finishes. You can hide the window in **Settings → Arcade window in the Map**, and set when effects animate (follow the system, always, never).

### Continuity

Claude Code conversations lose quality as the context fills. The console helps:

- A summary of the work is saved automatically at **60%, 75% and 85%** of context.
- **M80: Rotate to a new conversation** opens a fresh conversation that starts from that summary. Rotation can be automatic or by button, and the number of Claude tabs kept open is configurable.

## M80 components for Claude Code (optional)

On the first run the extension **asks** whether to install these. Nothing is written without your confirmation, and you can see the exact list first (**What changes**).

![The installer asks first](images/installer.png)

| Component | What it does |
|---|---|
| **`m80-motor` plugin** | Picks the model and effort per request (simple work on a smaller model, hard work on a larger one), blocks destructive commands (recursive delete at the drive root, `git push --force`, `git reset --hard`, cloud write commands), shows a status bar (state, model, effort, context, cost, time) and guides the compaction summary. Commands: `/m80-mode`, `/m80-status`. |
| **6 hooks** | Rules enforcement (blocks answers that claim a result without having run anything, blocks commits and deletions you did not ask for), task-completion gate, continuity summary on session start, project setup. |
| **Project template** | New projects get a folder layout, a `CLAUDE.md` with working rules, three agents (`Explore`, `validador-visual`, `verificador`), the `/m80-cleanup` memory cleanup skill and a Windows pitfalls guide. |
| **30 Claude themes** | The same looks, for Claude Code's own interface. |
| **8 IBM VGA fonts** | Px437 and PxPlus IBM VGA/EGA/MDA, for the retro looks. |

Where it writes (all under your user profile): `~/.claude/hooks/m80/`, `~/.claude/themes/`, `~/.claude/m80/` and your user fonts folder (Windows: `%LOCALAPPDATA%MicrosoftWindowsFonts`, registered for your user only; Linux: `~/.local/share/fonts`, followed by `fc-cache`; macOS: `~/Library/Fonts`). It **merges** hooks, the plugin and a local marketplace into `~/.claude/settings.json`, keeps everything that was already there and saves a backup next to it. It runs `claude plugin install m80-motor@m80` through the Claude CLI.

**Auto mode is off by default.** The pop-up has two install buttons: **Install** (no change to your permission mode) and **Install + auto mode**, which also sets Claude Code's `defaultMode` to `auto` and turns on its task-list variables (`CLAUDE_CODE_ENABLE_TODO_TOOLS`, `CLAUDE_CODE_ENABLE_TASKS`). Auto mode lets Claude run without asking for each permission, so choose it only if you want that. Uninstalling leaves these two settings as they are, so remove them yourself if you turned them on.

To remove everything: **M80: Uninstall components**. Your own settings stay. Projects already created keep their files.

The installer works on **Windows, Linux and macOS** (tested on Windows and Linux; macOS uses the same code but has not been tested on a real Mac yet). Any **empty** folder where you start a Claude conversation gets the project template, wherever it is (a folder with only `.git`, `.vscode` or system files still counts as empty). A folder that already has files is never touched; to adopt the template there, run `node ~/.claude/hooks/m80/iniciar-projeto.js --adotar <folder>`. The installer needs `node` and the `claude` command on the PATH that VS Code sees. Themes and the console do not need it.

## Settings

| Setting | Values |
|---|---|
| `m80.monitor.layout` | `sinotico`, `teletexto`, `circuito`, `radar` |
| `m80.monitor.forma` | `auto`, `manifest`, `fosforo`, `lotus`, `norton`, `moderna`, `sdsf`, `neon`, `soc`, `red`, `zero`, `cipher`, `dicopy`, `machmon`, `sector`, `raster`, `drive1541`, `dvx`, `cockpit` |
| `m80.monitor.vista` | `tema` (the look's own Map view), `classica` (the layout above) |
| `m80.monitor.janela` | `tema` (the look's own window), `arcade` |
| `m80.barra` | `auto` (follows the look) or a fixed Claude bar style; `/m80-bar` in the chat does the same and the most recent choice wins |
| `m80.barraLateral` | `manifest` (default: the side bar opens on the M80 Manifest panel), `livre` |
| `m80.aparencia` | `manifest` (default: Manifest Explorer in every look), `tema` (follows the look), `desligada` |
| `m80.temaClaude` | `acompanha` (the Claude Code theme follows the look), `manual` |
| `m80.efeitos.mapa` | none, or one of the arcade games and effects (desk trash, River Raid, Megamania, Keystone Kapers, Kaboom!, Missile Command, Pitfall!, Space Invaders, Frogger, Asteroids, Pong, Enduro, Pac-Man, Block Well, Blast, Fireworks Sky) |
| `m80.efeitos.animar` | `sistema` (follow system), `sempre`, `nunca` |
| `m80.monitor.arcade` | `shown`, `hidden` |
| `m80.rotacao` | `automatica`, `botao` |
| `m80.maxConversas` | number of Claude tabs kept open |

## Privacy and safety

- The extension and the M80 hooks and plugin contain **no network calls** (checked by searching the code for URLs, fetch and HTTP clients). The console reads files that the plugin writes on your own machine. The model router may ask a small Claude model to classify a request, and that goes through Claude Code itself.
- The package contains **no keys, tokens or passwords**. Before every release it is scanned for secrets, private paths and forbidden files, and the build stops if anything is found.
- The installer asks first, backs up `settings.json`, and can undo what it did.
- Source and issues: https://github.com/m4r6i0/m80-mainframe

## Requirements

- Windows 10 or 11, Linux or macOS, VS Code 1.85 or newer.
- On Linux and macOS, running `.ps1` scripts from the Scripts tab needs PowerShell (`pwsh`); `.js` and `.sh` scripts run as they are.
- For the Claude components: [Claude Code](https://claude.com/claude-code) installed (the `claude` command). Third-party Claude plugins (superpowers, context7 and others) are **not** included and not required.

## Credits and licenses

M80 Mainframe is MIT licensed. The IBM VGA fonts are by VileR ([Ultimate Oldschool PC Font Pack](https://int10h.org/oldschool-pc-fonts/), CC BY-SA 4.0). VT323 is under the SIL Open Font License 1.1. Details in `THIRD-PARTY-NOTICES.md`. Game names are used only to describe the style of each effect; this project is not affiliated with their owners.
