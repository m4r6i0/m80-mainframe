// M80 Mainframe: seven retro looks, ten current themes and switching between them.
// v.nome is the theme name in VS Code (an identifier, kept in pt-BR); v.exibir is the English name shown on screen.
// Switching changes the color theme and what a theme cannot change by itself: font, cursor and terminal.
const vscode = require('vscode');
const { VISUAIS: ORIGINAIS, TODOS: VISUAIS } = require('./visuais');
const { SPINNER, ARQUIVO_CLAUDE } = require('./spinner');
const { registrarMenu } = require('./menu');
const { registrarMonitor, conversaNovaDoLayout } = require('./monitor');
const { registrarInstalador } = require('./instalador');
const { aplicarAparencia } = require('./aparencia');
const { registrarLayout } = require('./layout');

const ESCOPO_PADRAO = vscode.ConfigurationTarget.Global;

function visualAtual() {
  const tema = vscode.workspace.getConfiguration('workbench').get('colorTheme');
  return VISUAIS.find(v => v.nome === tema);
}

async function aplicar(v, alvo) {
  const destino = alvo || ESCOPO_PADRAO;
  const cfg = (secao) => vscode.workspace.getConfiguration(secao);
  await cfg('workbench').update('colorTheme', v.nome, destino);
  // the current themes do not use the IBM font, not even as a fallback: Cascadia Code, then Consolas
  const fonte = v.moderno ? `'${v.fonte}', Consolas, monospace` : `'${v.fonte}', 'PxPlus IBM VGA 8x16', Consolas, monospace`;
  await cfg('editor').update('fontFamily', fonte, destino);
  await cfg('editor').update('cursorStyle', v.cursor, destino);
  await cfg('editor').update('cursorBlinking', v.piscar, destino);
  // always with a monospace fallback: without it, if the font fails to load, the panel falls back to a serif
  await cfg('terminal.integrated').update('fontFamily', fonte, destino);
  await cfg('chat').update('fontFamily', fonte, destino);
  await cfg('chat.editor').update('fontFamily', fonte, destino);
  await cfg('m80').update('visual', v.id, destino);
  gravarClaude(v, temaClaudeAcompanha());
  atualizarBarra();
}

// m80.temaClaude = acompanha: switching the look also switches the Claude terminal theme (approved on 2026-11-29; default "manual")
const temaClaudeAcompanha = () => vscode.workspace.getConfiguration('m80').get('temaClaude', 'manual') === 'acompanha';

// Claude terminal theme of the look: with acompanha, theme = "custom:<file>" in ~/.claude/settings.json (the slug is the file name in
// ~/.claude/themes without .json), only when that file exists. The look verbs (spinnerVerbs) were dropped on 2026-11-29 at the user's
// request: they do not show in the VS Code panel and nobody understood them; a spinnerVerbs written by M80 (mode replace with one of our
// lists) is removed, any other one is left alone. Only these keys are touched; written through a temporary file + rename.
function gravarClaude(v, acompanha) {
  try {
    const fs = require('fs'), path = require('path'), os = require('os');
    const id = v.original || v.id;
    const arq = path.join(os.homedir(), '.claude', 'settings.json'); if (!fs.existsSync(arq)) return;
    const s = JSON.parse(fs.readFileSync(arq, 'utf8'));
    const antes = JSON.stringify(s);
    const sv = s.spinnerVerbs, nossos = Object.values(SPINNER).map(x => JSON.stringify(x.verbos));
    if (sv && sv.mode === 'replace' && nossos.includes(JSON.stringify(sv.verbs))) delete s.spinnerVerbs;
    const slug = ARQUIVO_CLAUDE[id] || id;
    if (acompanha && fs.existsSync(path.join(os.homedir(), '.claude', 'themes', slug + '.json'))) s.theme = 'custom:' + slug;
    if (JSON.stringify(s) === antes) return;
    const tmp = arq + '.m80-tmp';
    fs.writeFileSync(tmp, JSON.stringify(s, null, 2) + '\n');
    fs.renameSync(tmp, arq);
  } catch { /* invalid JSON or no permission: nothing is written */ }
}

