// Claude layout (plan 2026-12-19): 1 · Single window, inverted  |  3 · Window + motor panel.
// The applied layout lives in .sessions/m80-layout.json (read by the m80-motor every second); m80.claudeLayout is the wish.
// A switch never cuts work: the extension writes a request in .sessions/m80-troca.json, the conversation that runs the
// m80-motor takes it, waits for the running answer to end, writes the continuity note and says 'pronta'; only then
// the extension writes the new layout and opens a new conversation (the note comes in on its own).
const fs = require('fs');
const path = require('path');

const LAYOUTS = ['inverted', 'motorPanel'];
const NOMES = { inverted: '1 · Single window, inverted', motorPanel: '3 · Window + motor panel' };
const ARQ_LAYOUT = 'm80-layout.json';
const ARQ_TROCA = 'm80-troca.json';
const SEM_DONO_MS = 6000; // nobody took the request: no conversation runs the motor, nothing to save
const GERANDO_MAX_MS = 120000; // the note did not come in 2 min: no switch

// ---------- pure core (tested by .scripts/testar-layout.js) ----------
function layoutValido(v) { return LAYOUTS.includes(v) ? v : 'motorPanel'; }
function lerLayout(texto) {
  try { return layoutValido(JSON.parse(String(texto)).layout); } catch { return null; }
}
// what to do now, from the request as the motor last wrote it
// returns { acao: 'aguardar' | 'aplicar' | 'desistir', aviso?, motivo? }
function passoDaTroca(t, id, inicio, agora, gerandoDesde) {
  if (!t || t.id !== id) return { acao: 'desistir', motivo: 'the switch request was replaced or removed' };
  if (t.estado === 'pedido') return agora - inicio >= SEM_DONO_MS ? { acao: 'aplicar', semConversa: true } : { acao: 'aguardar' };
  if (t.estado === 'recebido') return { acao: 'aguardar', aviso: 'the conversation took the switch' };
  if (t.estado === 'esperando') return { acao: 'aguardar', aviso: 'waiting for the running answer to finish (nothing is cut)' };
  if (t.estado === 'gerando') {
    if (gerandoDesde && agora - gerandoDesde >= GERANDO_MAX_MS) return { acao: 'desistir', motivo: 'the continuity note did not come in 2 minutes' };
    return { acao: 'aguardar', aviso: 'saving everything in the continuity note' };
  }
  if (t.estado === 'pronta') return { acao: 'aplicar' };
  if (t.estado === 'falhou') return { acao: 'desistir', motivo: t.motivo || 'the conversation could not save the continuity note' };
  return { acao: 'desistir', motivo: 'unknown switch state ' + t.estado };
}

// ---------- VS Code layer ----------
function sessoes() {
  const vscode = require('vscode');
  const f = vscode.workspace.workspaceFolders;
  if (!f || !f.length) return null;
  const d = path.join(f[0].uri.fsPath, '.sessions');
  return fs.existsSync(d) ? d : null;
}
function layoutAplicado(dir) {
  try { return lerLayout(fs.readFileSync(path.join(dir, ARQ_LAYOUT), 'utf8')); } catch { return null; }
}
function gravarLayout(dir, l) {
  fs.writeFileSync(path.join(dir, ARQ_LAYOUT), JSON.stringify({ layout: l, em: Date.now() }));
}
function lerTroca(dir) {
  try { return JSON.parse(fs.readFileSync(path.join(dir, ARQ_TROCA), 'utf8')); } catch { return null; }
}

