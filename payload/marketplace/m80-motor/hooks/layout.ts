// Claude layout, one conversation (plan .code/prototipos/2026-12-19-plano-layouts-1-e-3.html, ordered on 2026-12-19):
//   inverted   = form 1: the typing box on top, the newest request and its answer right under it, history below
//   motorPanel = form 3: Claude's own order, and the M80 "current answer" panel right above the typing box
// The M80 extension writes the choice to .sessions/m80-layout.json { layout, em }. Form 1 is drawn by CSS that
// the extension installs once (Custom UI Style); the CSS only applies where this plugin draws the mark MARCA_INVERTIDA
// in its bar, so switching needs no window reload.
//
// Switching (Settings > CLAUDE LAYOUT > apply) opens a NEW conversation; nothing is lost:
//   extension writes .sessions/m80-troca.json { id, layout, estado: 'pedido', em }
//   this plugin answers in the same file: 'recebido' -> 'esperando' (a round is running: it waits for the end, nothing
//   is cut) -> 'gerando' (writes the continuity note) -> 'pronta' (note written and marked pending) or 'falhou'
//   the extension only switches after 'pronta'; the new conversation starts by reading the note.

export type Layout = 'inverted' | 'motorPanel'
export const LAYOUTS: readonly Layout[] = ['inverted', 'motorPanel']
// rgb(1, 2, 4): the CSS of form 1 keys on this color (the old OUTPUT panel used rgb(1, 2, 3); never reuse it)
export const MARCA_INVERTIDA = '#010204'
// drawn for SALTO_MS after a round starts in layout 1: the CSS snaps the view to the new request (rgb(1, 2, 5)),
// then frees the scroll again; it brings the new request into view even when the history was scrolled
export const MARCA_SALTO = '#010205'
export const SALTO_MS = 1500
export const ARQ_LAYOUT = 'm80-layout.json'
export const ARQ_TROCA = 'm80-troca.json'
export const ARQ_LOG = 'm80-motor.log'

export type EstadoTroca = 'pedido' | 'recebido' | 'esperando' | 'gerando' | 'pronta' | 'falhou'
export type Troca = { id: string; layout: Layout; estado: EstadoTroca; em: number; dono?: string; motivo?: string }

export function lerLayoutTexto(texto: string | null): Layout {
  try { const j = JSON.parse(String(texto)); return LAYOUTS.includes(j.layout) ? j.layout : 'motorPanel' } catch { return 'motorPanel' }
}

export function lerTrocaTexto(texto: string | null): Troca | null {
  try {
    const j = JSON.parse(String(texto))
    if (!j || typeof j.id !== 'string' || !LAYOUTS.includes(j.layout)) return null
    return j as Troca
  } catch { return null }
}

// a request this conversation should take: new ('pedido'), fresh (the extension gives up after a while), not someone else's
export function trocaParaMim(t: Troca | null, eu: string, agora: number): boolean {
  if (!t) return false
  if (agora - Number(t.em || 0) > 10 * 60000) return false
  return t.estado === 'pedido' || (t.dono === eu && (t.estado === 'recebido' || t.estado === 'esperando'))
}

// ---------- the live text of the current answer (form 3 panel) ----------
export type AoVivo = { texto: string; pensando: boolean; ferramenta: string; em: number }
export const aoVivo: AoVivo = { texto: '', pensando: false, ferramenta: '', em: 0 }
export function zerarAoVivo() { aoVivo.texto = ''; aoVivo.pensando = false; aoVivo.ferramenta = ''; aoVivo.em = Date.now() }
export function anotarPedaco(c: any) {
  if (!c || typeof c !== 'object') return
  if (c.kind === 'text' && typeof c.text === 'string') { aoVivo.texto = (aoVivo.texto + c.text).slice(-6000); aoVivo.pensando = false }
  else if (c.kind === 'thinking') aoVivo.pensando = true
  else if (c.kind === 'tool' && typeof c.name === 'string') aoVivo.ferramenta = c.name
  aoVivo.em = Date.now()
}
// the last n lines of the answer, each cut to the width
export function ultimasLinhas(texto: string, n: number, largura: number): string[] {
  const linhas: string[] = []
  for (const l of String(texto).replace(/\r/g, '').split('\n')) {
    if (!l.trim()) continue
    for (let i = 0; i < l.length; i += Math.max(10, largura)) linhas.push(l.slice(i, i + Math.max(10, largura)))
  }
  return linhas.slice(-n)
}

// the project's .sessions folder (null when the project has none)
let pasta: string | null | undefined
let raizPasta = ''
let pastaEm = 0
export async function pastaSessoes($: any): Promise<string | null> {
  let raiz = ''
  try { raiz = String(await $.session.root()).split(String.fromCharCode(92)).join('/') } catch { return pasta ?? null }
  if (pasta !== undefined && raiz === raizPasta && (pasta !== null || Date.now() - pastaEm < 60000)) return pasta
  try { pasta = (await $.fs.exists(raiz + '/.sessions')) ? raiz + '/.sessions' : null } catch { pasta = null }
  raizPasta = raiz
  pastaEm = Date.now()
  return pasta
}

// ---------- the motor log (.sessions/m80-motor.log, last 300 lines) ----------
export async function log($: any, dir: string, msg: string) {
  try {
    const f = dir + '/' + ARQ_LOG
    const antes = (await $.fs.exists(f)) ? String(await $.fs.read(f)).split('\n').filter(Boolean) : []
    antes.push(new Date().toISOString() + ' ' + msg)
    await $.fs.write(f, antes.slice(-300).join('\n') + '\n')
  } catch { /* the log never stops anything */ }
}
