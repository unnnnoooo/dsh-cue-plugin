/**
 * Surface-to-node projection and deduped context rendering for the cue domain.
 */

import type { SessionSurfaceSnapshot } from '@deepseek-ai/dsh-session-query'

/** One human-visible conversation node: a direct user prompt or an assistant answer. */
export interface CueNode {
  readonly seq: number
  readonly role: 'user' | 'assistant'
  readonly text: string
}

/** Joined text of every text block in a content array. */
function textContent(content: readonly { type: string; text?: string }[]): string {
  return content.flatMap(block => block.type === 'text' && typeof block.text === 'string' ? [block.text] : []).join('\n')
}

/**
 * Project the folded surface into selectable nodes, keeping their seq as the
 * stable identity. Injected context and compaction checkpoints are excluded;
 * tool results and reasoning are not selectable nodes.
 * @param snapshot - one session's current surface.
 * @returns ascending-seq nodes.
 */
export function projectNodes(snapshot: SessionSurfaceSnapshot): CueNode[] {
  const nodes: CueNode[] = []
  for (const event of snapshot.events) {
    if (event.type === 'user/message') {
      if (event.data.source.kind !== 'user') continue
      const text = textContent(event.data.content)
      if (text !== '') nodes.push({ seq: event.seq, role: 'user', text })
    } else if (event.type === 'assistant/message') {
      const text = textContent(event.data.message.content)
      if (text !== '') nodes.push({ seq: event.seq, role: 'assistant', text })
    }
  }
  return nodes
}

/** One-line text with an ellipsis cut after `max` code units. */
function truncate(text: string, max: number): string {
  const collapsed = text.replace(/\s+/g, ' ')
  return collapsed.length <= max ? collapsed : `${collapsed.slice(0, max)}…`
}

/** Rendered output of a cue request. */
export interface CueContext {
  /** Collapsed card summary. */
  readonly summary: string
  /** Full deduped context injected for the model. */
  readonly detailed: string
}

/**
 * Build the collapsed summary and the deduped detailed context for a set of
 * selected node seqs. Each selected node contributes a window of `width`
 * preceding nodes; overlapping or adjacent windows merge so no node repeats.
 * @param nodes - ascending-seq node list.
 * @param seqs - selected node seqs.
 * @param width - context window width in nodes before each selection.
 * @returns summary and detailed context.
 */
export function buildContext(nodes: readonly CueNode[], seqs: readonly number[], width: number): CueContext {
  const selectedSet = new Set(seqs)
  const selected = nodes.filter(node => selectedSet.has(node.seq))
  const windows = selected.map(node => {
    const index = nodes.findIndex(candidate => candidate.seq === node.seq)
    return { lo: Math.max(0, index - width + 1), hi: index }
  }).sort((a, b) => a.lo - b.lo)
  const merged: { lo: number; hi: number }[] = []
  for (const window of windows) {
    const last = merged[merged.length - 1]
    if (last !== undefined && window.lo <= last.hi + 1) last.hi = Math.max(last.hi, window.hi)
    else merged.push({ lo: window.lo, hi: window.hi })
  }

  const summary = selected.map(node => `${node.role === 'user' ? '👤' : '🤖'} ${truncate(node.text, 40)}`).join(' · ')
  const lines: string[] = []
  for (const range of merged) {
    for (let index = range.lo; index <= range.hi; index += 1) {
      const node = nodes[index]
      if (node === undefined) continue
      const mark = selectedSet.has(node.seq) ? '▶' : ' '
      lines.push(`${mark} ${node.role === 'user' ? '用户' : 'agent'} #${node.seq}: ${node.text}`)
    }
  }
  return { summary, detailed: lines.join('\n') }
}