let barra;
let barraEm = 0; // when the Claude bar was last chosen in the Settings tab (kept in globalState)
let estadoGlobal = null;
// the m80-motor plugin reads this file to pick the "modern" bar on its own for the current themes
function gravarTemaAtivo() {
  try {
    const pasta = vscode.workspace.workspaceFolders && vscode.workspace.workspaceFolders[0];
    if (!pasta) return;
    const dir = require('path').join(pasta.uri.fsPath, '.sessions');
    if (!require('fs').existsSync(dir)) return;
    const nome = String(vscode.workspace.getConfiguration('workbench').get('colorTheme') || '');
    const moderno = /^M80 (Graphite|Midnight|Daylight|Porcelain|Forest|Dusk|Ember|Ocean|Contrast|Mist)/i.test(nome);
    // id of the look (without "-suave"): the plugin draws the look's own "working" line with it (approved on 2026-11-29)
    const v = VISUAIS.find(x => x.nome === nome), id = v ? (v.original || v.id) : '';
    // Claude bar chosen in the Settings tab and when (the plugin uses the most recent between this and /m80-bar)
    const barraEscolhida = vscode.workspace.getConfiguration('m80').get('barra', 'auto');
    require('fs').writeFileSync(require('path').join(dir, 'm80-tema.json'), JSON.stringify({ nome, moderno, id, barra: barraEscolhida, barraEm }));
  } catch { /* no folder or no permission: the bar keeps the default style */ }
}

function atualizarBarra() {
  gravarTemaAtivo();
  if (!barra) return;
  const v = visualAtual();
  barra.text = v ? `▓ ${v.rotulo}` : '▓ M80';
  barra.tooltip = v ? `${v.exibir}: click or Ctrl+K M to switch` : 'M80: choose look';
}

async function escolher() {
  const atual = visualAtual();
  const item = v => ({
    label: v.tecla ? `${v.tecla}  ${v.exibir.replace(/^M80 /, '')}` : v.exibir.replace(/^M80 /, ''),
    description: v === atual ? '(current)' : v.fonte,
    detail: v.descricao,
    visual: v
  });
  const SEP = vscode.QuickPickItemKind.Separator;
  const itens = [{ label: 'Retro', kind: SEP }, ...ORIGINAIS.filter(v => !v.moderno && !v.mainframe && !v.cyber && !v.c64 && !v.dos).map(item), { label: 'Mainframe', kind: SEP }, ...ORIGINAIS.filter(v => v.mainframe).map(item), { label: 'Cyber', kind: SEP }, ...ORIGINAIS.filter(v => v.cyber).map(item), { label: 'C64', kind: SEP }, ...ORIGINAIS.filter(v => v.c64).map(item), { label: 'DOS PC', kind: SEP }, ...ORIGINAIS.filter(v => v.dos).map(item), { label: 'Modern', kind: SEP }, ...ORIGINAIS.filter(v => v.moderno).map(item)];
  itens.push({ label: '', kind: SEP });
  itens.push({ label: '$(pin) Pin the current look to this project only', fixar: true });
  const escolhido = await vscode.window.showQuickPick(itens, {
    title: 'M80: Switch look',
    placeHolder: 'Choose a look (the arrow keys show a preview)',
    onDidSelectItem: (item) => {
      if (item && item.visual) {
        vscode.workspace.getConfiguration('workbench').update('colorTheme', item.visual.nome, ESCOPO_PADRAO);
      }
    }
  });
  if (!escolhido) {
    if (atual) await vscode.workspace.getConfiguration('workbench').update('colorTheme', atual.nome, ESCOPO_PADRAO);
    return;
  }
  if (escolhido.fixar) {
    if (!vscode.workspace.workspaceFolders) {
      vscode.window.showWarningMessage('M80: open a project folder to pin the look to it.');
      return;
    }
    const v = visualAtual() || VISUAIS[0];
    await aplicar(v, vscode.ConfigurationTarget.Workspace);
    vscode.window.showInformationMessage(`M80: ${v.exibir} pinned to this project (.vscode/settings.json).`);
    return;
  }
  await aplicar(escolhido.visual);
}

