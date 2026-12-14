// Two Claude panels: type in the INPUT panel, the OUTPUT panel answers and shows the M80 bar.
//
// One module, three parts:
//   1. Pure rules (exported, tested without the engine): who owns a role, who may take it back, channel lines.
//   2. Files under .sessions (the only shared state between the two conversations):
//        m80-canal.jsonl          the channel: one JSON line per message typed in the INPUT panel
//        m80-papel-<role>.json    the owner of each role: { sid, vivo, livre?, vistas?, continuar? }
//        m80-ponte.log            the log: every message, attachment and role change, last 300 lines
//        m80-ponte-anexos/        images and documents pasted in the INPUT panel
//        m80-paineis.json         the mode chosen in the extension (twoPanels | traditional)
//        m80-papel-pedido.json    the role the extension gives to ONE conversation, named by its id: { papel, sid, ate }
//        m80-conversas/<sid>.json every live conversation of the project: { sid, inicio, vivo, desenhada, colunas, papel }
//   3. Hooks: commands, session start/end, prompt hand-over and the delivery timer.
//
// Rules (2026-12-12, after two OUTPUT conversations answered every message twice):
//   - single owner: a panel whose role file names another session drops the role on its next tick;
//   - roles outlive conversations: a conversation that ends or hands over (85% note, /m80-continue) frees its role,
//     and the next conversation of the project takes it back by itself, continuing from the note without the user;
//   - the channel file was renamed from m80-ponte.jsonl, so conversations still running an older motor stop receiving.
// Rules (2026-12-13, after a reload where the Claude side-bar conversation took the INPUT role of the new tab):
//   - every change of a shared file is a conditional write ($.fs.write with ifVersion, atomic between conversations):
//     two conversations that start in the same instant can never both own a role, and no log line is lost;
//   - a role request names the conversation it is for (the extension finds it in m80-conversas/); any other ignores it;
//   - while the extension builds the two panels (m80-montagem.json active) no conversation takes a role back by itself.

import type { Register } from 'claude-code'
import { montagemAtiva } from './barra'

export type Papel = 'entrada' | 'saida'
export type DonoPapel = { sid: string; vivo: number; livre?: number; vistas?: number; continuar?: boolean }
export type LinhaCanal = { id: number; texto: string; anexos?: string[] }

export const ARQ = {
  canal: 'm80-canal.jsonl',
  log: 'm80-ponte.log',
  anexos: 'm80-ponte-anexos',
  diagnostico: 'm80-diagnostics.txt',
  dono: (p: Papel) => 'm80-papel-' + p + '.json',
  conversas: 'm80-conversas', // one file per live conversation: { sid, inicio, vivo, desenhada, colunas, papel }
  modo: 'm80-paineis.json', // written by the M80 extension: { modo: 'twoPanels' | 'traditional' } (setting m80.claudePanels)
  pedido: 'm80-papel-pedido.json', // written by the extension right before it opens a Claude tab: { papel, ate }
}

export const TEMPO = {
  entregaMs: 700, // OUTPUT panel reads the channel this often
  pulsoMs: 3000, // owner heartbeat
  paradoMs: 10000, // owner silent longer than this counts as gone
  janelaMs: 30 * 60 * 1000, // a role left longer than this is not taken back by itself
  vigiaMs: 500, // a conversation without a role looks for a request naming it this often
  presencaMs: 5000, // every conversation refreshes its file in m80-conversas/ this often
}

// empty Text in this exact color, drawn only in the OUTPUT panel: the M80 extension's webview CSS finds it
// (style "color: rgb(1, 2, 3)") and hides that panel's typing box, keeping the bar (tested on the real DOM, 2026-12-11)
export const MARCA_SAIDA = '#010203'

// ---------- 1. pure rules ----------

// what a starting conversation does with a role file: 'proprio' = it is already the owner (plugin reload),
// 'retomar' = the owner left (ended, handed over, or silent) recently enough, null = leave it alone
export function decidirRetomada(d: DonoPapel | null, sid: string, agora: number): 'proprio' | 'retomar' | null {
  if (!d || !d.sid) return null
  if (d.sid === sid) return 'proprio'
  const largado = d.livre !== undefined || agora - (d.vivo || 0) > TEMPO.paradoMs
  const ultimo = Math.max(d.vivo || 0, d.livre || 0)
  return largado && agora - ultimo < TEMPO.janelaMs ? 'retomar' : null
}

