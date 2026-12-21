// ▶ ⏸ ⏹ in the M80 bar (ordered by the user on 2026-12-19).
//
// ⏸ PAUSE  cuts the running round at once ($.turn.abort: the model stops writing or thinking, foreground tools stop);
//          a command the abort moved to the background is stopped too (it was running: it must stop); every tool call
//          of a subagent waits at its door until ▶ or ⏹ (the subagent freezes at its next action). Background commands
//          the model started on purpose keep running: a process cannot be paused, and the notice says so by name.
// ▶ PLAY   releases the frozen calls and sends the model one message to resume exactly where it was cut, naming
//          what was cut (the cut action may not have finished: the model must check its effect before repeating it).
// ⏹ STOP   100% aggressive: cuts the round, refuses every tool call for the next seconds, stops every background
//          task (subagents and commands, by TaskStop) and reports every dangerous action of the round: the ones
//          that ran (done, cannot be undone by stopping) and the ones cut in the middle (may be half done).
//
// The pure part (risk of an action, the report) is tested in tests/controle.test.ts.
import { atom, update } from 'claude-code'
import { log, pastaSessoes } from './layout'

export type Nivel = 'perigo' | 'atencao' | 'seguro' | 'desconhecido'
export type Risco = { nivel: Nivel; tipo: string }
export type Acao = {
  id: string; agente: string; tool: string; detalhe: string; risco: Risco
  ini: number; fim: number | null; ok: boolean | null; cortada: boolean; tarefa?: string
}
export type Estado = 'livre' | 'pausado' | 'parando'
export type Relatorio = { tipo: 'pause' | 'stop'; em: number; linhas: string[]; grave: boolean }

