'use strict';
// Claude panel layout (setting m80.claudePanels, approved in the mockup 2026-12-12-paineis-escolha-help.html):
//   twoPanels   = the left Claude panel is INPUT (you type), the right one is OUTPUT (answers + M80 bar, no typing box)
//   traditional = one Claude panel, as VS Code ships it
// The extension only writes files in the project's .sessions folder; the m80-motor plugin does the rest:
//   m80-paineis.json       { modo }            the mode, read by the plugin at every conversation start and heartbeat
//   m80-papel-pedido.json  { papel, ate }      the role the NEXT Claude conversation takes (written right before opening it)
const vscode = require('vscode');
const fs = require('fs');
const path = require('path');
const { perguntar } = require('./alerta-clipper');

const CHAVE = 'claudePanels';
const PERGUNTADO = 'm80.paineisPerguntado';
const BOTAO = { dois: 'Two panels', trad: 'Traditional' };
const esperar = ms => new Promise(res => setTimeout(res, ms));

function modo() {
  return vscode.workspace.getConfiguration('m80').get(CHAVE, 'twoPanels') === 'traditional' ? 'traditional' : 'twoPanels';
}

// .sessions of each open folder that has one (an M80 project)
function pastasSessoes() {
  return (vscode.workspace.workspaceFolders || []).map(f => path.join(f.uri.fsPath, '.sessions')).filter(p => fs.existsSync(p));
}

function gravar(nome, dados) {
  for (const p of pastasSessoes()) {
    try { fs.writeFileSync(path.join(p, nome), JSON.stringify(dados)); } catch { /* read-only folder: the plugin keeps its default */ }
  }
}

function gravarModo() {
  gravar('m80-paineis.json', { modo: modo() });
}

function abasDoClaude() {
  const lista = [];
  for (const g of vscode.window.tabGroups.all) for (const t of g.tabs) {
    const tipo = t.input && t.input.viewType ? String(t.input.viewType) : '';
    if (tipo.includes('claudeVSCodePanel')) lista.push(t);
  }
  return lista;
}

// opens one Claude conversation in the focused editor group, after telling the plugin which role it takes
async function abrirComPapel(papel) {
  gravar('m80-papel-pedido.json', { papel, ate: Date.now() + 20000 });
  const antes = abasDoClaude().length;
  await vscode.commands.executeCommand('claude-vscode.editor.open');
  for (let i = 0; i < 20 && abasDoClaude().length <= antes; i++) await esperar(250);
  return abasDoClaude().length > antes;
}

// the m80-motor plugin empties m80-papel-pedido.json when a conversation takes the requested role;
// waits for that (up to 30 s) so the next request does not overwrite one still unread
async function pedidoAtendido() {
  for (let i = 0; i < 120; i++) {
    const lidos = pastasSessoes().map(p => { try { return fs.readFileSync(path.join(p, 'm80-papel-pedido.json'), 'utf8').trim(); } catch { return ''; } });
    if (lidos.every(t => !t)) return true;
    await esperar(250);
  }
  return false;
}

// setup progress for the m80-motor bar (option A, approved on 2026-12-12, mockup .code/prototipos/2026-12-12-barra-montagem.html):
// .sessions/m80-montagem.json { inicio, pct, passo, erro?, fim?, em }; pct = share of the real steps already done, passo = the step running now
let montagem = null;
function progresso(pct, passo) {
  montagem = { inicio: montagem ? montagem.inicio : Date.now(), pct, passo, em: Date.now() };
  gravar('m80-montagem.json', montagem);
}
function falhou(motivo, aviso) {
  const m = montagem || { inicio: Date.now(), pct: 0, passo: '' };
  montagem = { ...m, erro: motivo, em: Date.now() };
  gravar('m80-montagem.json', montagem);
  vscode.window.showWarningMessage(aviso);
  montagem = null;
  return false;
}
function terminou() {
  gravar('m80-montagem.json', { ...(montagem || { inicio: Date.now() }), pct: 100, passo: 'done', em: Date.now(), fim: Date.now() });
  montagem = null;
}

