/**
 * Client contract for the cue cross-session reference card. Defines the card
 * payload structurally (mirroring the host's `cue/reference` event data) and
 * merges it into the conversation ChatNodeDataMap so the keyed renderer
 * receives the card data.
 */
/** Durable payload of one cue reference card. */
export interface CueReferenceData {
    readonly sourceSessionId: string;
    readonly label: string;
    readonly seqs: number[];
    readonly width: number;
    readonly summary: string;
}
declare module '@deepseek-ai/dsh-client-ui-conversation/client' {
    interface ChatNodeDataMap {
        /** Cross-session node reference committed by the cue flow. */
        'cue-reference': CueReferenceData;
    }
}
//# sourceMappingURL=contract.d.ts.map