// ---------- risk of one action ----------
const LEITURA = new Set(['Read', 'Grep', 'Glob', 'LS', 'WebFetch', 'WebSearch', 'TaskGet', 'TaskList', 'TaskOutput', 'ToolSearch', 'ListMcpResourcesTool', 'ReadMcpResourceTool', 'ReadMcpResourceDirTool', 'ListAgents', 'BashOutput', 'Skill', 'TodoWrite', 'TaskCreate', 'TaskUpdate', 'AskUserQuestion', 'EnterPlanMode', 'ExitPlanMode', 'Monitor', 'ScheduleWakeup'])
const ESCRITA = new Set(['Write', 'Edit', 'MultiEdit', 'NotebookEdit'])
type Regra = { re: RegExp; nivel: Nivel; tipo: string }
// commands (Bash and PowerShell): the first rule that matches names the risk; order = most serious first
const COMANDOS: readonly Regra[] = [
  { re: /\b(format(\.com)?\s+[a-z]:|Stop-Computer|Restart-Computer|shutdown(\.exe)?\s+\/[srp])/i, nivel: 'perigo', tipo: 'machine: format or shutdown' },
  { re: /\b(rm|rmdir|rd|del|erase|unlink|shred)\b|\bRemove-Item\b|\bri\s|\bgit\s+(clean|rm)\b/i, nivel: 'perigo', tipo: 'delete files' },
  { re: /\bgit\s+(push|reset|rebase|merge|cherry-pick|revert|tag|stash\s+(drop|clear)|branch\s+-[dD]|checkout\s+(--|\.)|restore|commit|am|apply|filter-branch|update-ref)\b/i, nivel: 'perigo', tipo: 'git: changes history or the remote' },
  { re: /\b(npm|pnpm|yarn|vsce|ovsx|gh\s+release|twine|cargo|dotnet\s+nuget)\s+(publish|upload)\b|\bvsce\s+publish\b/i, nivel: 'perigo', tipo: 'publish a package' },
  { re: /\b(aws|az|gcloud|kubectl|terraform|helm|docker)\b/i, nivel: 'perigo', tipo: 'cloud, cluster or container command' },
  { re: /\bcurl\b[^|;&]*\s(-X\s*(POST|PUT|PATCH|DELETE)|--request\s+(POST|PUT|PATCH|DELETE)|-d\b|--data|-F\b|--form|-T\b|--upload-file)|\b(Invoke-WebRequest|Invoke-RestMethod|iwr|irm)\b[^|;&]*-Method\s+(Post|Put|Patch|Delete)|\bgh\s+(pr|issue|release|repo|api|gist|secret|workflow)\s+(create|merge|close|delete|edit|comment|run|set|-X)|\b(scp|rsync|sftp|ftp)\b/i, nivel: 'perigo', tipo: 'sends data out (network write)' },
  { re: /\b(kill|pkill|killall|taskkill|Stop-Process|Stop-Service|sc(\.exe)?\s+(stop|delete|config)|schtasks|reg(\.exe)?\s+(add|delete|import)|Set-ItemProperty|New-ItemProperty|Remove-ItemProperty|setx|bcdedit|netsh|icacls|takeown|attrib)\b/i, nivel: 'perigo', tipo: 'system: processes, services, registry or permissions' },
  { re: /\b(npm|pnpm|yarn)\s+(i|install|add|remove|uninstall|update|ci)\b|\bpip3?\s+(install|uninstall)\b|\bcode(\.cmd)?\s+--(install|uninstall)-extension\b|\bclaude\s+(plugin|mcp)\s+(install|uninstall|update|add|remove)\b|\b(winget|choco|scoop)\s+(install|uninstall|upgrade)\b/i, nivel: 'perigo', tipo: 'install or remove software' },
  { re: /\b(mv|move|Move-Item|Rename-Item|ren|robocopy|xcopy)\b|\b(cp|copy|Copy-Item)\b[^|;&]*(-f\b|--force|-Force|\/y\b)/i, nivel: 'atencao', tipo: 'move, rename or overwrite files' },
  { re: /\bsed\s+(-[a-z]*i|--in-place)|\b(Set-Content|Add-Content|Out-File|Clear-Content|New-Item|tee|truncate|touch|mkdir)\b|(^|[^0-9&>])>{1,2}\s*(?!\s*(\/dev\/null|\$null|nul\b|&))[^\s|;&]+/i, nivel: 'atencao', tipo: 'writes files' },
  { re: /\b(git\s+(add|fetch|pull|clone|switch|checkout|stash))\b/i, nivel: 'atencao', tipo: 'git: changes the working tree' },
  { re: /\b(npm|pnpm|yarn|bun)\s+(run|test|start|exec|x)\b|\bnpx\b|\b(make|gradle|gradlew|mvn|ant)\b|\bcargo\s+(run|test|build)\b|\bdotnet\s+(run|test|build)\b/i, nivel: 'atencao', tipo: 'runs a project script (its effect is not known here)' },
  { re: /\b(Start-Process|start|Invoke-Expression|iex|node|python3?|py|powershell|pwsh|bash|sh|cmd(\.exe)?)\b/i, nivel: 'atencao', tipo: 'runs a program or script (its effect is not known here)' },
]
// MCP tools: what the name says the tool does to the outside world
const MCP_PERIGO = /(send|create|delete|remove|trash|update|write|publish|post|upload|forward|reply|label|move|archive|draft|edit|set|put|patch|insert|replace|deploy|merge|close|approve|pay|purchase|transfer|share|invite|submit|str_replace)/i
const MCP_LEITURA = /(get|list|read|search|query|find|fetch|describe|show|view|download|export|count|whoami|usage|profiles|check|status)/i

export function riscoDe(tool: string, e: any): Risco {
  if (!tool) return { nivel: 'desconhecido', tipo: 'unknown action' }
  if (LEITURA.has(tool)) return { nivel: 'seguro', tipo: 'reads only' }
  if (ESCRITA.has(tool)) return { nivel: 'atencao', tipo: 'changes a file' }
  if (tool === 'Agent' || tool === 'Task') return { nivel: 'atencao', tipo: 'starts a subagent (its own actions are listed one by one)' }
  if (tool === 'TaskStop' || tool === 'SendMessage') return { nivel: 'atencao', tipo: tool === 'TaskStop' ? 'stops a task' : 'sends a message to another agent' }
  if (tool === 'Bash' || tool === 'PowerShell') {
    const cmd = String(e?.command ?? '')
    for (const r of COMANDOS) if (r.re.test(cmd)) return { nivel: r.nivel, tipo: r.tipo }
    return { nivel: 'seguro', tipo: 'command with no known write' }
  }
  if (tool.startsWith('mcp__')) {
    const nome = tool.split('__').slice(2).join('__') || tool
    if (MCP_PERIGO.test(nome)) return { nivel: 'perigo', tipo: 'external service: changes something outside this machine' }
    if (MCP_LEITURA.test(nome)) return { nivel: 'seguro', tipo: 'external service: reads only' }
    return { nivel: 'desconhecido', tipo: 'external service: effect not known' }
  }
  return { nivel: 'desconhecido', tipo: 'effect not known' }
}

// ---------- the report ----------
const curtoTexto = (s: string, n: number) => (s.length > n ? s.slice(0, n - 1) + '…' : s)
const hora = (t: number) => new Date(t).toISOString().slice(11, 19)

