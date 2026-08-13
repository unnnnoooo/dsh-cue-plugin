/**
 * Conversation Node Definition for the log-only `cue/reference` event: one
 * event = one card, keyed by its seq. The event type is matched by its literal
 * string because the host package owns the SessionEventMap merge; the client
 * treats the payload structurally via {@link CueReferenceData}.
 */
import type { ConversationNodeDefinition } from '@deepseek-ai/dsh-client-runtime/client';
import type { CueReferenceData } from './contract.ts';
interface CueState {
    readonly data: CueReferenceData;
    readonly seq: number;
}
/** Match one `cue/reference` event as the single start of its own context. */
export declare const cueReferenceDefinition: ConversationNodeDefinition<CueState>;
export {};
//# sourceMappingURL=cue-node.d.ts.map