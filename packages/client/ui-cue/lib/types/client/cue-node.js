/**
 * Conversation Node Definition for the log-only `cue/reference` event: one
 * event = one card, keyed by its seq. The event type is matched by its literal
 * string because the host package owns the SessionEventMap merge; the client
 * treats the payload structurally via {@link CueReferenceData}.
 */
/** Match one `cue/reference` event as the single start of its own context. */
export const cueReferenceDefinition = {
    kind: 'cue-reference',
    target: 'chat',
    match: (event) => {
        if (event.type === 'cue/reference') {
            return { id: String(event.seq), role: 'start' };
        }
        return null;
    },
    start: (_context, match) => {
        const data = match.event.data;
        return { data, seq: match.event.seq };
    },
    update: context => context.state,
    buildViewNode: (context) => {
        const state = context.state;
        if (state === undefined)
            return null;
        return {
            key: context.key,
            kind: 'cue-reference',
            id: context.id,
            target: 'chat',
            anchorSeq: state.seq,
            location: context.start?.location ?? context.matches[0]?.location ?? { kind: 'unresolved' },
            visibility: 'visible',
            data: state.data,
        };
    },
};
//# sourceMappingURL=cue-node.js.map