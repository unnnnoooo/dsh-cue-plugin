/**
 * Browser half of the cue plugin: registers the `cue/reference` conversation
 * node and its card renderer, the composer tool-row trigger, and the '@' cue
 * reference source whose codec serializes chips to `dsh-cue:` mentions.
 */

import type { ClientContext, ISessions, SessionId } from '@deepseek-ai/dsh-client-runtime/client'
import type { ConnectionHandle } from '@deepseek-ai/dsh-client-connection/client'
import type {
  InputTriggerServiceContract, InputTriggerSource, ReferenceInsert,
} from '@deepseek-ai/dsh-client-ui-input-trigger/client'
import type {} from '@deepseek-ai/dsh-client-ui-conversation/client'
import { CueButton } from './CueButton.tsx'
import type { CueButtonInject } from './CueButton.tsx'
import { CueReferenceNodeView } from './CueReferenceNode.tsx'
import { cueReferenceDefinition } from './cue-node.ts'
import type {} from './contract.ts'

export const inject = ['connection', 'conversationEvents', 'slots', 'inputTriggers', 'sessions']

/**
 * The '@' cue source: registered for its codec (chip serialization on
 * submit). The menu itself advertises no candidates — cue is button-driven.
 */
const cueSource: InputTriggerSource = {
  trigger: '@',
  name: 'cue',
  order: 10,
  async candidates() {
    return []
  },
  onPick() {
    return undefined
  },
  codec: {
    clipboardText(ref) {
      try {
        const parsed = JSON.parse(ref) as { label?: string; seqs?: number[] }
        return `@${parsed.label ?? 'cue'} #${(parsed.seqs ?? []).join(',')}`
      } catch {
        return ref
      }
    },
    async serialize(ref) {
      let label = 'cue'
      try {
        label = (JSON.parse(ref) as { label?: string }).label ?? 'cue'
      } catch {
        // Malformed ref: keep the fallback label.
      }
      return `@[${label}](dsh-cue:${encodeURIComponent(ref)})`
    },
  },
}

/** Per-session input facade surface: draft read + reference insertion. */
interface InputFace {
  readonly state: { getSnapshot(): { draft: string; draftRev: number } }
  insertReference(ref: ReferenceInsert, span: { start: number; end: number; draftRev: number }): boolean
}

/** Insert one chip per reference at the end of the composer draft. */
function insertReferences(ctx: ClientContext, sessionId: SessionId, refs: readonly ReferenceInsert[]): void {
  const sessions = ctx.get('sessions') as ISessions
  const actx = sessions.scope(sessionId)
  if (actx === undefined) {
    console.error('[cue] insert: no session scope for', String(sessionId))
    return
  }
  const conversation = ctx.get('conversation') as { input: { for(actx: ClientContext): InputFace } } | undefined
  const input = conversation?.input.for(actx)
  if (input === undefined) {
    console.error('[cue] insert: no input facade for', String(sessionId))
    return
  }
  for (const reference of refs) {
    const state = input.state.getSnapshot()
    const applied = input.insertReference(reference, {
      start: state.draft.length,
      end: state.draft.length,
      draftRev: state.draftRev,
    })
    if (!applied) console.error('[cue] insertReference not applied:', reference.label)
  }
}

/** Inject face for the trigger button: the shared api client plus chip insert. */
function cueInject(ctx: ClientContext, sessionId: SessionId): CueButtonInject {
  const api = (ctx.get('connection') as ConnectionHandle).api
  return { api, insert: refs => insertReferences(ctx, sessionId, refs) }
}

/** Client plugin body: source, definition, card renderer, and composer trigger. */
export function apply(ctx: ClientContext): void {
  const inputTriggers = ctx.get('inputTriggers') as InputTriggerServiceContract
  ctx.effect(() => inputTriggers.registerSource(cueSource), 'ui-cue: source')
  ctx.conversationEvents.register(cueReferenceDefinition)
  ctx.slots.inject('conversation.chat.node', () => ctx.slots.register(
    { name: 'conversation.chat.node', key: 'cue-reference', locale: 'conversation' }, CueReferenceNodeView))
  ctx.slots.inject('conversation.input.left', () => ctx.slots.register(
    { name: 'conversation.input.left', id: 'cue', inject: sessionId => cueInject(ctx, sessionId) }, CueButton))
}
