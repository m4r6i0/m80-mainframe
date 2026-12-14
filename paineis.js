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

// ---------- which conversation is in which tab (2026-12-13) ----------
// Every Claude conversation of the project (m80-motor 1.9.13 or newer) keeps .sessions/m80-conversas/<sid>.json
// { sid, inicio, vivo, desenhada, colunas, papel }; "desenhada" = it is on screen in some panel. A conversation that
// is NOT in a tab this extension opened (the Claude side bar, restored at every reload) starts at the same moment as
// the new tabs, so "the next conversation that starts takes the role" gave the INPUT role to the side bar. Now the
// extension opens a tab, waits for the ONE new conversation that appears on screen, and names it in the request; when
// two appear at once it cannot tell them apart, so it closes the tab it opened and opens it again.
const T = {
  vivoMs: 20000, // a conversation file not refreshed in this long is a conversation that is gone
  calmaMs: 3000, // before opening tabs: no new conversation for this long...
  calmaMinMs: 6000, // ...and at least this long after Claude Code is ready (a conversation takes ~3.5 s to start)
  calmaMaxMs: 20000,
  apareceMs: 30000, // the new tab's conversation must appear on screen within this
  assentaMs: 2500, // after the first new conversation appears, wait this long for a second one (= ambiguous)
  assentaMinMs: 6000, // ...and at least this long after the tab was opened
  papelMs: 15000, // the named conversation must take the role within this
  tentativas: 3,
};

function lerJson(f) { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return null; } }

// live conversations of the M80 project(s) open in this window
function conversas(agora = Date.now()) {
  const lista = [];
  for (const p of pastasSessoes()) {
    const dir = path.join(p, 'm80-conversas');
    let nomes = [];
    try { nomes = fs.readdirSync(dir).filter(n => n.endsWith('.json')); } catch { continue; }
    for (const n of nomes) {
      const c = lerJson(path.join(dir, n));
      if (c && typeof c.sid === 'string' && c.sid && agora - (Number(c.vivo) || 0) < T.vivoMs) lista.push(c);
    }
  }
  return lista;
}

function donoDoPapel(papel) {
  for (const p of pastasSessoes()) { const d = lerJson(path.join(p, 'm80-papel-' + papel + '.json')); if (d && d.sid) return d.sid; }
  return '';
}

// conversation files of conversations that are gone (crash, killed window) are removed so the folder stays small
function limparConversas() {
  for (const p of pastasSessoes()) {
    const dir = path.join(p, 'm80-conversas');
    let nomes = [];
    try { nomes = fs.readdirSync(dir).filter(n => n.endsWith('.json')); } catch { continue; }
    for (const n of nomes) {
      const c = lerJson(path.join(dir, n));
      if (!c || Date.now() - (Number(c.vivo) || 0) > 10 * 60000) { try { fs.unlinkSync(path.join(dir, n)); } catch { /* in use */ } }
    }
  }
}

// waits until no new conversation has appeared for calmaMs (side bar and restored conversations start first)
async function esperarCalma(inicio) {
  let vistos = new Set(conversas().map(c => c.sid));
  let mudou = Date.now();
  while (Date.now() - inicio < T.calmaMaxMs) {
    await esperar(250);
    const agora = new Set(conversas().map(c => c.sid));
    if ([...agora].some(s => !vistos.has(s))) mudou = Date.now();
    vistos = agora;
    if (Date.now() - mudou >= T.calmaMs && Date.now() - inicio >= T.calmaMinMs) return;
  }
}