export function proximoId(linhas: LinhaCanal[]): number {
  return linhas.reduce((m, l) => Math.max(m, l.id), 0) + 1
}

// attachment paths go INSIDE the text, so the OUTPUT panel reads them with any version of the motor
export function textoComAnexos(texto: string, anexos: string[]): string {
  if (!anexos.length) return texto
  return texto + '\n\n[Attachments sent from the INPUT panel; open each one with Read]\n' + anexos.map(a => '- ' + a).join('\n')
}

// ">> /cmd" in the INPUT panel: the command runs in the OUTPUT panel (it has no typing box)
export function paraSaida(texto: string): string | null {
  const t = texto.trim()
  return t.startsWith('>>') ? t.slice(2).trim() : null
}

export type ModoPaineis = 'twoPanels' | 'traditional'

// no mode file (plugin without the extension): two panels, roles only by command or taken back
export function lerModoTexto(texto: string | null): ModoPaineis {
  try { return JSON.parse(String(texto)).modo === 'traditional' ? 'traditional' : 'twoPanels' } catch { return 'twoPanels' }
}

// a role request is good until its deadline
export function pedidoValido(texto: string | null, agora: number): Papel | null {
  try {
    const p = JSON.parse(String(texto))
    return (p.papel === 'entrada' || p.papel === 'saida') && Number(p.ate) > agora ? p.papel : null
  } catch { return null }
}

// ...and only for the conversation it names (a request without a name is from an older extension: ignored,
// because "the next conversation that starts" is exactly what the side-bar conversation stole on 2026-12-13)
export function pedidoPara(texto: string | null, agora: number, sid: string): Papel | null {
  const p = pedidoValido(texto, agora)
  if (!p || !sid) return null
  try { return JSON.parse(String(texto)).sid === sid ? p : null } catch { return null }
}

export type Troca = 'feito' | 'recusado' | 'ocupado'

export const PROMPT_CONTINUAR = 'Continue the work from the continuity note loaded at the start of this conversation: resume at NEXT STEP, without waiting for the user.'

// ---------- 2. state and files ----------

const estado = {
  papel: '' as '' | Papel,
  vistas: 0,
  sid: '',
  ultimoPulso: 0,
  entregando: false,
  parar: (() => {}) as () => void,
  inicio: 0,
  desenhada: false,
  colunas: 0,
  vigiando: false,
}

// a timer's stop function (the test engine answers clock.every with nothing)
function parador(x: any): () => void {
  return typeof x === 'function' ? x : (x && typeof x.cancel === 'function' ? () => x.cancel() : () => {})
}

async function dormir($: any, ms: number) {
  try { await $.clock.sleep(ms) } catch { /* no sleep: try again at once */ }
}

// changes a shared file in one atomic step between conversations: fn gets the current text (null when missing) and
// returns the new text, or null to leave the file alone. The write only lands while the file is still the version that
// was read ($.fs.write ifVersion); otherwise it reads again and retries. Where the engine gives no version (a hook
// answered stat), it falls back to a plain write.
export async function trocar($: any, f: string, fn: (atual: string | null) => string | null): Promise<Troca> {
  let versao: number | undefined
  for (let i = 0; i < 12; i++) {
    let existe = false
    try { existe = await $.fs.exists(f) } catch { existe = false }
    if (versao === undefined) {
      if (!existe) versao = 0
      else { try { const st: any = await $.fs.stat(f); versao = typeof st?.version === 'number' ? st.version : -1 } catch { versao = -1 } }
    }
    let atual: string | null = null
    if (existe) { try { atual = String(await $.fs.read(f)) } catch { atual = null } }
    const novo = fn(atual)
    if (novo === null) return 'recusado'
    if (versao < 0) { try { await $.fs.write(f, novo); return 'feito' } catch { return 'ocupado' } }
    let r: any
    try { r = await $.fs.write(f, novo, { ifVersion: versao }) } catch { versao = undefined; await dormir($, 20 + i * 15); continue }
    if (r && r.isSet === false) { versao = typeof r.version === 'number' ? r.version : undefined; continue }
    return 'feito'
  }
  return 'ocupado'
}

function lerJson(texto: string | null): any {
  try { return texto ? JSON.parse(texto) : null } catch { return null }
}

function comoDono(texto: string | null): DonoPapel | null {
  const d = lerJson(texto)
  return d && typeof d.sid === 'string' ? d : null
}

let pastaSessoes: string | null | undefined

