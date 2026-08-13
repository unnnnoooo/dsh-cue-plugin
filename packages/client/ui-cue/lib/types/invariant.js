/**
 * Package-owned invariant companion for `@deepseek-ai/dsh-client-ui-cue`.
 * @module @deepseek-ai/dsh-client-ui-cue/invariant
 */
const PACKAGE_NAME = '@deepseek-ai/dsh-client-ui-cue';
/** Cordis companion plugin name. */
export const name = 'client-ui-cue-invariant';
/** Service required before the companion can reserve package ownership. */
export const inject = ['invariants'];
/**
 * No runtime invariant: a pure-consumer plugin reading other sessions through
 * the shared connection api and rendering them in-component — it emits no
 * cordis events and owns no cross-plugin mutable state.
 */
const install = () => { };
/**
 * Register this package's invariant companion.
 * @param ctx - Cordis context carrying the invariant service.
 * @returns the installed registration's disposer after setup succeeds.
 */
export const apply = (ctx) => Promise.resolve(ctx.invariants.register(PACKAGE_NAME, install));
/* jscpd:ignore-end */
//# sourceMappingURL=invariant.js.map