// opens one Claude tab in the focused editor group and gives role papel to the conversation that appeared in it
async function abrirComPapel(papel, avancar) {
  for (let tentativa = 1; tentativa <= T.tentativas; tentativa++) {
    const antes = new Set(conversas().map(c => c.sid));
    const abasAntes = abasDoClaude();
    const aberta = Date.now();
    await vscode.commands.executeCommand('claude-vscode.editor.open');
    for (let i = 0; i < 20 && abasDoClaude().length <= abasAntes.length; i++) await esperar(250);
    const nova = abasDoClaude().find(t => !abasAntes.includes(t));
    if (!nova) return { ok: false, motivo: 'tab did not open' };
    avancar('waiting for its conversation');
    // the new conversation(s) on screen
    let novas = [];
    let primeira = 0;
    while (Date.now() - aberta < T.apareceMs) {
      await esperar(200);
      novas = conversas().filter(c => !antes.has(c.sid) && c.desenhada);
      if (novas.length && !primeira) primeira = Date.now();
      if (primeira && Date.now() - primeira >= T.assentaMs && Date.now() - aberta >= T.assentaMinMs) break;
    }
    if (novas.length === 1) {
      const sid = novas[0].sid;
      avancar('taking its role');
      gravar('m80-papel-pedido.json', { papel, sid, ate: Date.now() + T.papelMs });
      for (let i = 0; i < T.papelMs / 250 && donoDoPapel(papel) !== sid; i++) await esperar(250);
      gravar('m80-papel-pedido.json', {});
      if (donoDoPapel(papel) === sid) return { ok: true, sid, aba: nova, tentativa };
      return { ok: false, motivo: 'its conversation did not take the role in ' + T.papelMs / 1000 + ' s (is m80-motor 1.9.13 or newer installed?)' };
    }
    if (!novas.length) return { ok: false, motivo: 'no conversation appeared in the new tab in ' + T.apareceMs / 1000 + ' s' };
    // two or more new conversations at once (the side bar started with the tab): close ours and open it again
    avancar('two conversations started at once, opening again');
    try { await vscode.window.tabGroups.close(nova); } catch { /* already closed */ }
    await esperar(1500);
  }
  return { ok: false, motivo: 'other Claude conversations kept starting with the new tab' };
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
function terminou(abas) {
  gravar('m80-montagem.json', { ...(montagem || { inicio: Date.now() }), pct: 100, passo: 'done', em: Date.now(), fim: Date.now(), ...(abas ? { abas } : {}) });
  montagem = null;
}
// a new setup: the roles of the last window are cleared (their conversations ended or are about to) and no conversation
// takes a role back by itself while m80-montagem.json is active; the extension gives each role by name
function comecar() {
  montagem = null;
  progresso(0, 'Waiting for Claude Code');
  for (const papel of ['entrada', 'saida']) gravar('m80-papel-' + papel + '.json', { sid: '', vivo: Date.now() });
  gravar('m80-papel-pedido.json', {});
  limparConversas();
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
  const ent = await abrirComPapel('entrada', passo => progresso(passo === 'taking its role' ? 25 : 15, 'INPUT ' + passo));
  if (!ent.ok) return falhou('INPUT: ' + ent.motivo, 'M80: the Claude INPUT panel could not be set up: ' + ent.motivo + '.');
  progresso(40, 'Opening the OUTPUT panel');
  // the OUTPUT tab opens in the same group and is then MOVED to a group on the right (2026-12-12: an empty group made
  // with newGroupRight was closed by VS Code and both tabs stayed in one group; with showTabs "single" one was hidden)
  const sai = await abrirComPapel('saida', passo => progresso(passo === 'taking its role' ? 55 : 45, 'OUTPUT ' + passo));
  if (!sai.ok) return falhou('OUTPUT: ' + sai.motivo, 'M80: the Claude OUTPUT panel could not be set up: ' + sai.motivo + '.');
  if (donoDoPapel('entrada') !== ent.sid) return falhou('INPUT lost its role while OUTPUT was set up', 'M80: the INPUT panel lost its role during the setup.');
  if (abasDoClaude().length < 2) return falhou('only ' + abasDoClaude().length + ' Claude tab open', 'M80: only ' + abasDoClaude().length + ' Claude tab is open; expected 2 (INPUT and OUTPUT).');
  // each tab to its own group, by the tab itself: Claude Code may open a tab in any group (2026-12-13: after a reload
  // with a restored two-group layout it opened the INPUT tab in the 2nd group, and the INPUT ended behind "Welcome")
  progresso(75, 'Placing INPUT left, OUTPUT right');
  const gE = await ativar(ent.aba);
  if (gE < 0) return falhou('INPUT tab closed during the setup', 'M80: the INPUT tab was closed during the setup.');
  if (gE > 0) { await cmd('workbench.action.moveEditorToFirstGroup'); await esperar(300); }
  let gS = await ativar(sai.aba);
  if (gS < 0) return falhou('OUTPUT tab closed during the setup', 'M80: the OUTPUT tab was closed during the setup.');
  if (gS === 0) { await cmd('workbench.action.moveEditorToRightGroup'); await esperar(300); }
  for (let i = 0; i < 6 && (gS = grupoDe(acharClaude(1))) !== 1; i++) {
    // OUTPUT further right than the 2nd group: one step left at a time
    const t = abasDoClaude().find(x => grupoDe(x) > 1);
    if (!t || (await ativar(t)) < 0) break;
    await cmd('workbench.action.moveEditorToLeftGroup'); await esperar(300);
  }
  if (!acharClaude(0) || !acharClaude(1)) return falhou('INPUT and OUTPUT are not in the 1st and 2nd groups', 'M80: the INPUT and OUTPUT panels could not be placed side by side.');
  progresso(90, 'Sizing panels 30 / 70');
  // INPUT narrow, OUTPUT wide
  try { await cmd('vscode.setEditorLayout', { orientation: 0, groups: [{ size: 0.3 }, { size: 0.7 }] }); } catch { /* layout stays as VS Code made it */ }
  await esperar(300);
  // on top in their groups (a restored "Welcome" or file in the same group must not cover them); INPUT last: focus there
  for (const g of [1, 0]) { const t = acharClaude(g); if (t) await ativar(t); }
  terminou(retrato());
  return true;
}

const cmd = (c, ...a) => Promise.resolve(vscode.commands.executeCommand(c, ...a)).catch(() => undefined);
const FOCO = ['First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth', 'Seventh', 'Eighth'];
const grupoDe = tab => (tab ? vscode.window.tabGroups.all.findIndex(g => g.tabs.includes(tab)) : -1);
const acharClaude = gi => { const g = vscode.window.tabGroups.all[gi]; return g ? g.tabs.find(t => abasDoClaude().includes(t)) : undefined; };

// brings a tab to the front of its group; returns the group index (-1 = the tab is gone)
async function ativar(tab) {
  const gi = grupoDe(tab);
  if (gi < 0 || gi >= FOCO.length) return gi;
  await cmd('workbench.action.focus' + FOCO[gi] + 'EditorGroup');
  const ti = vscode.window.tabGroups.all[gi].tabs.indexOf(tab);
  if (ti >= 0 && ti < 9) await cmd('workbench.action.openEditorAtIndex' + (ti + 1));
  await esperar(150);
  return grupoDe(tab);
}

// where every tab ended (kept in m80-montagem.json, to check a setup without a screenshot)
function retrato() {
  return vscode.window.tabGroups.all.map((g, i) => ({ grupo: i, abas: g.tabs.map(t => (abasDoClaude().includes(t) ? 'Claude' : String(t.label)) + (t.isActive ? '*' : '')) }));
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
    comecar();
    // keeps m80-montagem.json fresh through the long waits (the motor counts a setup untouched for 45 s as over)
    vivo = setInterval(() => { if (montagem) { montagem.em = Date.now(); gravar('m80-montagem.json', montagem); } }, 5000);
    // no Claude Code (not installed, or disabled): nothing to set up, as before
    if (!(await claudePronto())) { terminou(); return; }
    const pronto = Date.now();
    progresso(0, 'Closing old Claude tabs');
    const velhas = abasDoClaude();
    if (velhas.length) { await vscode.window.tabGroups.close(velhas); await esperar(800); }
    // the side bar and any restored conversation start now: let them appear before opening tabs, so they are not "new"
    progresso(5, 'Waiting for other Claude panels');
    await esperarCalma(pronto);
    await montarDoisPaineis();
  } catch (x) {
    falhou('setup error: ' + String(x && x.message || x).slice(0, 80), 'M80: the two-panel setup stopped: ' + String(x && x.message || x));
  } finally {
    clearInterval(vivo);
    montando = false;
  }
}
let vivo = null;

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
  else {
    // at once, before any Claude conversation of this window starts: they find the setup active and wait for their name
    if (modo() === 'twoPanels') comecar();
    setTimeout(() => { montarSozinho().catch(() => { /* the next window start tries again */ }); }, 2000);
  }
}

module.exports = { registrarPaineis, modo, _teste: { T, conversas, abrirComPapel, esperarCalma, montarSozinho, montarDoisPaineis } };