let trocando = false;
async function trocarLayout(context, novo, abrirConversa) {
  const vscode = require('vscode');
  novo = layoutValido(novo);
  const cfg = () => vscode.workspace.getConfiguration('m80');
  const dir = sessoes();
  if (!dir) { await cfg().update('claudeLayout', novo, vscode.ConfigurationTarget.Global); return 'sem-sessions'; }
  const atual = layoutAplicado(dir) || 'motorPanel';
  if (atual === novo) { if (cfg().get('claudeLayout') !== novo) await cfg().update('claudeLayout', novo, vscode.ConfigurationTarget.Global); return 'igual'; }
  if (trocando) { vscode.window.showInformationMessage('M80: a layout switch is already running.'); return 'ocupado'; }
  trocando = true;
  const id = 't' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  let final = atual;
  try {
    const sim = await vscode.window.showWarningMessage('M80: switch the Claude layout to ' + NOMES[novo] + '?', { modal: true, detail: 'A new conversation opens. What is running finishes first (nothing is cut) and everything is saved in the continuity note, which the new conversation receives.' }, 'Switch');
    if (sim !== 'Switch') return 'cancelado';
    fs.writeFileSync(path.join(dir, ARQ_TROCA), JSON.stringify({ id, layout: novo, estado: 'pedido', em: Date.now() }));
    const inicio = Date.now();
    let gerandoDesde = 0;
    let cancelado = false;
    const r = await vscode.window.withProgress({ location: vscode.ProgressLocation.Notification, title: 'M80: switching the Claude layout to ' + NOMES[novo], cancellable: true }, async (prog, tok) => {
      tok.onCancellationRequested(() => { cancelado = true; });
      let ultimo = '';
      for (;;) {
        if (cancelado) return { acao: 'desistir', motivo: 'cancelled by you' };
        const t = lerTroca(dir);
        if (t && t.estado === 'gerando' && !gerandoDesde) gerandoDesde = Date.now();
        const p = passoDaTroca(t, id, inicio, Date.now(), gerandoDesde);
        if (p.acao !== 'aguardar') return p;
        if (p.aviso && p.aviso !== ultimo) { prog.report({ message: p.aviso }); ultimo = p.aviso; }
        await new Promise(res => setTimeout(res, 300));
      }
    });
    if (r.acao === 'aplicar') {
      gravarLayout(dir, novo);
      final = novo;
      try { fs.unlinkSync(path.join(dir, ARQ_TROCA)); } catch { /* nothing left */ }
      if (!r.semConversa && abrirConversa) await abrirConversa('layout switch to ' + NOMES[novo]);
      vscode.window.showInformationMessage('M80: Claude layout is now ' + NOMES[novo] + (r.semConversa ? '.' : '. The new conversation got the continuity note.'));
    } else {
      // the extension gives up: the request is marked so the conversation stops waiting
      try { const t = lerTroca(dir); if (t && t.id === id) fs.writeFileSync(path.join(dir, ARQ_TROCA), JSON.stringify({ ...t, estado: 'falhou', motivo: r.motivo, em: Date.now() })); } catch { /* the motor times out */ }
      vscode.window.showWarningMessage('M80: layout not switched: ' + r.motivo + '. Nothing was lost; the layout stays ' + NOMES[atual] + '.');
    }
    return r.acao;
  } finally {
    // the setting always ends on the layout really in use
    try { if (cfg().get('claudeLayout') !== final) await cfg().update('claudeLayout', final, vscode.ConfigurationTarget.Global); } catch { /* optional */ }
    trocando = false;
  }
}

function registrarLayout(context, abrirConversa) {
  const vscode = require('vscode');
  // first run in a project: the applied layout follows the setting (no conversation has used another one yet)
  const dir = sessoes();
  if (dir && !layoutAplicado(dir)) { try { gravarLayout(dir, layoutValido(vscode.workspace.getConfiguration('m80').get('claudeLayout'))); } catch { /* optional */ } }
  context.subscriptions.push(
    vscode.commands.registerCommand('m80.claudeLayout.inverted', () => trocarLayout(context, 'inverted', abrirConversa)),
    vscode.commands.registerCommand('m80.claudeLayout.motorPanel', () => trocarLayout(context, 'motorPanel', abrirConversa)),
    // changed in VS Code Settings: goes through the same safe switch
    vscode.workspace.onDidChangeConfiguration(e => {
      if (!e.affectsConfiguration('m80.claudeLayout') || trocando) return;
      const d = sessoes();
      const quer = layoutValido(vscode.workspace.getConfiguration('m80').get('claudeLayout'));
      if (d && (layoutAplicado(d) || 'motorPanel') !== quer) trocarLayout(context, quer, abrirConversa);
    })
  );
}

module.exports = { registrarLayout, trocarLayout, passoDaTroca, lerLayout, layoutValido, LAYOUTS, NOMES, SEM_DONO_MS, GERANDO_MAX_MS };
