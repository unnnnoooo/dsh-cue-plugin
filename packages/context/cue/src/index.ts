/**
 * Cross-session node reference: an `agent/pre-step` listener that parses
 * `dsh-cue:` mentions from the incoming prompt, commits a `cue/reference`
 * card event, and injects a wrapped (plugin-snapshot) node context the model
 * can distinguish from native conversation context.
 *
 * Extraction is capture-time: the browser builds the context snapshot the
 * moment the user confirms a cue and ships it inside the mention payload, so
 * the host never re-reads a source session and the model never has to search
 * for the referenced content itself.
 * @module @deepseek-ai/dsh-cue
 */

import type { Context } from '@deepseek-ai/cordis'
import type { PreStepDecision } from '@deepseek-ai/dsh-agent'
import { createUserMessage } from '@deepseek-ai/dsh-llm'
import type { ContentBlock } from '@deepseek-ai/dsh-llm'
import type { SessionId } from '@deepseek-ai/dsh-session'
import type { CueReferenceData } from './types.ts'

export type { CueReferenceData } from './types.ts'

export const name = 'cue'
export const inject: string[] = []

/** One captured context row shipped inside the mention payload. */
interface CueContextEntry {
  readonly seq: number
  readonly role: 'user' | 'assistant'
  readonly text: string
}

/** One decoded mention payload. */
interface CueMention {
  readonly sourceSessionId: string
  readonly label: string
  readonly seqs: number[]
  readonly context: CueContextEntry[]
}

/** Joined text of every text block in a content array. */
function textOf(content: readonly ContentBlock[]): string {
  return content.flatMap(block => block.type === 'text' ? [block.text] : []).join('\n')
}

/** Match `@[label](dsh-cue:<encoded-payload>)` mentions in one prompt string. */
const MENTION_PATTERN = /(?:@\[([^\]\n]+)\]\()?dsh-cue:([A-Za-z0-9%._~-]+)\)?/g

/** Decode one prompt string into structured cue mentions. */
function parseMentions(text: string): CueMention[] {
  const mentions: CueMention[] = []
  for (const match of text.matchAll(MENTION_PATTERN)) {
    const label = match[1]
    const token = match[2]
    if (token === undefined) continue
    try {
      const parsed = JSON.parse(decodeURIComponent(token)) as Partial<CueMention>
      if (typeof parsed.sourceSessionId !== 'string' || parsed.sourceSessionId === '') continue
      if (!Array.isArray(parsed.seqs) || parsed.seqs.length === 0) continue
      if (!Array.isArray(parsed.context)) continue
      const context = parsed.context.filter((entry): entry is CueContextEntry => {
        if (typeof entry !== 'object' || entry === null) return false
        const candidate = entry as Partial<CueContextEntry>
        return Number.isSafeInteger(candidate.seq)
          && (candidate.role === 'user' || candidate.role === 'assistant')
          && typeof candidate.text === 'string'
      })
      if (context.length === 0) continue
      mentions.push({
        sourceSessionId: parsed.sourceSessionId,
        label: typeof parsed.label === 'string' && parsed.label !== ''
          ? parsed.label
          : label ?? parsed.sourceSessionId,
        seqs: parsed.seqs.filter(Number.isSafeInteger),
        context,
      })
    } catch {
      // Malformed token: treat as ordinary text.
    }
  }
  return mentions
}

/**
 * Rewrite machine-readable mentions into an explicit reference marker so the
 * model knows a cue happened: `@[label](dsh-cue:…)` → `[cue 引用：@label #1 #2]`.
 * @param text - one prompt text block.
 * @returns the rewritten text.
 */
function rewriteMentions(text: string): string {
  return text.replace(MENTION_PATTERN, (_full, label: string | undefined, token: string) => {
    let labelText = label ?? 'cue'
    let seqs: number[] = []
    try {
      const parsed = JSON.parse(decodeURIComponent(token)) as { label?: string; seqs?: number[] }
      labelText = parsed.label ?? labelText
      seqs = parsed.seqs ?? []
    } catch {
      // Malformed token: keep the fallback label.
    }
    return seqs.length === 0 ? `[cue 引用：@${labelText}]` : `[cue 引用：@${labelText} #${seqs.join(' #')}]`
  })
}

/**
 * Register the pre-step listener. `prepend: true` runs it before the loop's
 * own enter decision so the wrapped snapshot is injected ahead of the prompt.
 * @param ctx - host root context.
 */
export function apply(ctx: Context): void {
  ctx.on('agent/pre-step', async ({ agent, messages, signal }, next): Promise<PreStepDecision> => {
    const decision = await next()
    if (decision.kind === 'reject' || signal.aborted) return decision

    const mentions: CueMention[] = []
    for (const message of messages) {
      mentions.push(...parseMentions(textOf(message.content)))
    }
    if (mentions.length === 0) return decision

    // One chip per node run → group mentions by source session so each source
    // contributes one deduped snapshot and one card.
    const grouped = new Map<string, { label: string; seqs: number[]; context: CueContextEntry[] }>()
    for (const mention of mentions) {
      const entry = grouped.get(mention.sourceSessionId)
      if (entry === undefined) {
        grouped.set(mention.sourceSessionId, { label: mention.label, seqs: [...mention.seqs], context: [...mention.context] })
      } else {
        entry.seqs.push(...mention.seqs)
        entry.context.push(...mention.context)
      }
    }

    const additional = []
    for (const [sourceId, group] of grouped) {
      const sourceSessionId = sourceId as SessionId
      if (sourceSessionId === agent.session.id) continue
      const seqs = [...new Set(group.seqs)].sort((a, b) => a - b)
      const contextById = new Map<number, CueContextEntry>()
      for (const entry of group.context) {
        if (!contextById.has(entry.seq)) contextById.set(entry.seq, entry)
      }
      const context = [...contextById.values()].sort((a, b) => a.seq - b.seq)
      if (context.length === 0) continue
      const selectedSet = new Set(seqs)
      const summary = context
        .filter(entry => selectedSet.has(entry.seq))
        .map(entry => `${entry.role === 'user' ? '👤' : '🤖'} ${entry.text.slice(0, 40)}`)
        .join(' · ')
      const detailed = context.map(entry => `${entry.role === 'user' ? '用户' : 'agent'} #${entry.seq}: ${entry.text}`).join('\n')
      agent.session.append('cue/reference', {
        sourceSessionId,
        label: group.label,
        seqs,
        width: 3,
        summary,
      } satisfies CueReferenceData)
      additional.push(createUserMessage({
        content: [{ type: 'text', text: `## Cued nodes from ${group.label}\n\n用户 cue 引用了以下结点，请把它们作为跨会话参考上下文阅读：\n\n${detailed}` }],
        source: { kind: 'plugin', plugin: name, form: 'snapshot', sections: [{ name, text: detailed }] },
      }))
    }
    if (additional.length === 0) return decision
    // The model never sees the machine-readable URI: rewrite the direct
    // messages to readable cue markers before the step processes them.
    const rewritten = decision.messages.map(message => ({
      ...message,
      content: message.content.map(block =>
        block.type === 'text' ? { ...block, text: rewriteMentions(block.text) } : block,
      ),
    }))
    return { kind: 'enter', messages: [...additional, ...rewritten] }
  }, { prepend: true })
}
