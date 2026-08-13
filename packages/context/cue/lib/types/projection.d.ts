/**
 * Surface-to-node projection and deduped context rendering for the cue domain.
 */
import type { SessionSurfaceSnapshot } from '@deepseek-ai/dsh-session-query';
/** One human-visible conversation node: a direct user prompt or an assistant answer. */
export interface CueNode {
    readonly seq: number;
    readonly role: 'user' | 'assistant';
    readonly text: string;
}
/**
 * Project the folded surface into selectable nodes, keeping their seq as the
 * stable identity. Injected context and compaction checkpoints are excluded;
 * tool results and reasoning are not selectable nodes.
 * @param snapshot - one session's current surface.
 * @returns ascending-seq nodes.
 */
export declare function projectNodes(snapshot: SessionSurfaceSnapshot): CueNode[];
/** Rendered output of a cue request. */
export interface CueContext {
    /** Collapsed card summary. */
    readonly summary: string;
    /** Full deduped context injected for the model. */
    readonly detailed: string;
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
export declare function buildContext(nodes: readonly CueNode[], seqs: readonly number[], width: number): CueContext;
//# sourceMappingURL=projection.d.ts.map