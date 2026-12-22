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

// Touch 150: the active tab of the panel and of the side bars in full inverse, as in the approved mockup. Always installed and
// conditional on the theme class of the workbench, so switching looks needs no restart.
const K_ABA_TOUCH = ".monaco-workbench[class*='m80-mainframe-themes-touch-'] .pane-composite-part .composite-bar .action-item" + '.checked'.repeat(14); // outweighs the !important rules of the connected tabs
const K_GRUPO_TOUCH = ".monaco-workbench[class*='m80-mainframe-themes-touch-'] .part.editor .editor-group-container";
const K_EDITOR_TOUCH = K_GRUPO_TOUCH + ' .tabs-container > .tab' + '.active'.repeat(8);
// "showTabs": "single": no tabs, only the title of the open editor
const K_TITULO_TOUCH = K_GRUPO_TOUCH + ' > .title:not(.tabs) .title-label' + '.single-tab'.repeat(4);
// The inverse pair is read from activityBar.activeBackground / activityBar.foreground: in the phosphor palettes A, B and C they are the
// text and the background of the editor (same result as before); in the color palettes 1 to 5 they are the "now" colors of the palette
// (gerar-temas.js, coresPapeis). A palette whose "now" color has an outline (5 Paper: yellow marker, black line) gets it here too.
const TOUCH_PAPEIS = VISUAIS.filter(v => v.touchui && v.touchui.papeis);
const K_WB_TOUCH = ".monaco-workbench[class*='m80-mainframe-themes-touch-']";
function cssAbaTouch() {
  const fundo = 'var(--vscode-activityBar-activeBackground)', texto = 'var(--vscode-activityBar-foreground)';
  const r = {
    [K_WB_TOUCH]: { '--vscode-cornerRadius-large': '0px', '--vscode-cornerRadius-medium': '0px', '--vscode-editorArea-cornerRadius': '0px' },
    [K_ABA_TOUCH + ':not(.icon) > .active-item-indicator']: { 'background-color': fundo + ' !important' },
    [K_ABA_TOUCH + ':not(.icon) > .action-label']: { color: texto + ' !important' },
    [K_EDITOR_TOUCH + ' > .tab-fill']: { 'background-color': fundo + ' !important' },
    [K_TITULO_TOUCH]: { 'background-color': fundo, flex: '0 1 auto !important', padding: '0 18px !important' },
    [K_TITULO_TOUCH + ' .label-name, ' + K_TITULO_TOUCH + ' .label-description']: { color: texto + ' !important' },
    [K_EDITOR_TOUCH + ' .tab-label, ' + K_EDITOR_TOUCH + ' .tab-label *, ' + K_EDITOR_TOUCH + ' .tab-actions .codicon']: { color: texto + ' !important' }
  };
  for (const v of TOUCH_PAPEIS.filter(x => x.touchui.papeis.on[2])) {
    const so = k => k.replace(K_WB_TOUCH, ".monaco-workbench[class*='m80-mainframe-themes-" + v.id + "']"), o = { outline: '2px solid ' + v.touchui.papeis.on[2], 'outline-offset': '-2px' };
    r[so(K_ABA_TOUCH) + ':not(.icon) > .active-item-indicator'] = o; r[so(K_EDITOR_TOUCH) + ' > .tab-fill'] = o; r[so(K_TITULO_TOUCH)] = o;
  }
  return r;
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
    "[class*='inputContainer_']:has([class*='messageInputContainer_'])": { border: '3px double var(--vscode-focusBorder) !important', 'border-radius': '0 !important', 'box-shadow': s ? '8px 8px 0 #000000 !important' : 'none !important' },
    ...cssTouch(),
    ...cssLayoutClaude(),
    ...cssBotoesControle()
  };
}

