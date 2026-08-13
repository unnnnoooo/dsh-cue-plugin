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
import type { Context } from '@deepseek-ai/cordis';
export type { CueReferenceData } from './types.ts';
export declare const name = "cue";
export declare const inject: string[];
/**
 * Register the pre-step listener. `prepend: true` runs it before the loop's
 * own enter decision so the wrapped snapshot is injected ahead of the prompt.
 * @param ctx - host root context.
 */
export declare function apply(ctx: Context): void;
//# sourceMappingURL=index.d.ts.map