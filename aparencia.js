'use strict';
// Full M80 look of the VS Code interface (decided by the user on 2026-12-02: the .vsix carries it complete):
// colored folders in the Explorer, the look's font in the whole interface and the Claude panel with double borders.
// VS Code has no API for this; it is done through the "Custom UI Style" extension (subframe7536.custom-ui-style),
// declared in extensionDependencies, which injects the CSS written here into its settings.
//
// Default ("manifest", decided by the user on 2026-12-02): the Manifest Explorer of the approved print (item 1 "Explorador em
// botões" of .code/prototipos/2026-11-20-manifest-explorer-chat.html) in EVERY look: CGA folder colors, IBM VGA font and
// hard shadows, whatever the theme. Option "tema": the folder colors follow the active look (retro looks keep the CGA table,
// the others take their own ANSI palette). Only the M80 keys are written:
// selectors that start with ".explorer-folders-view" (Explorer) and the selectors listed in WEBVIEW (Claude panel);
// anything else the person has in these settings is kept. The pure functions are tested in .scripts/testar-aparencia.js.
const { CGA_ANSI, VISUAIS } = require('./visuais');
// the look whose CSS is the Manifest default (the approved print)
const MANIFEST = VISUAIS.find(x => x.id === 'manifest');

const EXT_CUSTOM_UI = 'subframe7536.custom-ui-style';
// folders of the M80 template, in the order of the Explorer print approved on 2026-12-02
const PASTAS = ['.claude', '.extensao', '.analisys', '.report', '.code', '.scripts', '.sessions', '.files'];
// retro looks: exactly the values of the approved Explorer
const CGA_PASTAS = { '.claude': '#AA0000', '.extensao': '#AA0000', '.analisys': '#0000AA', '.report': '#00AA00', '.code': '#AA00AA', '.scripts': '#AA5500', '.sessions': '#555555', '.files': '#FFAA00' };
// other looks: the same meaning taken from the look's ANSI palette
const ANSI_PASTAS = { '.claude': 'terminal.ansiRed', '.extensao': 'terminal.ansiRed', '.analisys': 'terminal.ansiBlue', '.report': 'terminal.ansiGreen', '.code': 'terminal.ansiMagenta', '.scripts': 'terminal.ansiYellow', '.sessions': 'terminal.ansiBrightBlack', '.files': 'terminal.ansiBrightYellow' };

const ehRetro = v => !v.moderno && !v.cyber && !v.c64 && !v.dos && (v.original || v.id) !== 'sdsf';
const comSombra = v => !v.moderno && !v.cyber && !v.c64 && !v.dos; // hard black shadows: retro looks and SDSF 3270 only
// C64 looks (mockup 2026-12-05-tema-c64-5-propostas.dc.html, "pastas" list): folder colors, text and shadow of the mockup,
// in the mockup's folder order; Mach Monitor shows memory addresses before the name, Sector Editor shows "DIR"
const ORDEM_C64 = ['.analisys', '.claude', '.code', '.extensao', '.files', '.report', '.scripts', '.sessions'];
const prefixoC64 = (v, pasta) => { const u = v.c64ui; const i = ORDEM_C64.indexOf(pasta); if (!u || i < 0) return ''; return u.prefixo === 'endereco' ? '$' + (0x0800 + i * 0x800).toString(16).toUpperCase().padStart(4, '0') + ' ' : (u.prefixo || ''); };
const ehClaro = v => v.tipo === 'light';

