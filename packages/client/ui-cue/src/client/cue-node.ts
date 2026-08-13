/**
 * Conversation Node Definition for the log-only `cue/reference` event: one
 * event = one card, keyed by its seq. The event type is matched by its literal
 * string because the host package owns the SessionEventMap merge; the client
 * treats the payload structurally via {@link CueReferenceData}.
 */

import type {
  ConversationNodeContext,
  ConversationNodeDefinition,
} from '@deepseek-ai/dsh-client-runtime/client'
import type { ChatNode } from '@deepseek-ai/dsh-client-ui-conversation/client'
import type { CueReferenceData } from './contract.ts'

interface CueState {
  readonly data: CueReferenceData
  readonly seq: number
}

/** Match one `cue/reference` event as the single start of its own context. */
export const cueReferenceDefinition: ConversationNodeDefinition<CueState> = {
  kind: 'cue-reference',
  target: 'chat',
  match: (event) => {
    if ((event as { type: string }).type === 'cue/reference') {
      return { id: String(event.seq), role: 'start' }
    }
    return null
  },
  start: (_context, match) => {
    const data = (match.event as { data: CueReferenceData }).data
    return { data, seq: match.event.seq }
  },
  update: context => context.state,
  buildViewNode: (context: ConversationNodeContext<CueState>): ChatNode<'cue-reference'> | null => {
    const state = context.state
    if (state === undefined) return null
    return {
      key: context.key,
      kind: 'cue-reference',
      id: context.id,
      target: 'chat',
      anchorSeq: state.seq,
      location: context.start?.location ?? context.matches[0]?.location ?? { kind: 'unresolved' },
      visibility: 'visible',
      data: state.data,
    }
  },
}