// the project's .sessions folder (null when the project has none: the panels then work alone)
async function raizSessoes($: any): Promise<string | null> {
  if (pastaSessoes !== undefined) return pastaSessoes
  try {
    const raiz = String(await $.session.root()).split(String.fromCharCode(92)).join('/')
    pastaSessoes = (await $.fs.exists(raiz + '/.sessions')) ? raiz + '/.sessions' : null
  } catch { pastaSessoes = null }
  return pastaSessoes
}

export function papelAtual(): '' | Papel {
  return estado.papel
}

async function idSessao($: any): Promise<string> {
  if (!estado.sid) { try { estado.sid = String(await $.session.id()) } catch { estado.sid = '' } }
  return estado.sid
}

// one line per event, never lost when several conversations write at once (conditional write)
export async function log($: any, dir: string, msg: string) {
  try {
    const linha = new Date().toISOString() + ' [' + (estado.papel || '-') + '] ' + msg + (estado.sid ? ' {' + estado.sid.slice(0, 8) + '}' : '')
    await trocar($, dir + '/' + ARQ.log, atual => {
      const antes = String(atual || '').split('\n').filter(Boolean)
      antes.push(linha)
      return antes.slice(-300).join('\n') + '\n'
    })
  } catch { /* the log never stops the bridge */ }
}

async function lerCanal($: any, dir: string): Promise<LinhaCanal[]> {
  try {
    const f = dir + '/' + ARQ.canal
    if (!(await $.fs.exists(f))) return []
    return String(await $.fs.read(f)).split('\n').filter(Boolean).map(l => JSON.parse(l))
      .filter(l => Number.isFinite(l.id) && typeof l.texto === 'string')
  } catch { return [] }
}

async function lerDono($: any, dir: string, p: Papel): Promise<DonoPapel | null> {
  return comoDono(await lerTexto($, dir + '/' + ARQ.dono(p)))
}

async function lerTexto($: any, f: string): Promise<string | null> {
  try { return (await $.fs.exists(f)) ? String(await $.fs.read(f)) : null } catch { return null }
}

// the role file changes only while cond holds on what is there at that instant (atomic between conversations)
async function trocarDono($: any, dir: string, p: Papel, cond: (d: DonoPapel | null) => boolean, novo: () => DonoPapel): Promise<Troca> {
  return trocar($, dir + '/' + ARQ.dono(p), atual => (cond(comoDono(atual)) ? JSON.stringify(novo()) : null))
}

// the extension is building the two panels right now: no conversation takes a role back by itself meanwhile
async function montando($: any, dir: string): Promise<boolean> {
  return montagemAtiva(lerJson(await lerTexto($, dir + '/m80-montagem.json')), Date.now())
}

// ---------- presence: every live conversation of the project, so the extension can tell which one its tab opened ----------

async function gravarPresenca($: any, dir: string) {
  try {
    const sid = await idSessao($)
    if (!sid) return
    await $.fs.write(dir + '/' + ARQ.conversas + '/' + sid + '.json', JSON.stringify({
      sid, inicio: estado.inicio, vivo: Date.now(), desenhada: estado.desenhada, colunas: estado.colunas, papel: estado.papel,
    }))
  } catch { /* presence is a hint for the extension; the bridge works without it */ }
}

// called by the band (ui.render AbovePrompt): the conversation is on screen, in a panel this many columns wide
export async function registrarDesenho($: any, colunas: number) {
  const c = Number(colunas) || 0
  if (estado.desenhada && Math.abs(c - estado.colunas) < 2) return
  estado.desenhada = true
  estado.colunas = c
  const dir = await raizSessoes($)
  if (dir) await gravarPresenca($, dir)
}

// ---------- attachments: $.prompt.media (base64 in 4 MiB pieces) -> .b64 text -> base64 -d -> real file ----------

// base64 text file -> real file with the base64 command (macOS, Linux and Git Bash have it; macOS before 13 spells it -D)
export async function decodificar($: any, origem: string, destino: string): Promise<{ bytes?: number; erro?: string }> {
  const q = (x: string) => "'" + x.split('\\').join('/').split("'").join("'\\''") + "'"
  const ent = q(origem), sai = q(destino)
  const cmd = '(base64 -d < ' + ent + ' > ' + sai + ' 2>/dev/null || base64 -D < ' + ent + ' > ' + sai + ')'
  let r: any
  try { r = await $.tool.call({ tool: 'Bash', command: cmd } as any) } catch (x: any) { return { erro: 'Bash: ' + String(x?.message ?? x).slice(0, 200) } }
  if (r?.deny) return { erro: 'Bash denied: ' + String(r.deny).slice(0, 200) }
  try {
    const st: any = await $.fs.stat(destino)
    return st && st.size > 0 ? { bytes: st.size } : { erro: 'empty file after base64: ' + JSON.stringify(r).slice(0, 200) }
  } catch { return { erro: 'file not created: ' + JSON.stringify(r).slice(0, 200) } }
}