async function alternarSuave() {
  const atual = visualAtual() || VISUAIS[0];
  const alvo = atual.suave ? VISUAIS.find(v => v.id === atual.original) : VISUAIS.find(v => v.id === atual.id + '-suave');
  if (alvo) await aplicar(alvo);
}

async function proximo() {
  const atual = visualAtual();
  const i = atual ? ORIGINAIS.findIndex(v => v.id === (atual.original || atual.id)) : -1;
  await aplicar(ORIGINAIS[(i + 1) % ORIGINAIS.length]);
}

function activate(context) {
  registrarMenu(context);
  registrarMonitor(context);
  registrarInstalador(context);
  registrarLayout(context, motivo => conversaNovaDoLayout(context, motivo));
  estadoGlobal = context.globalState;
  barraEm = Number(estadoGlobal.get('m80.barraEm', 0)) || 0;
  barra = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Left, 1000);
  barra.command = 'm80.trocarVisual';
  atualizarBarra();
  barra.show();
  // the side bar opens on the M80 Manifest panel (the default asked by the user on 2026-12-02); m80.barraLateral = livre keeps VS Code's choice
  if (vscode.workspace.getConfiguration('m80').get('barraLateral', 'manifest') === 'manifest') setTimeout(() => { vscode.commands.executeCommand('workbench.view.extension.m80').then(undefined, () => { /* optional */ }); }, 1500);
  // first activation (decided by the user on 2026-12-02): the default look is M80 Quarterdeck Manifest. Applied once, and only
  // when the active theme is not an M80 look, so a look the person already chose is never replaced
  if (!estadoGlobal.get('m80.padraoAplicado')) {
    estadoGlobal.update('m80.padraoAplicado', true);
    if (!visualAtual()) { const manifest = ORIGINAIS.find(v => v.id === 'manifest'); if (manifest) aplicar(manifest).catch(() => { /* optional */ }); }
  }
  setTimeout(() => { aplicarAparencia(vscode, visualAtual(), estadoGlobal).catch(() => { /* optional */ }); }, 3000);
  // Custom UI Style is off in Restricted Mode, and VS Code refuses to write the settings of an extension that is off:
  // the interface look is written again as soon as it can be (folder trusted, or the extension turned on)
  const reaplicar = () => { aplicarAparencia(vscode, visualAtual(), estadoGlobal).catch(() => { /* optional */ }); };
  context.subscriptions.push(vscode.workspace.onDidGrantWorkspaceTrust(reaplicar), vscode.extensions.onDidChange(reaplicar));
  context.subscriptions.push(
    barra,
    vscode.commands.registerCommand('m80.trocarVisual', escolher),
    vscode.commands.registerCommand('m80.proximoVisual', proximo),
    vscode.commands.registerCommand('m80.alternarSuave', alternarSuave),
    ...ORIGINAIS.map(v => vscode.commands.registerCommand(`m80.visual.${v.id}`, () => aplicar(v))),
    vscode.workspace.onDidChangeConfiguration(e => {
      if (e.affectsConfiguration('workbench.colorTheme')) { atualizarBarra(); aplicarAparencia(vscode, visualAtual(), estadoGlobal).catch(() => { /* optional */ }); }
      if (e.affectsConfiguration('m80.aparencia')) aplicarAparencia(vscode, visualAtual(), estadoGlobal).catch(() => { /* optional */ });
      // Claude bar chosen in Settings: records when, so the most recent choice (Settings or /m80-bar) wins
      if (e.affectsConfiguration('m80.barra')) { barraEm = Date.now(); if (estadoGlobal) estadoGlobal.update('m80.barraEm', barraEm); atualizarBarra(); }
      // turning "Follows the look" on applies the current look's Claude theme right away
      if (e.affectsConfiguration('m80.temaClaude') && temaClaudeAcompanha()) { const v = visualAtual(); if (v) gravarClaude(v, true); }
    })
  );
}

function deactivate() {}

module.exports = { activate, deactivate };