function luz(hex) {
  const n = String(hex).replace('#', '');
  if (!/^[0-9a-f]{6}$/i.test(n)) return 0;
  const [r, g, b] = [0, 2, 4].map(i => parseInt(n.substr(i, 2), 16) / 255).map(x => x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
// text on the folder color. Retro looks: the approved rule (black only on the light .files); other looks: black or
// white, whichever has more contrast on that color
const contraste = (x, y) => (Math.max(luz(x), luz(y)) + 0.05) / (Math.min(luz(x), luz(y)) + 0.05);
const tinta = (fundo, retro = true) => retro ? (luz(fundo) > 0.35 ? '#000000' : '#FFFFFF') : (contraste(fundo, '#000000') >= contraste(fundo, '#FFFFFF') ? '#000000' : '#FFFFFF');

function corPasta(v, pasta) {
  if (v.dosui) return v.dosui.face;
  if (v.c64ui && ORDEM_C64.includes(pasta)) return v.c64ui.pastas[ORDEM_C64.indexOf(pasta)];
  if (ehRetro(v)) return CGA_PASTAS[pasta];
  const ansi = v.ansi || CGA_ANSI;
  return (ansi && ansi[ANSI_PASTAS[pasta]]) || CGA_PASTAS[pasta];
}

// DOS PC looks (mockups .code/prototipos/2026-12-13-maquete-desqview-x.html and -maquete-vga-copy.html): every row is an embossed
// button of the look, light on the top-left and shadow on the bottom-right. DV/X Workstation: gray face, the selection in the
// active-frame cyan and the open folder in the orange #FF9C31, sunk. Disk Cockpit 486: khaki face with a black edge, a lamp on
// each folder; the open folder sinks and its lamp lights up. Same keys as the other looks (selection, folders), plus the open state.
function cssExplorerDos(v) {
  const u = v.dosui, linha = '.explorer-folders-view .monaco-list-row', cockpit = u.estilo === 'cockpit';
  const alto = 'inset 2px 2px 0 ' + u.luz + ', inset -2px -2px 0 ' + u.sombra, fundo = 'inset 2px 2px 0 ' + u.sombra + ', inset -2px -2px 0 ' + u.luz;
  const css = {
    // the right side is kept free for the '◄' of the selection (DV/X) and the lamp (Cockpit): the row is a block with overflow hidden and
    // the label takes the whole width, so a mark that only follows the label is pushed out and disappears
    [linha + ' .monaco-tl-contents']: { 'background-color': u.face, margin: '2px 12px 2px 0', height: 'calc(100% - 4px) !important', 'box-shadow': alto, 'padding-left': '4px', position: 'relative', 'padding-right': '30px', 'box-sizing': 'border-box', ...(cockpit ? { outline: '1px solid #000000', 'outline-offset': '-1px' } : {}) },
    [linha + ' .monaco-tl-contents .label-name, ' + linha + ' .monaco-tl-contents .monaco-icon-name-container']: { color: u.tx + ' !important', ...(cockpit ? { 'text-shadow': '1px 1px 0 ' + u.luz } : {}) },
    [linha + '.selected .monaco-tl-contents, ' + linha + '.focused .monaco-tl-contents']: cockpit
      ? { 'background-color': '#000000 !important', 'box-shadow': fundo }
      : { 'background-color': u.moldura + ' !important', 'box-shadow': alto },
    [linha + '.selected .label-name, ' + linha + '.focused .label-name']: { color: (cockpit ? u.lampada : '#000000') + ' !important', 'text-shadow': 'none' },
    [linha + '.selected .monaco-tl-contents::after']: { content: "'◄'", color: cockpit ? u.lampada : '#000000', position: 'absolute', right: '8px', top: '50%', transform: 'translateY(-50%)', 'line-height': '1' }
  };
  // Cockpit: the Explorer is the khaki panel of the mockup (the buttons sit on khaki, not on black)
  if (cockpit) {
    css['.explorer-folders-view, .explorer-folders-view .monaco-list, .explorer-folders-view .monaco-list-rows'] = { 'background-color': u.face + ' !important' };
    // the expand arrows: black on khaki (the theme's side bar text is the light khaki, which vanished on the khaki)
    css['.explorer-folders-view .monaco-tl-twistie, .explorer-folders-view .monaco-tl-twistie::before'] = { color: u.tx + ' !important' };
    // the "Explorer" title strip and the root line (workspace name) above the list are khaki too, as in the mockup;
    // these keys are outside ".explorer-folders-view", so they are listed in SELETORES_EXPLORER_FORA (owned by M80 like the others)
    Object.assign(css, cssCabecaCockpit(u));
  }
  for (const p of PASTAS) {
    const sel = linha + "[aria-label^='" + p + "']";
    css[sel + ' .monaco-tl-contents'] = { 'background-color': u.face };
    css[sel + ' .monaco-icon-label, ' + sel + ' .monaco-icon-label *, ' + sel + ' .monaco-icon-label::after'] = { color: u.tx + ' !important' };
  }
  // the open folder (aria-expanded="true"), after the folder colors so it wins over them
  if (cockpit) {
    css[linha + "[aria-expanded='true'] .monaco-tl-contents"] = { 'box-shadow': fundo + ' !important' };
    css[linha + '[aria-expanded] .monaco-tl-contents::after'] = { content: "''", position: 'absolute', right: '8px', top: '50%', transform: 'translateY(-50%)', width: '14px', height: '9px', 'background-color': u.apagada, 'box-shadow': 'inset 1px 1px 0 ' + u.sombra };
    css[linha + "[aria-expanded='true'] .monaco-tl-contents::after"] = { 'background-color': u.lampada };
  } else {
    css[linha + "[aria-expanded='true'] .monaco-tl-contents"] = { 'background-color': u.sel + ' !important', 'box-shadow': 'inset 2px 2px 0 rgba(0, 0, 0, .4) !important' };
  }
  return css;
}

// Cockpit: the Explorer title strip and the root line of the Explorer in the khaki face, black text and icons
const PARTE_EXPLORER = '.monaco-workbench .part.sidebar:has(.explorer-folders-view)';
function cssCabecaCockpit(u) {
  const cab = '.monaco-workbench .part.sidebar .pane:has(.explorer-folders-view) > .pane-header';
  return {
    [PARTE_EXPLORER + ' > .title']: { 'background-color': u.face + ' !important', color: u.tx + ' !important', 'text-shadow': '1px 1px 0 ' + u.luz },
    [PARTE_EXPLORER + ' > .title .title-label h2, ' + PARTE_EXPLORER + ' > .title .codicon']: { color: u.tx + ' !important' },
    [cab]: { 'background-color': u.face + ' !important', color: u.tx + ' !important', 'text-shadow': '1px 1px 0 ' + u.luz, 'box-shadow': 'inset 0 -1px 0 ' + u.sombra },
    [cab + ' .title, ' + cab + ' .codicon']: { color: u.tx + ' !important' }
  };
}
const SELETORES_EXPLORER_FORA = Object.keys(cssCabecaCockpit({}));

// Explorer: every row as a block in the theme's button color; the template folders in their own color
function cssExplorer(v) {
  if (v.dosui) return cssExplorerDos(v);
  const sombra = v.c64ui ? '4px 4px 0 ' + v.c64ui.sombra : comSombra(v) ? '5px 3px 0 #000000' : ehClaro(v) ? '0 1px 2px rgba(0, 0, 0, .18)' : 'none';
  const linha = '.explorer-folders-view .monaco-list-row';
  const css = {
    [linha + ' .monaco-tl-contents']: { 'background-color': 'var(--vscode-button-background)', margin: '2px 12px 2px 0', height: 'calc(100% - 4px) !important', 'box-shadow': sombra, 'padding-left': '4px' },
    [linha + ' .monaco-tl-contents .label-name, ' + linha + ' .monaco-tl-contents .monaco-icon-name-container']: { color: 'var(--vscode-button-foreground) !important' },
    [linha + '.selected .monaco-tl-contents, ' + linha + '.focused .monaco-tl-contents']: ehRetro(v)
      ? { 'background-color': '#00AAFF !important', 'box-shadow': sombra }
      : { 'background-color': 'var(--vscode-list-activeSelectionBackground) !important', 'box-shadow': sombra },
    [linha + '.selected .label-name, ' + linha + '.focused .label-name']: { color: ehRetro(v) ? '#000000 !important' : 'var(--vscode-list-activeSelectionForeground) !important' },
    [linha + '.selected .monaco-tl-contents::after']: { content: "'◄'", color: ehRetro(v) ? '#FFFFFF' : 'var(--vscode-list-activeSelectionForeground)', 'margin-left': 'auto', 'padding-right': '4px' }
  };
  for (const p of PASTAS) {
    const fundo = corPasta(v, p), sel = linha + "[aria-label^='" + p + "']";
    css[sel + ' .monaco-tl-contents'] = { 'background-color': fundo };
    css[sel + ' .monaco-icon-label, ' + sel + ' .monaco-icon-label *, ' + sel + ' .monaco-icon-label::after'] = { color: (v.c64ui ? v.c64ui.pTx : tinta(fundo, ehRetro(v))) + ' !important' };
    const pre = prefixoC64(v, p);
    if (pre) css[sel + ' .label-name::before'] = { content: "'" + pre + "'" };
  }
  return css;
}

// Claude panel (webview): square corners, double borders, hard shadow on the retro looks
function cssWebview(v) {
  const s = comSombra(v);
  return {
    ':root, body': { '--corner-radius-small': '0px', '--corner-radius-medium': '0px', '--corner-radius-large': '0px' },
    "[class*='userMessage_']": { 'background-color': 'var(--vscode-editorWidget-background) !important', color: 'var(--vscode-editorWidget-foreground) !important', border: '3px double var(--vscode-editorWidget-border, var(--vscode-focusBorder)) !important', 'border-radius': '0 !important', 'box-shadow': s ? '9px 8px 0 #000000 !important' : 'none !important', padding: '6px 12px !important', 'margin-right': '12px' },
    "[class*='userMessageContainer_']": { margin: '6px 0 16px 0 !important' },
    "[class*='timelineMessage_']::before": { 'border-radius': '0 !important', 'background-color': 'var(--vscode-focusBorder) !important' },
    "[class*='toolNameText_']": { 'background-color': 'var(--vscode-button-background)', color: 'var(--vscode-button-foreground) !important', padding: '0 7px', 'box-shadow': s ? '4px 3px 0 #000000' : 'none', 'margin-right': '10px !important' },
    "[class*='codeBlockWrapper_'] pre": { background: 'var(--vscode-editorWidget-background) !important', color: 'var(--vscode-editorWidget-foreground) !important', 'border-radius': '0 !important', 'box-shadow': s ? '7px 6px 0 #000000' : 'none', 'margin-right': '10px !important' },
    "[class*='messageInputContainer_']": { 'border-radius': '0 !important' },
    // OUTPUT panel of the two-panel mode (/m80-output): the m80-motor draws an empty mark colored rgb(1, 2, 3) in its bar;
    // that panel's typing box is hidden, the bar stays (rule tested on the Claude panel's real DOM, 2026-12-11)
    "[class*='inputContainer_']:has([data-engine-site=\"AbovePrompt\"] [style*=\"rgb(1, 2, 3)\"]) > div:has([class*='inputWrapper_'])": { display: 'none !important' },
    "[class*='inputContainer_']:has([class*='messageInputContainer_'])": { border: '3px double var(--vscode-focusBorder) !important', 'border-radius': '0 !important', 'box-shadow': s ? '8px 8px 0 #000000 !important' : 'none !important' }
  };
}
const SELETORES_WEBVIEW = Object.keys(cssWebview({ moderno: true }));

// interface font: the look's font (IBM on the retro looks), always with a monospace fallback
function fonteUI(v) {
  // the IBM VGA 8x16 looks: exactly the font stack of the approved print
  if (v.fonte === 'PxPlus IBM VGA 8x16') return "'PxPlus IBM VGA 8x16', 'Px437 IBM VGA 8x16', Consolas, monospace";
  return v.moderno ? `'${v.fonte}', Consolas, monospace` : `'${v.fonte}', 'PxPlus IBM VGA 8x16', 'Px437 IBM VGA 8x16', Consolas, monospace`;
}

// merges the M80 keys into what the person already has (pure: returns new objects)
function mesclar(atual, novo, ehNossa) {
  const fora = {};
  for (const [k, val] of Object.entries(atual || {})) if (!ehNossa(k)) fora[k] = val;
  return Object.assign(fora, novo);
}
const nossaExplorer = k => k.startsWith('.explorer-folders-view') || SELETORES_EXPLORER_FORA.includes(k);
const nossaWebview = k => SELETORES_WEBVIEW.includes(k);

// which look the interface CSS is built from: the Manifest one (default) or the active look ("tema")
const baseDoModo = (modo, v) => modo === 'tema' ? v : MANIFEST;

function configuracao(v, atual = {}) {
  return {
    'custom-ui-style.font.sansSerif': fonteUI(v),
    'custom-ui-style.font.monospace': fonteUI(v),
    'custom-ui-style.webview.enable': true,
    'custom-ui-style.stylesheet': mesclar(atual['custom-ui-style.stylesheet'], cssExplorer(v), nossaExplorer),
    'custom-ui-style.webview.stylesheet': mesclar(atual['custom-ui-style.webview.stylesheet'], cssWebview(v), nossaWebview)
  };
}

// VS Code layer: writes only what changed (each change makes Custom UI Style ask for a reload)
async function aplicarAparencia(vscode, v, estado) {
  const modo = vscode.workspace.getConfiguration('m80').get('aparencia', 'manifest');
  if (!v || modo === 'desligada') return false;
  v = baseDoModo(modo, v);
  // no check that Custom UI Style is running: it is installed with M80 (extensionDependencies), and in Restricted Mode VS Code
  // keeps it off in that window; the settings written now take effect in the first window where it runs
  const cfg = vscode.workspace.getConfiguration();
  const atual = {}; for (const k of ['custom-ui-style.stylesheet', 'custom-ui-style.webview.stylesheet']) atual[k] = cfg.get(k);
  let mudou = false;
  for (const [k, val] of Object.entries(configuracao(v, atual))) {
    if (JSON.stringify(cfg.get(k)) === JSON.stringify(val)) continue;
    // refused while Custom UI Style is off (Restricted Mode): the next attempt writes it
    try { await cfg.update(k, val, vscode.ConfigurationTarget.Global); mudou = true; } catch { /* written on the next attempt */ }
  }
  // Custom UI Style injects the CSS into VS Code's own files and does not always re-inject after a settings change
  // (2026-12-02: the Manifest CSS was in settings.json but VS Code still showed the previous one). When what M80 wrote
  // differs from what it last asked to inject, it runs Custom UI Style's reload (which asks for the restart).
  const assinatura = JSON.stringify(configuracao(v));
  if (estado && estado.get('m80.aparenciaInjetada') !== assinatura) {
    try { await vscode.commands.executeCommand('custom-ui-style.reload'); await estado.update('m80.aparenciaInjetada', assinatura); } catch { /* Custom UI Style off: next time */ }
  }
  return mudou;
}

module.exports = { prefixoC64, aplicarAparencia, configuracao, baseDoModo, MANIFEST, cssExplorer, cssWebview, fonteUI, corPasta, tinta, EXT_CUSTOM_UI, PASTAS };