// Touch 150 (mockup 2026-12-21-maquete-hp150.html): the request in a 1px box, half-brightness tool chips, thin frames, no shadow.
// Always installed and only acts while the active theme is a Touch 150 one (the body of the webview carries the theme name),
// so switching looks needs no reload. The colors come from the theme: the same rules serve the three palettes.
const K_TOUCH = "body:is([data-vscode-theme-id*='Touch 150'], [data-vscode-theme-name*='Touch 150'])";
function cssTouch() {
  const K = K_TOUCH, fg = 'var(--vscode-editor-foreground)', bg = 'var(--vscode-editor-background)', meio = 'var(--vscode-editorLineNumber-foreground)';
  return {
    [K + " [class*='userMessage_']"]: { background: bg + ' !important', color: fg + ' !important', border: '1px solid ' + fg + ' !important', 'box-shadow': 'none !important', padding: '5px 14px !important' },
    [K + " [class*='timelineMessage_']::before"]: { 'background-color': meio + ' !important', 'box-shadow': 'none !important' },
    [K + " [class*='timelineMessage_'][class*='message_'][class*='dotProgress_'][class*='dotProgress_']::before"]: { background: fg + ' !important', 'background-color': fg + ' !important' },
    [K + " [class*='toolNameText_']"]: { 'background-color': meio, color: bg + ' !important', padding: '0 8px', 'box-shadow': 'none' },
    [K + " [class*='toolNameText_'] *"]: { color: bg + ' !important', opacity: '1 !important' },
    [K + " [class*='agentsPill_'] [class*='dot_']"]: { 'background-color': fg + ' !important', color: fg + ' !important' },
    [K + " [class*='codeBlockWrapper_'] pre"]: { background: bg + ' !important', color: fg + ' !important', border: '1px solid ' + meio + ' !important', 'box-shadow': 'none' },
    // the frame goes only around the typing box, not around the whole dock (band + box), which matches the same class name
    [K + " [class*='inputContainer_']:has([class*='messageInputContainer_'])"]: { border: '2px solid ' + fg + ' !important', background: bg + ' !important', 'box-shadow': 'none !important' },
    [K + " [class*='chatContainer_'] > [class*='inputContainer_']:has([class*='messageInputContainer_'])"]: { border: '0 !important' },
    [K + " [class*='sendButton_']"]: { 'background-color': fg + ' !important', color: bg + ' !important', 'border-radius': '0 !important' },
    [K + " [class*='sendButton_'] svg *"]: { fill: bg + ' !important', color: bg + ' !important' },
    [K + " [class*='messageInputContainer_']::after"]: { 'background-image': 'none !important' },
    [K + " [class*='abovePrompt_'] [class*='marked_']"]: { 'border-color': meio + ' !important', 'border-radius': '0 !important' },
    [K + " [class*='abovePrompt_'] [class*='band_']"]: { 'border-radius': '0 !important' },
    [K + " [class*='permissionRequestContainer_']"]: { background: bg + ' !important', border: '4px double ' + fg + ' !important', 'border-radius': '0 !important', 'box-shadow': 'none !important' },
    [K + " [class*='permissionRequestInput_'], " + K + " [class*='rejectMessageInput_']"]: { background: bg + ' !important', 'border-color': meio + ' !important' },
    [K + " [class*='toolBody_']"]: { background: bg + ' !important', 'border-color': meio + ' !important' },
    [K + " [class*='spinnerRow_'] [class*='icon_'], " + K + " [class*='spinnerRow_'] [class*='icon_'] svg *"]: { color: fg + ' !important', fill: fg + ' !important' },
    ...cssTouchPapeis()
  };
}