async function guardarAnexos($: any, e: any, dir: string, id: number): Promise<string[]> {
  const salvos: string[] = []
  for (const [n, a] of (e.attachments ?? []).entries()) {
    if (!a.id) continue
    const nome = id + '-' + (n + 1)
    let base64 = '', offset: number | undefined = 0, tipo = a.mediaType ?? ''
    while (offset !== undefined) {
      let m: any
      try { m = await $.prompt.media({ id: a.id, offset }) } catch { m = undefined }
      if (!m || m.deny || m.unreadable) { await log($, dir, 'attachment ' + nome + ' NOT READ: ' + (m?.deny ?? m?.unreadable ?? 'no answer from prompt.media')); base64 = ''; break }
      base64 += m.base64
      tipo = m.mediaType || tipo
      offset = m.next
    }
    if (!base64) continue
    const ext = (tipo.split('/')[1] || 'bin').replace('jpeg', 'jpg').replace(/[^a-z0-9]/gi, '')
    const destino = dir + '/' + ARQ.anexos + '/' + nome + '.' + ext
    await $.fs.write(destino + '.b64', base64)
    const res = await decodificar($, destino + '.b64', destino)
    await $.fs.write(destino + '.b64', '')
    if (res.bytes) { salvos.push(destino.split('\\').join('/')); await log($, dir, 'attachment ' + nome + ' saved: ' + res.bytes + ' bytes, ' + tipo) }
    else await log($, dir, 'attachment ' + nome + ' FAILED: ' + res.erro)
  }
  return salvos
}

// ---------- role life cycle: tomar -> pulso (each tick) -> soltar / perder ----------

type Motivo = 'pedido' | 'comando' | 'proprio' | 'retomar'

// takes role p only while cond holds on the role file at that instant; false = another conversation won it
async function tomar($: any, dir: string, p: Papel, cond: (d: DonoPapel | null) => boolean, desde?: number): Promise<boolean> {
  const sid = await idSessao($)
  if (!sid) return false
  const vistas = desde ?? proximoId(await lerCanal($, dir)) - 1
  const agora = Date.now()
  if ((await trocarDono($, dir, p, cond, () => ({ sid, vivo: agora, vistas }))) !== 'feito') return false
  // one conversation holds one role: give up the other one if this conversation had it
  const outro: Papel = p === 'saida' ? 'entrada' : 'saida'
  await trocarDono($, dir, outro, d => !!d && d.sid === sid, () => ({ sid: '', vivo: Date.now() }))
  estado.papel = p
  estado.vistas = vistas
  estado.ultimoPulso = agora
  estado.parar()
  estado.parar = parador($.clock.every(p === 'saida' ? TEMPO.entregaMs : TEMPO.pulsoMs, () => { void pulso($, dir) }))
  await gravarPresenca($, dir)
  return true
}

function largarLocal() {
  estado.papel = ''
  estado.parar()
  estado.parar = () => {}
}

async function perder($: any, dir: string, p: Papel) {
  largarLocal()
  await gravarPresenca($, dir)
  await log($, dir, 'role ' + p + ' lost: another conversation owns it')
  try { $.ui.toast('M80: another panel is now the ' + (p === 'saida' ? 'OUTPUT' : 'INPUT') + ' panel; this one works alone.') } catch { /* no toast */ }
}

async function pulso($: any, dir: string) {
  const p = estado.papel
  if (!p) return
  const sid = await idSessao($)
  const d = await lerDono($, dir, p)
  if (!d || d.sid !== sid) return perder($, dir, p)
  if (p === 'saida') await entregar($, dir)
  if (Date.now() - estado.ultimoPulso >= TEMPO.pulsoMs) {
    if (lerModoTexto(await lerTexto($, dir + '/' + ARQ.modo)) === 'traditional') return soltarPapel($, 'traditional mode chosen', false)
    const agora = Date.now()
    // the heartbeat lands only while this conversation is still the owner; refused = another one took the role
    const r = await trocarDono($, dir, p, x => !!x && x.sid === sid, () => ({ sid, vivo: agora, vistas: estado.vistas }))
    if (r === 'recusado' && estado.papel === p) return perder($, dir, p)
    if (r === 'feito') estado.ultimoPulso = agora
  }
}