// acoes: every action since the round started (main loop and subagents); naoParadas: background tasks TaskStop could not stop;
// paradas: background tasks that were stopped
export function relatorioStop(acoes: readonly Acao[], paradas: readonly string[], naoParadas: readonly string[], agora: number): Relatorio {
  const conta = (a: Acao) => a.risco.nivel === 'perigo' || a.risco.nivel === 'atencao' || a.risco.nivel === 'desconhecido'
  const feitas = acoes.filter(a => conta(a) && a.fim != null && !a.cortada && a.ok !== false)
  const ehComando = (a: Acao) => a.tool === 'Bash' || a.tool === 'PowerShell'
  const cortadas = acoes.filter(a => (conta(a) || ehComando(a)) && (a.cortada || a.fim == null))
  const falharam = acoes.filter(a => conta(a) && a.fim != null && !a.cortada && a.ok === false)
  const linha = (a: Acao) => (a.risco.nivel === 'perigo' ? '!! ' : a.risco.nivel === 'desconhecido' ? '?? ' : ' · ') + hora(a.ini) + ' ' + (a.agente === 'principal' ? '' : '[' + curtoTexto(a.agente, 10) + '] ') + a.tool + ': ' + curtoTexto(a.detalhe || '-', 90) + '  (' + a.risco.tipo + ')'
  const linhas: string[] = []
  linhas.push('STOPPED at ' + hora(agora) + '. Every action of the round was stopped' + (naoParadas.length ? ', EXCEPT the tasks listed at the end.' : '.'))
  if (cortadas.length) { linhas.push(''); linhas.push('CUT IN THE MIDDLE (may be half done; check before repeating):'); for (const a of cortadas) linhas.push(linha(a)) }
  if (feitas.length) { linhas.push(''); linhas.push('ALREADY DONE before the stop (stopping does not undo them):'); for (const a of feitas) linhas.push(linha(a)) }
  if (falharam.length) { linhas.push(''); linhas.push('TRIED AND FAILED (the tool returned an error):'); for (const a of falharam) linhas.push(linha(a)) }
  if (paradas.length) { linhas.push(''); linhas.push('BACKGROUND TASKS STOPPED: ' + paradas.join(', ')) }
  if (naoParadas.length) { linhas.push(''); linhas.push('NOT STOPPED (still running, stop them by hand): ' + naoParadas.join(', ')) }
  if (!cortadas.length && !feitas.length && !falharam.length) { linhas.push(''); linhas.push('No action that changes anything ran in this round.') }
  const grave = naoParadas.length > 0 || [...cortadas, ...feitas].some(a => a.risco.nivel === 'perigo')
  return { tipo: 'stop', em: agora, linhas, grave }
}

export function relatorioPause(cortadas: readonly Acao[], emFundo: readonly string[], agora: number, estadoAntes: string): Relatorio {
  const linhas = ['PAUSED at ' + hora(agora) + (estadoAntes ? ' (the model was ' + estadoAntes + ')' : '') + '. ▶ resumes from here; ⏹ stops everything.']
  if (cortadas.length) { linhas.push('Cut in the middle: ' + cortadas.map(a => a.tool + ' ' + curtoTexto(a.detalhe || '', 60)).join(' · ')) }
  if (emFundo.length) linhas.push('Still running in the background (a process cannot be paused; ⏹ stops it): ' + emFundo.join(', '))
  return { tipo: 'pause', em: agora, linhas, grave: cortadas.some(a => a.risco.nivel === 'perigo') }
}

// ---------- the live part ----------
export type VistaControle = { estado: Estado; relatorio: Relatorio | null; rodando: boolean; fundo: number }
export const CONTROLE_INICIAL: VistaControle = { estado: 'livre', relatorio: null, rodando: false, fundo: 0 }
export const controleA = atom({ plugin: 'm80-motor', key: 'controle' } as const, CONTROLE_INICIAL)

// state of this conversation (module variables: a plugin reload starts them over, with no round running)
let estado: Estado = 'livre'
let turno: string | null = null
const acoes: Acao[] = []
let seq = 0
// background commands the model started (task id -> what it is)
const fundo = new Map<string, string>()
// tool calls frozen by ⏸: each waits for 'play' or 'stop'
let fila: ((v: 'play' | 'stop') => void)[] = []
let parandoAte = 0
let cortadasPause: Acao[] = []
let relatorio: Relatorio | null = null
const MAX_ESPERA = 18 * 60000 // a tool.call hook may wait 20 min; past 18 the frozen call is refused, never run
const JANELA_STOP = 8000 // after ⏹ every tool call is refused for this long (late calls of a dying round or subagent)