// Touch 150, color palettes 1 to 5 (approved on 2026-12-21, mockup .code/prototipos/2026-12-21-touch150-5-cores.html): in the Claude panel
// what you type and what you asked take the "you" color, the tool chips the tool color, the dot of the step that is running and the
// focused answer of a permission card the "now" color, the frames the frame color. One rule per palette writes its colors as variables
// (the theme name on the body of the webview says which palette is on); the rules after it are the same for the five.
// The phosphor palettes A, B and C match none of these selectors. :not(#m80) only raises the weight over the rules of cssTouch.
const kTouchPaleta = v => { const n = 'Touch 150 ' + v.nome.replace(/^M80 Touch 150 (\S+) .*$/, '$1') + ' '; return "[data-vscode-theme-id*='" + n + "'], [data-vscode-theme-name*='" + n + "']"; };
const kTouchTodas = () => 'body:is(' + TOUCH_PAPEIS.map(kTouchPaleta).join(', ') + '):not(#m80)';
function cssTouchPapeis() {
  if (!TOUCH_PAPEIS.length) return {};
  const r = {}, V = n => 'var(--m80-' + n + ')', K = kTouchTodas();
  for (const v of TOUCH_PAPEIS) {
    const p = v.touchui.papeis, vars = { '--m80-ln': p.ln, '--m80-on-o': p.on[2] || 'transparent', '--m80-tl-x': p.tl[2], '--m80-soft': v.touchui.soft, '--m80-resp-b': v.touchui.resp[0], '--m80-resp-ln': v.touchui.resp[1] };
    for (const k of ['hd', 'tab', 'ag', 'tl', 'on', 'ky', 'me', 'er']) { vars['--m80-' + k + '-b'] = p[k][0]; vars['--m80-' + k + '-t'] = p[k][1]; }
    r['body:is(' + kTouchPaleta(v) + ')'] = vars;
  }
  const dock = " [class*='inputContainer_']:has([class*='messageInputContainer_'])", perm = " [class*='permissionRequestContainer_']", bt = " [class*='buttonContainer_'] [class*='button_']";
  // Claude's answer in words (asked on 2026-12-21: "it is all mixed up, I cannot tell what is your answer"): the row of an answer that is
  // neither a tool call nor a thought gets the soft ground and a thick bar in the agents color, so it stands apart from tool rows, thoughts
  // and command output. Row and marks read on the real webview of claude-code 2.1.353 with claudeCode.newLook on (test VS Code, by CDP).
  // 1.28.3: data-tool is only on tools with a renderer of their own; ListAgents, TaskUpdate, ScheduleWakeup and unknown tools have none and
  // took the answer band on the real screen. Every tool row has a toolUse_ block, so that is what keeps tools out.
  const resp = " [data-testid='assistant-message']:not(:has([data-tool])):not(:has([class*='toolUse_'])):not(:has([class*='thinking_']))";
  Object.assign(r, {
    // 1.28.6: ground and frame of the band per palette (--m80-resp-b, --m80-resp-ln); the dark palettes keep the soft ground and no frame
    [K + resp]: { background: V('resp-b') + ' !important', 'box-shadow': 'inset 8px 0 0 ' + V('ag-b') + ', inset 0 0 0 1px ' + V('resp-ln') + ' !important', 'padding-bottom': '12px !important', 'margin-top': '10px !important', 'margin-bottom': '6px !important' },
    // the bar takes the place of the dot of the row (the new look of Claude Code paints that dot with rules that outweigh a color here)
    [K + resp + '::before']: { display: 'none !important' },
    [K + " [class*='userMessage_']"]: { background: V('me-b') + ' !important', color: V('me-t') + ' !important', border: '1px solid ' + V('me-t') + ' !important' },
    [K + " [class*='timelineMessage_'][class*='message_'][class*='dotProgress_'][class*='dotProgress_']::before"]: { background: V('on-b') + ' !important', 'background-color': V('on-b') + ' !important' },
    [K + " [class*='toolNameText_']"]: { 'background-color': V('tl-b'), color: V('tl-t') + ' !important' },
    [K + " [class*='toolNameText_'] *"]: { color: V('tl-t') + ' !important' },
    [K + " [class*='agentsPill_'] [class*='dot_']"]: { 'background-color': V('ag-b') + ' !important', color: V('ag-b') + ' !important' },
    [K + " [class*='codeBlockWrapper_'] pre"]: { 'border-color': V('ln') + ' !important' },
    [K + dock]: { border: '2px solid ' + V('me-t') + ' !important', background: V('me-b') + ' !important', '--app-input-foreground': V('me-t'), '--app-input-placeholder-foreground': 'var(--vscode-editorLineNumber-foreground)' },
    // the dock (band + box) matches the same class name: no frame around it and the background of the screen
    [K + " [class*='chatContainer_'] >" + dock]: { border: '0 !important', background: 'var(--vscode-editor-background) !important' },
    [K + " [class*='sendButton_']"]: { 'background-color': V('me-t') + ' !important', color: V('me-b') + ' !important' },
    [K + " [class*='sendButton_'] svg *"]: { fill: V('me-b') + ' !important', color: V('me-b') + ' !important' },
    [K + " [class*='abovePrompt_'] [class*='marked_']"]: { 'border-color': V('ln') + ' !important' },
    [K + " [class*='permissionRequestInput_'], " + K + " [class*='rejectMessageInput_']"]: { 'border-color': V('ln') + ' !important' },
    [K + " [class*='toolBody_']"]: { 'border-color': V('ln') + ' !important' },
    // permission card: the answers are soft keys, the focused one is "now"
    [K + perm + bt]: { 'background-color': V('ky-b') + ' !important', color: V('ky-t') + ' !important', 'border-radius': '0 !important' },
    [[0, 1, 2].map(i => K + perm + '[data-focused-index="' + i + '"]' + bt + ':nth-child(' + (i + 1) + '):not(:disabled)').join(', ')]: { 'background-color': V('on-b') + ' !important', color: V('on-t') + ' !important', outline: '2px solid ' + V('on-o') }
  });
  // one color per tool (palette 2): the panel names the tool in data-tool on the row when it does; without it the chip keeps the tool color
  for (const v of TOUCH_PAPEIS) for (const [tool, c] of Object.entries(v.touchui.papeis.ft || {})) {
    const k = 'body:is(' + kTouchPaleta(v) + "):not(#m80) [data-tool='" + tool + "'] [class*='toolNameText_']";
    r[k] = { 'background-color': c[0], color: c[1] + ' !important' }; r[k + ' *'] = { color: c[1] + ' !important' };
  }
  return r;
}