async function entregar($: any, dir: string) {
  if (estado.entregando || estado.papel !== 'saida') return
  estado.entregando = true
  try {
    for (const l of (await lerCanal($, dir)).filter(x => x.id > estado.vistas)) {
      estado.vistas = l.id
      await log($, dir, 'received ' + l.id + (l.texto.startsWith('/') ? ' (command ' + l.texto.slice(0, 60) + ')' : ''))
      if (l.texto.startsWith('/')) {
        // an unknown name is refused by the engine and never reaches the model
        const [nome, ...resto] = l.texto.slice(1).trim().split(/\s+/)
        void Promise.resolve($.command.run({ command: nome, args: resto.join(' ') })).catch(() => {})
        continue
      }
      void $.prompt.submit({ text: l.texto })
    }
  } finally {
    estado.entregando = false
  }
}

// frees this panel's role for the next conversation; continuar = the next one resumes the work by itself
export async function soltarPapel($: any, motivo: string, continuar: boolean) {
  const p = estado.papel
  if (!p) return
  const dir = await raizSessoes($)
  largarLocal()
  if (!dir) return
  const sid = await idSessao($)
  const vistas = estado.vistas
  await trocarDono($, dir, p, d => !!d && d.sid === sid, () => ({ sid, vivo: Date.now(), livre: Date.now(), vistas, continuar }))
  await gravarPresenca($, dir)
  await log($, dir, 'role ' + p + ' freed (' + motivo + ')')
}

// the extension named this conversation in m80-papel-pedido.json: take that role and use the request up
async function atenderPedido($: any, dir: string): Promise<boolean> {
  if (estado.papel) return false
  const sid = await idSessao($)
  const f = dir + '/' + ARQ.pedido
  const pedido = pedidoPara(await lerTexto($, f), Date.now(), sid)
  if (!pedido) return false
  if (!(await tomar($, dir, pedido, () => true))) return false
  await trocar($, f, atual => (pedidoPara(atual, Date.now(), sid) ? '' : null))
  await log($, dir, 'role ' + pedido + ' taken at the request of the extension (' + sid + ')')
  return true
}

// while this conversation has no role, it looks for a request naming it (the extension writes it after it saw this
// conversation appear in m80-conversas/), and keeps its presence fresh so the extension knows it is alive
function vigiar($: any, dir: string) {
  if (estado.vigiando) return
  estado.vigiando = true
  let ultimaPresenca = 0
  const tique = async () => {
    try {
      if (Date.now() - ultimaPresenca >= TEMPO.presencaMs) { ultimaPresenca = Date.now(); await gravarPresenca($, dir) }
      if (!estado.papel) await atenderPedido($, dir)
    } catch { /* next tick */ }
  }
  try { $.clock.every(TEMPO.vigiaMs, () => { void tique() }) } catch { estado.vigiando = false }
}

// at session.start: same session keeps its role (plugin reload); a new one takes back a role left behind,
// but never while the extension is building the panels (it gives the roles itself, by name)
async function retomar($: any): Promise<void> {
  const dir = await raizSessoes($)
  if (!dir) return
  estado.inicio = estado.inicio || Date.now()
  await gravarPresenca($, dir)
  vigiar($, dir)
  if (lerModoTexto(await lerTexto($, dir + '/' + ARQ.modo)) === 'traditional') return
  if (await atenderPedido($, dir)) return
  const sid = await idSessao($)
  if (await tentarRetomar($, dir, sid, Date.now())) return
  // a conversation resumed in a tab whose old owner just went silent (2026-12-12: owner silent 3 s, limit 10 s,
  // the role was never taken): keep trying every 2 s until the old owner counts as gone, for up to 30 s
  let tentativas = 0
  let parar: () => void = () => {}
  parar = parador($.clock.every(2000, () => {
    if (estado.papel || ++tentativas > 15) { parar(); return }
    void tentarRetomar($, dir, sid, Date.now()).then(ok => { if (ok) parar() }).catch(() => {})
  }))
}

