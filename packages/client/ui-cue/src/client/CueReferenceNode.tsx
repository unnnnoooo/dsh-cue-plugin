/**
 * Collapsed cue-reference card. For the first pass it renders the durable
 * summary plus the selected node seq chips; the expand-to-context walk lands
 * with the picker's re-read in a follow-up.
 */

import { createElement } from 'react'
import type { ChatNodeViewProps } from '@deepseek-ai/dsh-client-ui-conversation/client'

/** Render one `cue/reference` chat node as a compact card. */
export function CueReferenceNodeView({ node }: ChatNodeViewProps<'cue-reference'>): React.ReactElement {
  const { label, seqs, summary } = node.data
  return createElement(
    'div',
    { className: 'cue-ref-card' },
    createElement('div', { className: 'cue-ref-head' }, `🔗 @${label} · cue ${seqs.length} 个结点`),
    createElement('div', { className: 'cue-ref-chips' }, seqs.map(seq => createElement('span', { key: seq, className: 'cue-ref-chip' }, `#${seq}`))),
    createElement('div', { className: 'cue-ref-summary' }, summary),
  )
}