// Claude layout 1 · Single window, inverted (plan 2026-12-19). Proven on the real webview of claude-code 2.1.353
// (.scripts/testar-forma1.js + lab with the real index.js/index.css, 2026-12-19). It is always installed and only acts while
// the m80-motor draws its invisible mark (color #010204 = rgb(1, 2, 4)) in the AbovePrompt band, so the switch needs no reload.
// The chat container scrolls; the typing box sticks on top with an opaque backdrop; the turns are drawn newest first;
// the spacer kept for the box at the bottom goes to 0; the request is not pinned while the round scrolls;
// the box's menus and tips (/ commands, @ files, model, +, permission mode, mic, rating banner) open downward.
const MARCA_FORMA1 = 'rgb(1, 2, 4)';
const MARCA_SALTO = 'rgb(1, 2, 5)';
const K_FORMA1 = "[class*='chatContainer_']:has(> [class*='inputContainer_'] [data-engine-site=\"AbovePrompt\"] [style*=\"" + MARCA_FORMA1 + "\"])";
function cssLayoutClaude() {
  const K = K_FORMA1;
  const I = K + " > [class*='inputContainer_']";
  const M = K + " > [class*='messagesContainer_']";
  const r = {};
  // the view follows the answer as it is written (2026-12-20 bug: it did not scroll by itself): the chat container snaps
  // (proximity) to the end of the Claude 'tail' row, which is moved right after the newest round; a small target is
  // re-snapped by the browser as the answer above it grows. Reading the middle of the answer or the history: no snap.
  r[K] = { 'overflow-y': 'auto !important', 'overflow-x': 'hidden !important', 'scroll-snap-type': 'y proximity !important', isolation: 'isolate' };
  // for an instant after a round starts the motor also draws MARCA_SALTO: mandatory snap brings the new request into view
  // even when the history was scrolled, then the scroll is free again
  r[K + ":has(> [class*='inputContainer_'] [data-engine-site=\"AbovePrompt\"] [style*=\"" + MARCA_SALTO + "\"])"] = { 'scroll-snap-type': 'y mandatory !important' };
  r[I] = { position: 'sticky !important', 'z-index': '10', top: '0 !important', bottom: 'auto !important', left: 'auto !important', right: 'auto !important', order: '-1', 'flex-shrink': '0', margin: '8px auto 6px !important', width: 'calc(100% - 32px)', 'background-color': 'var(--app-primary-background) !important' };
  r[I + '::before'] = { content: "''", position: 'absolute', left: '-100vmax', right: '-100vmax', top: '-100vmax', bottom: '-6px', background: 'var(--app-primary-background)', 'z-index': '-1', 'pointer-events': 'none' };
  r[K + " > [class*='messageGradient_']"] = { display: 'none !important' };
  // display: the new look of Claude Code (claudeCode.newLook) makes this container a block, and a block ignores column-reverse
  // and order (2026-12-20 bug: the rounds were not inverted on the real screen)
  r[M] = { display: 'flex !important', overflow: 'visible !important', flex: '0 0 auto !important', 'flex-direction': 'column-reverse !important', 'justify-content': 'flex-end !important', 'padding-top': '4px !important', 'padding-bottom': '24px !important' };
  // the newest round is the one right before the tail; the tail (Claude's spinner row) is drawn right after it, not above it
  r[M + " > [class*='turn_']:has(+ [class*='tail_'])"] = { order: '2 !important' };
  r[M + " > [class*='tail_']"] = { display: 'flex !important', 'flex-direction': 'column !important', order: '1 !important', 'scroll-snap-align': 'end !important', 'min-height': '1px' };
  r[M + " > [class*='tail_'] > div:has(> [data-chat-end])"] = { height: '0 !important', 'min-height': '0 !important' };
  // the request is not pinned here: the box above has a variable height and the new look draws the pinned request with no
  // background, so it covered the answer (2026-12-20 bug); it stays in its place, at the start of its round
  r[M + " [class*='stickyHeader_']"] = { position: 'relative !important', top: 'auto !important' };
  // new look: a submenu (flyout_) is placed by Claude itself; the other menus are sized for the room ABOVE the box, so here
  // they get the room below it (--menu-view = bottom of the box + 51px, written by Claude) and lose the upward shift
  r[I + " [class*='menuPopup_']:not([class*='flyout_'])"] = { translate: 'none !important', 'max-height': 'min(32em, max(9em, calc(100vh - var(--menu-view, 195px) - 8px))) !important' };
  r[I + " :is([class*='menuPopup_']:not([class*='flyout_']), [class*='micTooltip_'], [class*='banner_'], [class*='host_'] > [class*='popup_'])"] = { top: '100% !important', bottom: 'auto !important', 'margin-top': '8px !important', 'margin-bottom': '0 !important' };
  return r;
}
// ▶ ⏸ ⏹ of the m80-motor (AbovePrompt band): the same exact colors on every theme. The Claude panel draws a plugin Button
// as <button data-press-key="<key>"> with the label only (the color of a Text child does not reach it), so the color is set
// here: ▶ green, ⏸ yellow, ⏹ red; an inactive button (dimColor) keeps its color at half strength.
const CORES_CONTROLE = { 'm80-play': '#22C55E', 'm80-pause': '#FACC15', 'm80-stop': '#EF4444' };
function cssBotoesControle() {
  const r = {};
  for (const [k, cor] of Object.entries(CORES_CONTROLE)) {
    r["[data-engine-site=\"AbovePrompt\"] button[data-press-key=\"" + k + "\"]"] = { color: cor + ' !important', 'font-weight': 'bold' };
    r["[data-engine-site=\"AbovePrompt\"] button[class*='buttonDim_'][data-press-key=\"" + k + "\"]"] = { opacity: '0.5' };
  }
  return r;
}
// selectors M80 wrote in earlier versions and no longer writes: removed from the setting on the next write
const SELETORES_WEBVIEW_ANTIGOS = ["[class*='inputContainer_']:has([data-engine-site=\"AbovePrompt\"] [style*=\"rgb(1, 2, 3)\"]) > div:has([class*='inputWrapper_'])",
  // 1.26.0 to 1.26.2: the menus rule without the flyout exception
  K_FORMA1 + " > [class*='inputContainer_'] :is([class*='menuPopup_'], [class*='micTooltip_'], [class*='banner_'], [class*='host_'] > [class*='popup_'])",
  // 1.28.1 and 1.28.2: the answer rule without the toolUse_ exception (it stayed next to the new one and kept the band on tool rows)
  ...["", "::before"].map(fim => kTouchTodas() + " [data-testid='assistant-message']:not(:has([data-tool])):not(:has([class*='thinking_']))" + fim)];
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
const nossaExplorer = k => k.startsWith('.explorer-folders-view') || k.startsWith(".monaco-workbench[class*='m80-mainframe-themes-touch-") || SELETORES_EXPLORER_FORA.includes(k);
const nossaWebview = k => SELETORES_WEBVIEW.includes(k) || SELETORES_WEBVIEW_ANTIGOS.includes(k);