export async function tentarRetomar($: any, dir: string, sid: string, agora: number): Promise<boolean> {
  if (estado.papel) return true
  if (lerModoTexto(await lerTexto($, dir + '/' + ARQ.modo)) === 'traditional') return false
  const donos = { saida: await lerDono($, dir, 'saida'), entrada: await lerDono($, dir, 'entrada') }
  // plugin reload in the same conversation: it is already the owner
  for (const p of ['saida', 'entrada'] as Papel[]) {
    if (decidirRetomada(donos[p], sid, agora) !== 'proprio') continue
    if (await tomar($, dir, p, d => !!d && d.sid === sid, donos[p]!.vistas)) return true
  }
  if (await montando($, dir)) return false
  for (const p of ['saida', 'entrada'] as Papel[]) {
    const d = donos[p]
    if (decidirRetomada(d, sid, agora) !== 'retomar') continue
    // re-checked inside the atomic write: of two conversations trying at once, one gets it
    if (!(await tomar($, dir, p, x => decidirRetomada(x, sid, Date.now()) === 'retomar', d!.vistas))) continue
    await log($, dir, 'role ' + p + ' taken back by the new conversation ' + sid)
    try { $.ui.toast('M80: this conversation took back the ' + (p === 'saida' ? 'OUTPUT' : 'INPUT') + ' panel role.') } catch { /* no toast */ }
    if (p === 'saida' && d!.continuar) void $.prompt.submit({ text: PROMPT_CONTINUAR })
    return true
  }
  return false
}

// ---------- 3. hooks ----------

const COMANDOS = [
  { name: 'm80-input', description: 'Marks this panel as the INPUT panel: what you type here is answered in the OUTPUT panel' },
  { name: 'm80-output', description: 'Marks this panel as the OUTPUT panel: answers what is typed in the INPUT panel and shows the M80 bar' },
  { name: 'm80-entrada', description: 'Old name of /m80-input' },
  { name: 'm80-saida', description: 'Old name of /m80-output' },
  { name: 'm80-panel-reset', description: 'Clears the role of this panel (works alone again)' },
  { name: 'm80-diagnostics', description: 'Tests the two-panel bridge on this machine (system, base64, role, version) and writes .sessions/m80-diagnostics.txt' },
]

const SEM_SESSOES = { text: 'Could not find the .sessions folder of this project.', isTextDisplayOnly: true }

// called from the plugin's one session.start hook (the engine allows a single unmatched hook per event)
export async function iniciarPaineis($: any) {
  for (const c of COMANDOS) await $.command.register(c)
  try { await retomar($) } catch { /* the panel works alone */ }
}

async function virar($: any, p: Papel) {
  const dir = await raizSessoes($)
  if (!dir) return SEM_SESSOES
  // the person asked for it: this conversation becomes the owner, whoever had it (atomic, so two commands at once leave one owner)
  if (!(await tomar($, dir, p, () => true))) return { text: 'Could not take the role now (another panel was changing it). Try again.', isTextDisplayOnly: true }
  await log($, dir, 'role ' + p + ' taken by command')
  return p === 'entrada'
    ? { text: 'This panel is now the INPUT panel: what you type here is sent to the OUTPUT panel (run /m80-output there). Type ">> /command" to run a command in the OUTPUT panel.', isTextDisplayOnly: true }
    : { text: 'This panel is now the OUTPUT panel: it answers what is typed in the INPUT panel and shows the M80 bar. Any other OUTPUT panel stops.', isTextDisplayOnly: true }
}