async function mostrar($: any) {
  const v: VistaControle = { estado, relatorio, rodando: turno !== null, fundo: fundo.size }
  try { await update($, controleA, () => v) } catch { /* no drawing now */ }
}
function soltar(v: 'play' | 'stop') { const f = fila; fila = []; for (const r of f) r(v) }
function esperarPlay($: any): Promise<'play' | 'stop' | 'tempo'> {
  return new Promise(res => {
    let feito = false
    let t: any
    const fim = (v: 'play' | 'stop') => { if (feito) return; feito = true; try { t?.cancel?.() } catch { /* ok */ } res(v) }
    fila.push(fim)
    // the 18-minute limit; without a timer the call still waits for ▶ or ⏹ (it is never run on its own)
    try { t = $.clock.after(MAX_ESPERA, () => { if (!feito) { feito = true; fila = fila.filter(x => x !== fim); res('tempo') } }) } catch { t = undefined }
  })
}
async function registrar($: any, texto: string) {
  try { const dir = await pastaSessoes($); if (dir) await log($, dir, texto) } catch { /* no log */ }
}
async function pararTarefa($: any, id: string): Promise<boolean> {
  try {
    const r: any = await $.tool.call({ tool: 'TaskStop', task_id: id })
    const txt = JSON.stringify(r?.result ?? r ?? '')
    const ok = !r?.deny && !/not found|no task|error/i.test(txt) || /already|stopped|killed|completed/i.test(txt)
    fundo.delete(id)
    return ok
  } catch { return false }
}
const ativo = (a: any) => ['pending', 'running', 'waiting'].includes(String(a?.status ?? a?.taskStatus))

// ⏸
export async function pausar($: any, antes = '') {
  if (estado !== 'livre') return
  estado = 'pausado'
  const emCurso = acoes.filter(a => a.fim == null)
  if (turno) { try { await $.turn.abort({ turnId: turno }) } catch { /* the round had just ended */ } }
  // the calls cut by the abort settle now (a command moved to the background is stopped by the tool.call hook)
  for (let i = 0; i < 10 && acoes.some(a => a.fim == null && a.agente === 'principal'); i++) await $.clock.sleep(150)
  cortadasPause = acoes.filter(a => a.cortada || emCurso.includes(a))
  relatorio = relatorioPause(cortadasPause, [...fundo.values()], Date.now(), antes)
  await mostrar($)
  void registrar($, 'PAUSE: ' + relatorio.linhas.join(' | '))
}

// ▶
export async function tocar($: any) {
  if (estado !== 'pausado') return
  estado = 'livre'
  relatorio = null
  soltar('play')
  const cortadas = cortadasPause.filter(a => a.agente === 'principal')
  cortadasPause = []
  await mostrar($)
  void registrar($, 'PLAY')
  try { await $.prompt.submit({ text: textoPlay(null, cortadas) }) } catch { /* the person types the next message */ }
}

// ⏹
export async function parar($: any) {
  estado = 'parando'
  parandoAte = Date.now() + JANELA_STOP
  soltar('stop')
  await mostrar($)
  const t0 = Date.now()
  if (turno) { try { await $.turn.abort({ turnId: turno }) } catch { /* the round had just ended */ } }
  const paradas: string[] = []
  const naoParadas: string[] = []
  // every subagent still working, then every background command, by TaskStop
  let agentes: any[] = []
  try { agentes = (await $.agent.list()).filter(ativo) } catch { /* none */ }
  for (const a of agentes) {
    const nome = 'subagent ' + (a.description || a.name || a.type || a.id)
    if (await pararTarefa($, String(a.name || a.id))) paradas.push(nome)
    else if (await pararTarefa($, String(a.id))) paradas.push(nome)
    else naoParadas.push(nome)
  }
  for (const [id, oque] of [...fundo]) (await pararTarefa($, id) ? paradas : naoParadas).push(oque)
  // the cut calls settle (a command the abort moved to the background is stopped by the tool.call hook)
  for (let i = 0; i < 20 && acoes.some(a => a.fim == null); i++) await $.clock.sleep(150)
  // a subagent that did not stop shows up again here
  try { for (const a of (await $.agent.list()).filter(ativo)) { const nome = 'subagent ' + (a.description || a.name || a.type || a.id); if (!naoParadas.includes(nome)) naoParadas.push(nome + ' (still ' + (a.status ?? a.taskStatus) + ')') } } catch { /* none */ }
  relatorio = relatorioStop(acoes, paradas, naoParadas, t0)
  estado = 'livre'
  await mostrar($)
  void registrar($, 'STOP: ' + relatorio.linhas.filter(Boolean).join(' | '))
  try {
    const dir = await pastaSessoes($)
    if (dir) await $.fs.write(dir + '/m80-stop.md', '# M80 STOP REPORT\n\n' + relatorio.linhas.join('\n') + '\n')
  } catch { /* the report stays on screen */ }
  try { $.ui.toast(relatorio.grave ? 'M80 STOP: dangerous actions ran; read the report above the prompt' : 'M80 STOP: everything stopped') } catch { /* no toast */ }
}