// builds the layout: INPUT on the left (narrow), OUTPUT on the right (wide)
async function montarDoisPaineis() {
  if (!pastasSessoes().length) {
    vscode.window.showWarningMessage('M80: two Claude panels need an M80 project (a folder with .sessions). Open one and run "M80: Set up two Claude panels".');
    return false;
  }
  gravarModo();
  progresso(10, 'Opening the INPUT panel');
  await vscode.commands.executeCommand('workbench.action.focusFirstEditorGroup');
  if (!(await abrirComPapel('entrada'))) return falhou('INPUT panel did not open', 'M80: could not open the Claude INPUT panel. Is the Claude Code extension installed?');
  progresso(25, 'INPUT taking its role');
  // the INPUT conversation must take its role before the OUTPUT request is written (a fixed 1.5 s wait was too short on 2026-12-12)
  if (!(await pedidoAtendido())) return falhou('INPUT taking its role: no answer in 30 s', 'M80: the Claude INPUT panel did not take its role in 30 s.');
  progresso(40, 'Opening the OUTPUT panel');
  // the OUTPUT tab opens in the same group and is then MOVED to a group on the right (2026-12-12: an empty group made
  // with newGroupRight was closed by VS Code and both tabs stayed in one group; with showTabs "single" one was hidden)
  if (!(await abrirComPapel('saida'))) return falhou('OUTPUT panel did not open', 'M80: could not open the Claude OUTPUT panel.');
  progresso(55, 'OUTPUT taking its role');
  if (!(await pedidoAtendido())) return falhou('OUTPUT taking its role: no answer in 30 s', 'M80: the Claude OUTPUT panel did not take its role in 30 s.');
  if (abasDoClaude().length < 2) return falhou('only ' + abasDoClaude().length + ' Claude tab open', 'M80: only ' + abasDoClaude().length + ' Claude tab is open; expected 2 (INPUT and OUTPUT).');
  progresso(75, 'Moving OUTPUT to the right');
  const grupos = () => new Set(abasDoClaude().map(t => t.group.viewColumn)).size;
  if (grupos() < 2) {
    await vscode.commands.executeCommand('workbench.action.moveEditorToRightGroup');
    for (let i = 0; i < 20 && grupos() < 2; i++) await esperar(150);
  }
  if (grupos() < 2) return falhou('INPUT and OUTPUT stayed in one group', 'M80: the INPUT and OUTPUT panels stayed in the same editor group.');
  progresso(90, 'Sizing panels 30 / 70');
  // INPUT narrow, OUTPUT wide
  try { await vscode.commands.executeCommand('vscode.setEditorLayout', { orientation: 0, groups: [{ size: 0.3 }, { size: 0.7 }] }); } catch { /* layout stays as VS Code made it */ }
  terminou();
  return true;
}

// the pop-up (Clipper box, approved 2026-12-12); first button = two panels (default)
async function escolher(context) {
  const r = await perguntar(context, {
    titulo: 'M80 · CLAUDE PANEL LAYOUT',
    linhas: [
      'How do you want to use Claude in VS Code?', '',
      ' TWO PANELS (M80)                   TRADITIONAL (VS Code)',
      ' [ INPUT ] [ OUTPUT + M80 bar ]     [ Claude: type and read ]', '',
      'Two panels: a narrow panel to type and a wide panel for the answers.',
      'When a conversation reaches its limit, the next one takes over by itself.', '',
      'You can change this later: Settings > M80 > Claude panels.',
    ],
    botoes: [BOTAO.dois, BOTAO.trad],
  });
  await context.globalState.update(PERGUNTADO, true);
  const novo = r && r.botao === BOTAO.trad ? 'traditional' : 'twoPanels';
  await vscode.workspace.getConfiguration('m80').update(CHAVE, novo, vscode.ConfigurationTarget.Global);
  gravarModo();
  if (novo === 'twoPanels') await montarSozinho();
}

// waits until the Claude Code extension has registered its command (it also starts on onStartupFinished)
async function claudePronto() {
  for (let i = 0; i < 60; i++) {
    if ((await vscode.commands.getCommands(true)).includes('claude-vscode.editor.open')) return true;
    await esperar(500);
  }
  return false;
}

// option A (chosen by the user on 2026-12-12): with twoPanels, the layout is built by itself every time the window
// opens or reloads, and when the setting is switched to twoPanels; no command to type. Claude tabs left from the
// last session are closed first, so their conversations end and free their roles to the new ones.
let montando = false;
async function montarSozinho() {
  if (montando || modo() !== 'twoPanels' || !pastasSessoes().length) return;
  montando = true;
  try {
    if (!(await claudePronto())) return;
    montagem = null;
    progresso(0, 'Closing old Claude tabs');
    const velhas = abasDoClaude();
    if (velhas.length) { await vscode.window.tabGroups.close(velhas); await esperar(800); }
    await montarDoisPaineis();
  } catch (x) {
    falhou('setup error: ' + String(x && x.message || x).slice(0, 80), 'M80: the two-panel setup stopped: ' + String(x && x.message || x));
  } finally {
    montando = false;
  }
}

function registrarPaineis(context) {
  context.subscriptions.push(
    vscode.commands.registerCommand('m80.claudePanels.choose', () => escolher(context)),
    vscode.commands.registerCommand('m80.claudePanels.setup', () => montarSozinho()),
    vscode.workspace.onDidChangeConfiguration(e => {
      if (!e.affectsConfiguration('m80.' + CHAVE)) return;
      gravarModo();
      if (modo() === 'twoPanels') montarSozinho().catch(() => { /* the next window start tries again */ });
    }),
    vscode.workspace.onDidChangeWorkspaceFolders(() => gravarModo()),
  );
  gravarModo();
  // asked once, after install (only where an M80 project is open, so the setup can run);
  // after that, every window start builds the two panels by itself
  if (!pastasSessoes().length) return;
  if (!context.globalState.get(PERGUNTADO)) setTimeout(() => { escolher(context).catch(() => { /* asked again next time */ }); }, 4000);
  else setTimeout(() => { montarSozinho().catch(() => { /* the next window start tries again */ }); }, 2000);
}

module.exports = { registrarPaineis, modo };