// which look the interface CSS is built from: the Manifest one (default) or the active look ("tema")
const baseDoModo = (modo, v) => modo === 'tema' ? v : MANIFEST;

function configuracao(v, atual = {}) {
  return {
    'custom-ui-style.font.sansSerif': fonteUI(v),
    'custom-ui-style.font.monospace': fonteUI(v),
    'custom-ui-style.webview.enable': true,
    'custom-ui-style.stylesheet': mesclar(atual['custom-ui-style.stylesheet'], { ...cssExplorer(v), ...cssAbaTouch() }, nossaExplorer),
    'custom-ui-style.webview.stylesheet': mesclar(atual['custom-ui-style.webview.stylesheet'], cssWebview(v), nossaWebview)
  };
}

// VS Code layer: writes only what changed (each change makes Custom UI Style ask for a reload)
async function aplicarAparencia(vscode, v, estado) {
  const modo = vscode.workspace.getConfiguration('m80').get('aparencia', 'manifest');
  if (!v || modo === 'desligada') return aplicarSoLayout(vscode);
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
  // 1.28.4: it also runs when the setting was rewritten with the same clean configuration (a selector M80 stopped writing left the
  // setting): without it the old rule stays in VS Code's files.
  const assinatura = JSON.stringify(configuracao(v));
  if (estado && (mudou || estado.get('m80.aparenciaInjetada') !== assinatura)) {
    try { await vscode.commands.executeCommand('custom-ui-style.reload'); await estado.update('m80.aparenciaInjetada', assinatura); } catch { /* Custom UI Style off: next time */ }
  }
  return mudou;
}