export async function fecharRelatorio($: any) { if (estado === 'pausado') return; relatorio = null; await mostrar($) }


const RECUSA_STOP = 'M80 STOP: the user stopped everything; this action was not run.'
// turn.start of the main loop (register.tsx calls it)
export function aoIniciarRodada($: any, turnId: string) {
  // a new message from the person while paused: that is the resume (nothing stays frozen)
  if (estado === 'pausado') { estado = 'livre'; soltar('play'); cortadasPause = [] }
  if (Date.now() >= parandoAte) acoes.length = 0
  parandoAte = 0
  turno = turnId
  void mostrar($)
}
// turn.complete of the main loop
export function aoTerminarRodada($: any, turnId: string) {
  if (turno === turnId) { turno = null; void mostrar($) }
}
// tool.call, before the tool: null = go on; otherwise the refusal to return (waits here while paused)
export async function portao($: any): Promise<{ deny: string } | null> {
  if (Date.now() < parandoAte) return { deny: RECUSA_STOP }
  if (estado === 'pausado') {
    const v = await esperarPlay($)
    if (v !== 'play') return { deny: v === 'stop' ? RECUSA_STOP : 'M80 PAUSE: paused for more than 18 minutes; this action was not run.' }
  }
  return null
}
export function anotarAcao(e: any, detalhe: string): Acao {
  const a: Acao = { id: String(++seq), agente: e.agentId ?? 'principal', tool: e.tool, detalhe, risco: riscoDe(e.tool, e), ini: Date.now(), fim: null, ok: null, cortada: false }
  acoes.push(a)
  if (acoes.length > 500) acoes.splice(0, acoes.length - 500)
  return a
}
// tool.call, after the tool: marks what was cut and stops a command the abort only moved to the background
export async function depoisDaAcao($: any, e: any, a: Acao, r: any) {
  a.fim = a.fim ?? Date.now()
  a.ok = !(r && (typeof r.deny === 'string' || r.isError === true))
  const res = r && r.result
  if (res && res.interrupted === true) a.cortada = true
  const bg = res && typeof res.backgroundTaskId === 'string' ? res.backgroundTaskId : ''
  if (!bg) return
  if (res.backgroundedByTurnAbort === true || estado !== 'livre' || Date.now() < parandoAte) {
    // it was running when ⏸ or ⏹ cut the round: the abort only moved it to the background, so it is stopped here
    a.cortada = true; a.tarefa = bg
    if (!(await pararTarefa($, bg))) fundo.set(bg, e.tool + ' ' + a.detalhe.slice(0, 60))
  } else fundo.set(bg, e.tool + ' ' + a.detalhe.slice(0, 60))
}
// the tool.call hook failed: while paused or stopped the call is refused, never run on its behalf
export function recusaSeParado(next: any): { deny: string } | null {
  return (estado !== 'livre' || Date.now() < parandoAte) && !next.called ? { deny: 'M80: paused or stopped by the user; this action was not run.' } : null
}

// test hooks
export const _teste = { reiniciar() { estado = 'livre'; turno = null; acoes.length = 0; fundo.clear(); fila = []; parandoAte = 0; cortadasPause = []; relatorio = null }, acoes, fundo, estado: () => estado }

// the message ▶ sends: what was cut, so the model checks it before repeating it
export function textoPlay(r: Relatorio | null, cortadas: readonly Acao[]): string {
  const base = '▶ PLAY (M80): the user paused the work and now resumes it. Continue exactly where you stopped, without starting over.'
  if (!cortadas.length) return base
  return base + ' These actions were cut in the middle and may be half done; check their effect before repeating any of them: ' + cortadas.map(a => a.tool + ' ' + JSON.stringify(curtoTexto(a.detalhe || '', 160))).join('; ') + '.'
}
