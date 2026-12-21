// The model the USER chose wins over the router (decision of 2026-12-18, option A):
// the router only picks a model when the user did not choose one.
//
// A choice is, in this order:
//   1. a model named in the request ("use o fable", "rode com opus", "with sonnet", "modelo haiku");
//   2. (removed with the two-panel mode, 2026-12-19);
//   3. the session model shown in the selector (any model, Opus and Sonnet included); only 'default' or none is no choice.

export type Escolha = { model: string; motivo: string }

const FAMILIAS = ['fable', 'opus', 'sonnet', 'haiku'] as const

// family of a model id or alias: 'claude-fable-5-2' -> 'fable', 'opus[1m]' -> 'opus'; '' when unknown
export function familia(model: string): string {
  const m = String(model || '').toLowerCase()
  for (const f of FAMILIAS) if (m.includes(f)) return f
  const c = /^claude-([a-z]+)/.exec(m)
  return c ? c[1]! : ''
}

// short label for the bar and the Map: FABLE, OPUS, SONNET, HAIKU; another Claude family by its own name
export function rotulo(model: string): string {
  const f = familia(model)
  return f ? f.toUpperCase() : (String(model || '').trim() ? String(model).trim().toUpperCase().slice(0, 6) : '')
}

const VERBO = '(?:use|usa|usar|usando|utilize|utiliza|utilizar|rode|roda|rodar|rodando|execute|executa|executar|executando|troque para|troca para|mude para|muda para|run|running|switch to|with the|using)'
const ARTIGO = '(?:\\s+(?:o|a|um|uma|the|com o|com a|com|no|na|pelo|pela|on|with))*'
const NOME = '(?:\\s+(?:modelo|model|agente|agent|claude))*'
const PEDIDO = new RegExp('(?:^|[^a-z])' + VERBO + ARTIGO + NOME + '\\s+(fable|opus|sonnet|haiku)\\b', 'i')
const COM_MODELO = /(?:^|[^a-z])(?:com|with|no|on|pelo|via)\s+(?:o\s+|a\s+|the\s+)?(?:modelo|model|agente|agent)\s+(fable|opus|sonnet|haiku)\b/i
// "roda isso com opus", "rode a revisão do doc com o fable": verb, up to 5 words, then "com/with" and the model
const VERBO_COM = new RegExp('(?:^|[^a-z])' + VERBO + '(?:\\s+[^\\s.,;:!?]+){0,5}?\\s+(?:com|with|using|no|na|on)(?:\\s+(?:o|a|the))?' + NOME + '\\s+(fable|opus|sonnet|haiku)\\b', 'i')
const MODELO_X = /(?:^|[^a-z])(?:modelo|model)\s*[:=]\s*(fable|opus|sonnet|haiku)\b/i

// a model the request asks for by name, as an alias the engine takes; null when it asks for none
export function modeloPedido(texto: string): string | null {
  const t = String(texto || '')
  const m = PEDIDO.exec(t) || VERBO_COM.exec(t) || COM_MODELO.exec(t) || MODELO_X.exec(t)
  return m ? m[1]!.toLowerCase() : null
}

// the user's choice for this round, or null (then the router decides)
export function escolhaDoUsuario(a: { texto: string; sessao?: string; base?: string }): Escolha | null {
  const pedido = modeloPedido(a.texto)
  if (pedido) return { model: pedido, motivo: 'model named in the request' }
  // the selector's model is the user's choice, Opus and Sonnet included (fix of 2026-12-18: an Opus session
  // was swapped for Sonnet); only an empty model or 'default' leaves the round to the router
  const s = String(a.sessao || '').trim()
  if (!s || s.toLowerCase() === 'default') return null
  return { model: s, motivo: 'model chosen in the selector' }
}