// look off (or a theme that is not an M80 look): only the Claude layout rules are kept in the Claude panel
async function aplicarSoLayout(vscode) {
  const cfg = vscode.workspace.getConfiguration();
  const atual = cfg.get('custom-ui-style.webview.stylesheet') || {};
  const fora = {}; for (const [k, val] of Object.entries(atual)) if (!SELETORES_WEBVIEW_ANTIGOS.includes(k) && !SELETORES_LAYOUT.includes(k)) fora[k] = val;
  const novo = Object.assign(fora, cssLayoutClaude(), cssBotoesControle());
  let mudou = false;
  try {
    if (cfg.get('custom-ui-style.webview.enable') !== true) { await cfg.update('custom-ui-style.webview.enable', true, vscode.ConfigurationTarget.Global); mudou = true; }
    if (JSON.stringify(atual) !== JSON.stringify(novo)) { await cfg.update('custom-ui-style.webview.stylesheet', novo, vscode.ConfigurationTarget.Global); mudou = true; }
  } catch { /* Custom UI Style off (Restricted Mode): the next attempt writes it */ }
  // same as the look: Custom UI Style injects the new CSS on its reload (asks for the restart once)
  if (mudou) { try { await vscode.commands.executeCommand('custom-ui-style.reload'); } catch { /* next time */ } }
  return mudou;
}
const SELETORES_LAYOUT = [...Object.keys(cssLayoutClaude()), ...Object.keys(cssBotoesControle())];

module.exports = { cssAbaTouch, cssLayoutClaude, MARCA_SALTO, cssBotoesControle, CORES_CONTROLE, MARCA_FORMA1, prefixoC64, aplicarAparencia, configuracao, baseDoModo, MANIFEST, cssExplorer, cssWebview, fonteUI, corPasta, tinta, EXT_CUSTOM_UI, PASTAS };