export function registrarPaineis(on: Parameters<Register>[0]) {

  on('session.end', async ($, e, next) => {
    try { await soltarPapel($, 'conversation ended: ' + (e as any).reason, false) } catch { /* bounded exit */ }
    // gone from the list of live conversations (a crash leaves the file: the extension ignores one not refreshed in 20 s)
    try {
      const dir = await raizSessoes($)
      const sid = await idSessao($)
      if (dir && sid) await $.fs.remove(dir + '/' + ARQ.conversas + '/' + sid + '.json')
    } catch { /* bounded exit */ }
    return next(e)
  })

  on('command.run', { command: 'm80-input' }, async $ => virar($, 'entrada'))
  on('command.run', { command: 'm80-output' }, async $ => virar($, 'saida'))
  on('command.run', { command: 'm80-entrada' }, async $ => virar($, 'entrada'))
  on('command.run', { command: 'm80-saida' }, async $ => virar($, 'saida'))

  on('command.run', { command: 'm80-panel-reset' }, async $ => {
    const dir = await raizSessoes($)
    const p = estado.papel
    largarLocal()
    if (dir && p) {
      const sid = await idSessao($)
      await trocarDono($, dir, p, d => !!d && d.sid === sid, () => ({ sid: '', vivo: Date.now() }))
      await gravarPresenca($, dir)
      await log($, dir, 'role ' + p + ' cleared by command')
    }
    return { text: 'Panel role cleared: this panel works alone again.', isTextDisplayOnly: true }
  })

  // self-test on THIS machine, no model: system, base64 writing a known image, role and motor version
  on('command.run', { command: 'm80-diagnostics' }, async $ => {
    const dir = await raizSessoes($)
    if (!dir) return SEM_SESSOES
    const linhas: string[] = ['M80 bridge diagnostic ' + new Date().toISOString()]
    let sistema = '?'
    try { const r: any = await $.tool.call({ tool: 'Bash', command: 'uname -a' } as any); sistema = JSON.stringify(r?.result ?? r).slice(0, 300) } catch (x: any) { sistema = 'Bash failed: ' + String(x?.message ?? x).slice(0, 200) }
    linhas.push('system: ' + sistema)
    const png = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==' // 1x1 PNG, 70 bytes
    const alvo = dir + '/' + ARQ.anexos + '/diagnostico.png'
    await $.fs.write(alvo + '.b64', png)
    const res = await decodificar($, alvo + '.b64', alvo)
    await $.fs.write(alvo + '.b64', '')
    linhas.push(res.bytes === 70 ? 'base64: OK (70 bytes)' : 'base64: FAILED (' + (res.bytes ? res.bytes + ' bytes, expected 70' : res.erro) + ')')
    linhas.push('panel role: ' + ({ entrada: 'INPUT', saida: 'OUTPUT', '': 'none' } as const)[estado.papel])
    let versao = '?'
    try { versao = JSON.parse(String(await $.fs.read($.plugin.root + '/.claude-plugin/plugin.json'))).version } catch { /* unknown */ }
    linhas.push('motor version: ' + versao)
    linhas.push('channel file: ' + ((await $.fs.exists(dir + '/' + ARQ.canal)) ? 'present' : 'not yet'))
    const texto = linhas.join('\n')
    await $.fs.write(dir + '/' + ARQ.diagnostico, texto + '\n')
    await log($, dir, 'diagnostic: ' + linhas[2])
    return { text: texto, isTextDisplayOnly: true }
  })

  // INPUT panel: what is typed goes to the channel and is dropped here; a plain "/command" stays in this panel
  on('prompt.submit', async ($, e, next) => {
    const comando = paraSaida(e.text)
    // a panel without a role (resumed in a tab whose owner went silent) tries to take one back before it answers
    if (!estado.papel) {
      const d0 = await raizSessoes($)
      if (d0) { try { await tentarRetomar($, d0, await idSessao($), Date.now()) } catch { /* works alone */ } }
    }
    if (estado.papel !== 'entrada' || (comando === null && e.text.trim().startsWith('/'))) return next(e)
    const dir = await raizSessoes($)
    if (!dir) return next(e)
    let id = proximoId(await lerCanal($, dir))
    let linha: LinhaCanal
    if (comando !== null) {
      linha = { id, texto: comando }
    } else {
      const anexos = await guardarAnexos($, e, dir, id)
      linha = anexos.length ? { id, texto: textoComAnexos(e.text, anexos), anexos } : { id, texto: e.text }
    }
    // appended in one atomic step: a line is never lost, and its id is always above the ones already there
    await trocar($, dir + '/' + ARQ.canal, atual => {
      const linhas: LinhaCanal[] = String(atual || '').split('\n').filter(Boolean)
        .map(l => { try { return JSON.parse(l) } catch { return null } })
        .filter((l: any) => l && Number.isFinite(l.id) && typeof l.texto === 'string')
      id = Math.max(linha.id, proximoId(linhas))
      linhas.push({ ...linha, id })
      return linhas.slice(-50).map(l => JSON.stringify(l)).join('\n') + '\n'
    })
    await log($, dir, (comando !== null ? 'command ' + id + ' sent: ' + comando.slice(0, 80) : 'message ' + id + ' sent'))
    return { drop: comando !== null ? 'command sent to the OUTPUT panel' : 'sent to the OUTPUT panel' }
  })
}
