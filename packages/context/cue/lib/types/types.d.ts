/**
 * Durable event vocabulary for the cue cross-session reference domain.
 * The event is log-only (never model surface): the client renders the card,
 * and the model-visible detailed context is a separate user/message append.
 * @module @deepseek-ai/dsh-cue/types
 */
import type { SessionId } from '@deepseek-ai/dsh-session';
/** Durable payload of one `/cue` reference, replayed as a conversation card. */
export interface CueReferenceData {
    /** Source session the nodes were read from. */
    readonly sourceSessionId: SessionId;
    /** Human label shown on the card (title fallback to id). */
    readonly label: string;
    /** Selected surface node seqs, ascending, non-empty. */
    readonly seqs: number[];
    /** Context window width in nodes before each selected node. */
    readonly width: number;
    /** One-line collapsed summary rendered when the card is folded. */
    readonly summary: string;
}
declare module '@deepseek-ai/dsh-session/types' {
    interface SessionEventMap {
        /**
         * A cross-session node reference was committed into this session. The
         * card payload carries the source session, the selected node seqs, and
         * the collapsed summary; the model-visible context rides a separate
         * plugin-snapshot user message.
         * @param data - source session, selected node seqs, and card summary.
         */
        'cue/reference': CueReferenceData;
    }
}
//# sourceMappingURL=types.d.ts.map